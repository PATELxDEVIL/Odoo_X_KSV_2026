<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Vendor;
use App\Models\Rfq;
use App\Models\Quotation;
use App\Models\QuotationItem;
use App\Models\PurchaseOrder;
use App\Models\PurchaseOrderItem;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\ActivityLog;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Vendors
        $vendor1 = Vendor::create([
            'organization_name' => 'Global Tech Solutions',
            'contact_name' => 'Sarah Connor',
            'email' => 'sales@globaltech.com',
            'phone' => '+1 (555) 100-2000',
            'address' => '789 Enterprise Dr, Silicon Valley, CA',
            'status' => 'approved',
            'capabilities' => 'IT Hardware, Software Licensing, Cloud Hosting',
            'gst_number' => '29GGGGG1234F1Z5',
            'rating' => 5,
        ]);

        $vendor2 = Vendor::create([
            'organization_name' => 'Apex Office Supplies',
            'contact_name' => 'Robert Vance',
            'email' => 'sales@apexoffice.com',
            'phone' => '+1 (555) 200-3000',
            'address' => '1725 Slough Avenue, Scranton, PA',
            'status' => 'approved',
            'capabilities' => 'Office Furniture, Paper Products, Stationery',
            'gst_number' => '29AAAAA5678B1Z2',
            'rating' => 4,
        ]);

        $vendor3 = Vendor::create([
            'organization_name' => 'Swift Logistics Group',
            'contact_name' => 'Frank Martin',
            'email' => 'delivery@swiftlogistics.com',
            'phone' => '+1 (555) 300-4000',
            'address' => '444 Shipping Lane, Port Authority, NY',
            'status' => 'approved',
            'capabilities' => 'Logistics, Courier Services, Warehousing',
            'gst_number' => '29LLLLL9012C1Z9',
            'rating' => 4,
        ]);

        $vendor4 = Vendor::create([
            'organization_name' => 'Delta Printing Solutions',
            'contact_name' => 'Jane Miller',
            'email' => 'ads@deltamktg.com',
            'phone' => '+1 (555) 400-5000',
            'address' => '12 Media Lane, Chicago, IL',
            'status' => 'pending',
            'capabilities' => 'Marketing Materials, Large Scale Printing',
            'gst_number' => '29DDDDD5432E1Z1',
            'rating' => 3,
        ]);

        // 2. Seed Users
        $admin = User::create([
            'name' => 'System Administrator',
            'email' => 'admin@vendorbridge.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        $procurement = User::create([
            'name' => 'Alex Mercer (Procurement)',
            'email' => 'procurement@vendorbridge.com',
            'password' => Hash::make('password'),
            'role' => 'procurement',
        ]);

        $manager = User::create([
            'name' => 'Diana Prince (Manager)',
            'email' => 'manager@vendorbridge.com',
            'password' => Hash::make('password'),
            'role' => 'manager',
        ]);

        // Vendor users
        $vendorUser1 = User::create([
            'name' => 'Sarah Connor (GlobalTech)',
            'email' => 'vendor@vendorbridge.com',
            'password' => Hash::make('password'),
            'role' => 'vendor',
            'vendor_id' => $vendor1->id,
            'api_token' => 'demo_vendor_token_12345'
        ]);

        $vendorUser2 = User::create([
            'name' => 'Robert Vance (ApexOffice)',
            'email' => 'office@vendorbridge.com',
            'password' => Hash::make('password'),
            'role' => 'vendor',
            'vendor_id' => $vendor2->id,
        ]);

        // 3. Seed RFQs
        $rfq1 = Rfq::create([
            'title' => 'IT Equipment Upgrade Q3',
            'description' => "Requesting quotes for 10x Developer Laptops (16-inch display, 32GB RAM, 1TB SSD) and 10x Ergonomic Workstation Monitors (27-inch 4K).\nMust include 3 years warranty and on-site delivery.",
            'deadline' => now()->addWeeks(3),
            'status' => 'active',
            'attachments' => ['Q3_IT_Hardware_Specs.pdf', 'Procurement_Compliance_Guidelines.xlsx'],
        ]);
        $rfq1->vendors()->sync([$vendor1->id, $vendor2->id]);

        $rfq2 = Rfq::create([
            'title' => 'Corporate Office Stationery Supply',
            'description' => "Contract supply of bulk office materials for 2026. Needs:\n- 100x Ergonomic office desk chairs\n- 50x Heavy duty whiteboard markers\n- 500x Standard A4 paper reams",
            'deadline' => now()->addDays(10),
            'status' => 'active',
            'attachments' => [],
        ]);
        $rfq2->vendors()->sync([$vendor2->id]);

        $rfq3 = Rfq::create([
            'title' => 'Courier Logistics Framework',
            'description' => 'Establish delivery tariff pricing for international document express deliveries.',
            'deadline' => now()->subDays(5),
            'status' => 'closed',
            'attachments' => [],
        ]);
        $rfq3->vendors()->sync([$vendor3->id]);

        // 4. Seed Quotations & Items
        // Quote for RFQ 1 from Global Tech (Winning quote later)
        $quote1 = Quotation::create([
            'rfq_id' => $rfq1->id,
            'vendor_id' => $vendor1->id,
            'status' => 'submitted',
            'delivery_timeline' => '10 Days',
            'notes' => 'Laptops are MacBook Pro equivalent models. Warranty includes next business day support.',
            'total_price' => 24500.00
        ]);

        QuotationItem::create([
            'quotation_id' => $quote1->id,
            'description' => 'Developer Workstation Laptop (32GB RAM, 1TB SSD)',
            'quantity' => 10,
            'unit_price' => 2000.00,
            'total_price' => 20000.00
        ]);

        QuotationItem::create([
            'quotation_id' => $quote1->id,
            'description' => 'Professional 27-inch 4K Monitor',
            'quantity' => 10,
            'unit_price' => 450.00,
            'total_price' => 4500.00
        ]);

        // Quote for RFQ 1 from Apex (Higher price)
        $quote2 = Quotation::create([
            'rfq_id' => $rfq1->id,
            'vendor_id' => $vendor2->id,
            'status' => 'submitted',
            'delivery_timeline' => '15 Days',
            'notes' => 'Workstation laptops are Lenovo ThinkPad models. Delivery terms are DDP.',
            'total_price' => 27000.00
        ]);

        QuotationItem::create([
            'quotation_id' => $quote2->id,
            'description' => 'Developer Workstation Laptop (32GB RAM, 1TB SSD)',
            'quantity' => 10,
            'unit_price' => 2200.00,
            'total_price' => 22000.00
        ]);

        QuotationItem::create([
            'quotation_id' => $quote2->id,
            'description' => 'Professional 27-inch 4K Monitor',
            'quantity' => 10,
            'unit_price' => 500.00,
            'total_price' => 5000.00
        ]);

        // Quote for RFQ 2 from Apex (Pending approval)
        $quote3 = Quotation::create([
            'rfq_id' => $rfq2->id,
            'vendor_id' => $vendor2->id,
            'status' => 'submitted',
            'delivery_timeline' => '5 Days',
            'notes' => 'Bulk supply. Whiteboard markers are black ink.',
            'total_price' => 4550.00
        ]);

        QuotationItem::create([
            'quotation_id' => $quote3->id,
            'description' => 'Ergonomic Office Desk Chair',
            'quantity' => 20,
            'unit_price' => 200.00,
            'total_price' => 4000.00
        ]);

        QuotationItem::create([
            'quotation_id' => $quote3->id,
            'description' => 'A4 Printer Paper Ream',
            'quantity' => 110,
            'unit_price' => 5.00,
            'total_price' => 550.00
        ]);

        // 5. Seed Activity Logs
        ActivityLog::create([
            'user_id' => $admin->id,
            'action' => 'SYSTEM_INIT',
            'description' => 'ERP Workspace created and seed records initialized.',
        ]);

        ActivityLog::create([
            'user_id' => $procurement->id,
            'action' => 'RFQ_CREATED',
            'description' => "RFQ 'IT Equipment Upgrade Q3' published by Alex Mercer",
        ]);

        ActivityLog::create([
            'user_id' => $vendorUser1->id,
            'action' => 'QUOTATION_SUBMITTED',
            'description' => "Quotation #Q-1 submitted by Global Tech Solutions for ₹24,500.00",
        ]);

        ActivityLog::create([
            'user_id' => $vendorUser2->id,
            'action' => 'QUOTATION_SUBMITTED',
            'description' => "Quotation #Q-2 submitted by Apex Office Supplies for ₹27,000.00",
        ]);

        // 6. Seed Purchase Order (Automatically approving Quote 1)
        $rfq1->status = 'closed';
        $rfq1->save();

        $quote1->status = 'approved';
        $quote1->save();

        $quote2->status = 'rejected';
        $quote2->save();

        $po = PurchaseOrder::create([
            'po_number' => 'PO-DEC2026-GLB',
            'rfq_id' => $rfq1->id,
            'quotation_id' => $quote1->id,
            'vendor_id' => $vendor1->id,
            'total_amount' => $quote1->total_price,
            'status' => 'approved', // Seed as approved so invoice can be generated
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po->id,
            'description' => 'Developer Workstation Laptop (32GB RAM, 1TB SSD)',
            'quantity' => 10,
            'unit_price' => 2000.00,
            'total_price' => 20000.00
        ]);

        PurchaseOrderItem::create([
            'purchase_order_id' => $po->id,
            'description' => 'Professional 27-inch 4K Monitor',
            'quantity' => 10,
            'unit_price' => 450.00,
            'total_price' => 4500.00
        ]);

        ActivityLog::create([
            'user_id' => $manager->id,
            'action' => 'QUOTATION_APPROVED',
            'description' => "Quotation #Q-1 from Global Tech Solutions approved. Purchase Order PO-DEC2026-GLB generated.",
        ]);

        // 7. Seed Invoice (For the above PO)
        $invoice = Invoice::create([
            'invoice_number' => 'INV-DEC2026-GLB',
            'purchase_order_id' => $po->id,
            'total_amount' => $po->total_amount,
            'status' => 'unpaid',
        ]);

        InvoiceItem::create([
            'invoice_id' => $invoice->id,
            'description' => 'Developer Workstation Laptop (32GB RAM, 1TB SSD)',
            'quantity' => 10,
            'unit_price' => 2000.00,
            'total_price' => 20000.00
        ]);

        InvoiceItem::create([
            'invoice_id' => $invoice->id,
            'description' => 'Professional 27-inch 4K Monitor',
            'quantity' => 10,
            'unit_price' => 450.00,
            'total_price' => 4500.00
        ]);

        ActivityLog::create([
            'user_id' => $procurement->id,
            'action' => 'INVOICE_GENERATED',
            'description' => "Invoice INV-DEC2026-GLB generated for Purchase Order PO-DEC2026-GLB",
        ]);
    }
}
