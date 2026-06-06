<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\Rfq;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class QuotationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Quotation::with(['rfq', 'vendor']);

        if ($user->role === 'vendor') {
            $query->where('vendor_id', $user->vendor_id);
        }

        return response()->json($query->orderBy('id', 'desc')->get());
    }

    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'vendor') {
            return response()->json(['message' => 'Only vendors can submit quotations.'], 403);
        }

        $validated = $request->validate([
            'rfq_id' => 'required|exists:rfqs,id',
            'delivery_timeline' => 'required|string|max:255',
            'notes' => 'nullable|string',
            'items' => 'required|array|min:1',
            'items.*.description' => 'required|string|max:255',
            'items.*.quantity' => 'required|integer|min:1',
            'items.*.unit_price' => 'required|numeric|min:0.01',
        ]);

        // Check if vendor was invited to this RFQ
        $rfq = Rfq::findOrFail($validated['rfq_id']);
        if (!$rfq->vendors->contains($user->vendor_id)) {
            return response()->json(['message' => 'You are not invited to submit a quotation for this RFQ.'], 403);
        }

        // Check if RFQ is closed or draft
        if ($rfq->status !== 'active') {
            return response()->json(['message' => 'This RFQ is not open for quotation submissions.'], 400);
        }

        // Check if vendor already submitted a quote for this RFQ
        $existing = Quotation::where('rfq_id', $rfq->id)
                             ->where('vendor_id', $user->vendor_id)
                             ->first();
        if ($existing) {
            return response()->json(['message' => 'You have already submitted a quotation for this RFQ.'], 400);
        }

        $quotation = DB::transaction(function() use ($validated, $user) {
            $totalPrice = 0;

            // Create Quotation outline first
            $quotation = Quotation::create([
                'rfq_id' => $validated['rfq_id'],
                'vendor_id' => $user->vendor_id,
                'status' => 'submitted',
                'delivery_timeline' => $validated['delivery_timeline'],
                'notes' => $validated['notes'],
                'total_price' => 0.00, // will update below
            ]);

            foreach ($validated['items'] as $item) {
                $itemTotal = $item['quantity'] * $item['unit_price'];
                $totalPrice += $itemTotal;

                QuotationItem::create([
                    'quotation_id' => $quotation->id,
                    'description' => $item['description'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total_price' => $itemTotal,
                ]);
            }

            $taxAmount = $totalPrice * 0.18;
            $quotation->total_price = $totalPrice;
            $quotation->tax_amount = $taxAmount;
            $quotation->grand_total = $totalPrice + $taxAmount;
            $quotation->save();

            return $quotation;
        });

        ActivityLogger::log('QUOTATION_SUBMITTED', "Quotation submitted by vendor (Quote ID: {$quotation->id}) for RFQ '{$rfq->title}'", [
            'quotation_id' => $quotation->id,
            'rfq_id' => $rfq->id,
            'total_price' => $quotation->total_price
        ]);

        return response()->json($quotation->load('items'), 201);
    }

    public function show($id, Request $request)
    {
        $user = $request->user();
        $quotation = Quotation::with(['rfq', 'vendor', 'items'])->findOrFail($id);

        if ($user->role === 'vendor' && $quotation->vendor_id !== $user->vendor_id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return response()->json($quotation);
    }

    public function approve(Request $request, $id)
    {
        $quotation = Quotation::findOrFail($id);
        $rfq = Rfq::findOrFail($quotation->rfq_id);

        if ($rfq->status !== 'active') {
            return response()->json(['message' => 'This RFQ is already closed or in draft.'], 400);
        }

        $po = DB::transaction(function() use ($quotation, $rfq) {
            // 1. Approve this quotation
            $quotation->status = 'approved';
            $quotation->save();

            // 2. Reject all other quotations for this RFQ
            Quotation::where('rfq_id', $rfq->id)
                ->where('id', '!=', $quotation->id)
                ->update(['status' => 'rejected']);

            // 3. Close the RFQ
            $rfq->status = 'closed';
            $rfq->save();

            // 4. Create Purchase Order
            $poNumber = 'PO-' . strtoupper(Str::random(8)) . '-' . date('Y');
            $po = PurchaseOrder::create([
                'po_number' => $poNumber,
                'rfq_id' => $rfq->id,
                'quotation_id' => $quotation->id,
                'vendor_id' => $quotation->vendor_id,
                'total_amount' => $quotation->total_price,
                'tax_amount' => $quotation->tax_amount,
                'grand_total' => $quotation->grand_total,
                'status' => 'pending',
            ]);

            // 5. Copy items from Quotation to PO
            $quotationItems = QuotationItem::where('quotation_id', $quotation->id)->get();
            foreach ($quotationItems as $item) {
                PurchaseOrderItem::create([
                    'purchase_order_id' => $po->id,
                    'description' => $item->description,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'total_price' => $item->total_price,
                ]);
            }

            return $po;
        });

        ActivityLogger::log('QUOTATION_APPROVED', "Quotation ID {$quotation->id} approved by Manager. Purchase Order {$po->po_number} generated.", [
            'quotation_id' => $quotation->id,
            'po_id' => $po->id,
            'po_number' => $po->po_number,
        ]);

        return response()->json([
            'message' => 'Quotation approved and Purchase Order generated successfully.',
            'po' => $po->load('items')
        ]);
    }

    public function reject(Request $request, $id)
    {
        $quotation = Quotation::with('vendor')->findOrFail($id);
        $rfq = Rfq::findOrFail($quotation->rfq_id);

        if ($rfq->status !== 'active') {
            return response()->json(['message' => 'This RFQ is already closed or in draft.'], 400);
        }

        $quotation->status = 'rejected';
        $quotation->save();

        $vendorName = $quotation->vendor ? $quotation->vendor->organization_name : 'Vendor';
        $remarks = $request->input('remarks') ? " (Remarks: " . $request->input('remarks') . ")" : "";

        ActivityLogger::log('QUOTATION_REJECTED', "Quotation ID {$quotation->id} from {$vendorName} rejected by Manager{$remarks}.", [
            'quotation_id' => $quotation->id,
            'rfq_id' => $rfq->id,
            'remarks' => $request->input('remarks'),
        ]);

        return response()->json([
            'message' => 'Quotation rejected successfully.',
            'quotation' => $quotation
        ]);
    }
}
