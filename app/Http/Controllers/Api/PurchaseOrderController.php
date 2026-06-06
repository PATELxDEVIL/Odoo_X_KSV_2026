<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PurchaseOrderController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = PurchaseOrder::with(['rfq', 'vendor']);

        if ($user->role === 'vendor') {
            $query->where('vendor_id', $user->vendor_id);
        }

        return response()->json($query->orderBy('id', 'desc')->get());
    }

    public function show($id, Request $request)
    {
        $user = $request->user();
        $po = PurchaseOrder::with(['rfq', 'vendor', 'items'])->findOrFail($id);

        if ($user->role === 'vendor' && $po->vendor_id !== $user->vendor_id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return response()->json($po);
    }

    public function updateStatus(Request $request, $id)
    {
        $po = PurchaseOrder::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|string|in:pending,approved,shipped,delivered,cancelled',
        ]);

        $po->status = $validated['status'];
        $po->save();

        ActivityLogger::log('PO_STATUS_UPDATED', "Purchase Order {$po->po_number} status updated to '{$po->status}'", [
            'po_id' => $po->id,
            'status' => $po->status,
        ]);

        return response()->json($po);
    }

    public function generateInvoice(Request $request, $id)
    {
        $po = PurchaseOrder::findOrFail($id);

        // Check if invoice already exists for this PO
        $existing = Invoice::where('purchase_order_id', $po->id)->first();
        if ($existing) {
            return response()->json([
                'message' => 'An invoice has already been generated for this Purchase Order.',
                'invoice' => $existing
            ], 400);
        }

        $invoice = DB::transaction(function() use ($po) {
            $invoiceNumber = 'INV-' . strtoupper(Str::random(8)) . '-' . date('Y');
            
            // Create Invoice
            $invoice = Invoice::create([
                'invoice_number' => $invoiceNumber,
                'purchase_order_id' => $po->id,
                'total_amount' => $po->total_amount,
                'tax_amount' => $po->tax_amount,
                'grand_total' => $po->grand_total,
                'status' => 'unpaid',
                'pdf_path' => null, // will be generated/saved upon PDF download or explicitly here
            ]);

            // Copy items to invoice items
            $poItems = PurchaseOrderItem::where('purchase_order_id', $po->id)->get();
            foreach ($poItems as $item) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'description' => $item->description,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'total_price' => $item->total_price,
                ]);
            }

            return $invoice;
        });

        ActivityLogger::log('INVOICE_GENERATED', "Invoice {$invoice->invoice_number} generated for Purchase Order {$po->po_number}", [
            'po_id' => $po->id,
            'invoice_id' => $invoice->id,
            'invoice_number' => $invoice->invoice_number,
        ]);

        return response()->json([
            'message' => 'Invoice generated successfully.',
            'invoice' => $invoice->load('items')
        ], 201);
    }
}
