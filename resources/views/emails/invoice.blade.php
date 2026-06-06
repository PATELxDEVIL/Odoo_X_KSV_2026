<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice Details</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
    <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
        <h2 style="color: #4f46e5; border-bottom: 2px solid #f3f4f6; padding-bottom: 10px;">New Invoice Generated</h2>
        <p>Dear Partner,</p>
        <p>A new invoice has been generated under your purchase order agreement in **VendorBridge**.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            <tr>
                <td style="padding: 8px 0; font-weight: bold;">Invoice Number:</td>
                <td style="padding: 8px 0;">{{ $invoice->invoice_number }}</td>
            </tr>
            <tr>
                <td style="padding: 8px 0; font-weight: bold;">Total Amount:</td>
                <td style="padding: 8px 0; font-weight: bold; color: #4f46e5;">Rs. {{ number_format($invoice->total_amount, 2) }}</td>
            </tr>
            <tr>
                <td style="padding: 8px 0; font-weight: bold;">Status:</td>
                <td style="padding: 8px 0; text-transform: uppercase;">{{ $invoice->status }}</td>
            </tr>
        </table>

        <p>Please find the attached PDF invoice for your records and payment processing.</p>
        
        <div style="margin-top: 30px; padding-top: 15px; border-top: 1px solid #eee; font-size: 12px; color: #666; text-align: center;">
            <p>This is an automated email notification from VendorBridge ERP. Please do not reply directly to this mail.</p>
        </div>
    </div>
</body>
</html>
