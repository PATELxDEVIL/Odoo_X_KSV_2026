<?php

namespace App\Services;

use App\Models\Invoice;

class PdfService
{
    /**
     * Generate a basic valid PDF for an invoice.
     *
     * @param Invoice $invoice
     * @return string PDF binary contents
     */
    public static function generateInvoicePdf(Invoice $invoice)
    {
        $invoice->load(['purchaseOrder.vendor', 'items']);
        $vendor = $invoice->purchaseOrder->vendor;
        $items = $invoice->items;

        $title = "Invoice " . $invoice->invoice_number;
        $vendorName = $vendor ? $vendor->organization_name : "Vendor";
        $totalAmount = "Rs. " . number_of_dec($invoice->total_amount);

        // Build the text stream for the PDF page contents
        $stream = "BT\n";
        $stream .= "/F1 20 Tf\n";
        $stream .= "50 780 Td\n";
        $stream .= "(" . self::escapePdfString("VENDORBRIDGE ERP - INVOICE") . ") Tj\n";
        
        $stream .= "/F1 14 Tf\n";
        $stream .= "0 -40 Td\n";
        $stream .= "(" . self::escapePdfString("Invoice Number: " . $invoice->invoice_number) . ") Tj\n";
        
        $stream .= "0 -20 Td\n";
        $stream .= "(" . self::escapePdfString("Date: " . $invoice->created_at->format('Y-m-d H:i')) . ") Tj\n";

        $stream .= "0 -20 Td\n";
        $stream .= "(" . self::escapePdfString("Vendor: " . $vendorName) . ") Tj\n";
        
        $stream .= "0 -30 Td\n";
        $stream .= "/F1 12 Tf\n";
        $stream .= "(" . self::escapePdfString("Line Items:") . ") Tj\n";

        $yOffset = -20;
        foreach ($items as $item) {
            $stream .= "0 " . $yOffset . " Td\n";
            $lineText = sprintf(
                "- %s x%d @ Rs. %s = Rs. %s",
                $item->description,
                $item->quantity,
                number_format($item->unit_price, 2),
                number_format($item->total_price, 2)
            );
            $stream .= "(" . self::escapePdfString($lineText) . ") Tj\n";
            $yOffset = -15; // standard spacing for items
        }

        $stream .= "0 -25 Td\n";
        $stream .= "/F1 11 Tf\n";
        $stream .= "(" . self::escapePdfString("Subtotal: Rs. " . number_of_dec($invoice->total_amount)) . ") Tj\n";

        $stream .= "0 -15 Td\n";
        $stream .= "(" . self::escapePdfString("GST (18%): Rs. " . number_of_dec($invoice->tax_amount)) . ") Tj\n";

        $stream .= "0 -20 Td\n";
        $stream .= "/F1 13 Tf\n";
        $stream .= "(" . self::escapePdfString("Grand Total Billed: Rs. " . number_of_dec($invoice->grand_total)) . ") Tj\n";
        
        $stream .= "ET";

        // Construct standard PDF objects structure
        $pdf = "%PDF-1.4\n";
        
        // Catalog object
        $obj1 = "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n";
        $pdf .= $obj1;
        
        // Pages object
        $obj2 = "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n";
        $pdf .= $obj2;
        
        // Page object
        $obj3 = "3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> /MediaBox [0 0 595 842] /Contents 4 0 R >>\nendobj\n";
        $pdf .= $obj3;
        
        // Content stream object
        $obj4 = "4 0 obj\n<< /Length " . strlen($stream) . " >>\nstream\n" . $stream . "\nendstream\nendobj\n";
        $pdf .= $obj4;
        
        // Cross-reference table (simple dummy xref for basic readers)
        $pdf .= "xref\n0 5\n0000000000 65535 f \n";
        
        // Trailer
        $pdf .= "trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n120\n%%EOF\n";

        return $pdf;
    }

    private static function escapePdfString($str)
    {
        return str_replace(['\\', '(', ')'], ['\\\\', '\\(', '\\)'], $str);
    }
}

// Helper function to format numbers cleanly
if (!function_exists('number_of_dec')) {
    function number_of_dec($val) {
        return number_format($val, 2);
    }
}
