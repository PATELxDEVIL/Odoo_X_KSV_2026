<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Services\PdfService;
use App\Mail\InvoiceMail;
use App\Services\ActivityLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class InvoiceController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $query = Invoice::with(['purchaseOrder.vendor', 'purchaseOrder.rfq']);

        if ($user->role === 'vendor') {
            $query->whereHas('purchaseOrder', function($q) use ($user) {
                $q->where('vendor_id', $user->vendor_id);
            });
        }

        return response()->json($query->orderBy('id', 'desc')->get());
    }

    public function show($id, Request $request)
    {
        $user = $request->user();
        $invoice = Invoice::with(['purchaseOrder.vendor', 'purchaseOrder.rfq', 'items'])->findOrFail($id);

        if ($user->role === 'vendor' && $invoice->purchaseOrder->vendor_id !== $user->vendor_id) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return response()->json($invoice);
    }

    public function updateStatus(Request $request, $id)
    {
        $invoice = Invoice::findOrFail($id);

        $validated = $request->validate([
            'status' => 'required|string|in:unpaid,paid,overdue',
        ]);

        $invoice->status = $validated['status'];
        $invoice->save();

        ActivityLogger::log('INVOICE_STATUS_UPDATED', "Invoice {$invoice->invoice_number} status updated to '{$invoice->status}'", [
            'invoice_id' => $invoice->id,
            'status' => $invoice->status,
        ]);

        return response()->json($invoice);
    }

    public function downloadPdf($id, Request $request)
    {
        $invoice = Invoice::findOrFail($id);
        
        $pdfData = PdfService::generateInvoicePdf($invoice);

        return response($pdfData, 200)
            ->header('Content-Type', 'application/pdf')
            ->header('Content-Disposition', 'attachment; filename="invoice-' . $invoice->invoice_number . '.pdf"');
    }

    public function sendEmail($id, Request $request)
    {
        $invoice = Invoice::with('purchaseOrder.vendor')->findOrFail($id);
        
        $vendorEmail = $invoice->purchaseOrder->vendor ? $invoice->purchaseOrder->vendor->email : null;

        if (!$vendorEmail) {
            return response()->json(['message' => 'No vendor email found for sending notification.'], 400);
        }

        $pdfData = PdfService::generateInvoicePdf($invoice);

        Mail::to($vendorEmail)->send(new InvoiceMail($invoice, $pdfData));

        ActivityLogger::log('INVOICE_EMAILED', "Emailed Invoice {$invoice->invoice_number} to {$vendorEmail}", [
            'invoice_id' => $invoice->id,
            'recipient' => $vendorEmail,
        ]);

        return response()->json([
            'message' => "Invoice email sent successfully to {$vendorEmail} (logged to storage/logs/laravel.log)."
        ]);
    }
}
