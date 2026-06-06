<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Vendor;
use App\Models\Rfq;
use App\Models\Quotation;
use App\Models\PurchaseOrder;
use App\Models\Invoice;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProcurementWorkflowTest extends TestCase
{
    use RefreshDatabase;

    public function test_complete_procurement_workflow()
    {
        // 1. Create a Vendor
        $vendor = Vendor::create([
            'organization_name' => 'Test Vendor LLC',
            'contact_name' => 'Supplier John',
            'email' => 'john@testvendor.com',
            'phone' => '1234567890',
            'address' => '123 Supplier Row',
            'status' => 'approved',
        ]);

        // 2. Create a Vendor User
        $vendorUser = User::create([
            'name' => 'Supplier John',
            'email' => 'john@testvendor.com',
            'password' => bcrypt('password'),
            'role' => 'vendor',
            'vendor_id' => $vendor->id,
            'api_token' => 'vendor_test_token',
        ]);

        // 3. Create a Procurement Officer User
        $procurementUser = User::create([
            'name' => 'Procurement Officer',
            'email' => 'procurement@test.com',
            'password' => bcrypt('password'),
            'role' => 'procurement',
            'api_token' => 'procurement_test_token',
        ]);

        // 4. Create a Manager User
        $managerUser = User::create([
            'name' => 'Manager User',
            'email' => 'manager@test.com',
            'password' => bcrypt('password'),
            'role' => 'manager',
            'api_token' => 'manager_test_token',
        ]);

        // --- Step A: Procurement Officer Creates RFQ ---
        $rfqResponse = $this->withHeaders([
            'Authorization' => 'Bearer procurement_test_token'
        ])->postJson('/api/rfqs', [
            'title' => 'Server Equipment Procurement',
            'description' => 'Need 5 new high performance rack servers.',
            'deadline' => now()->addDays(5)->toIso8601String(),
            'status' => 'active',
            'vendor_ids' => [$vendor->id]
        ]);

        $rfqResponse->assertStatus(201);
        $rfqId = $rfqResponse->json('id');
        $this->assertDatabaseHas('rfqs', ['title' => 'Server Equipment Procurement']);

        // --- Step B: Vendor Submits Quotation ---
        $quoteResponse = $this->withHeaders([
            'Authorization' => 'Bearer vendor_test_token'
        ])->postJson('/api/quotations', [
            'rfq_id' => $rfqId,
            'delivery_timeline' => '12 Days',
            'notes' => 'Includes setup assistance.',
            'items' => [
                [
                    'description' => 'Rack Server 2U Enterprise',
                    'quantity' => 5,
                    'unit_price' => 3000.00
                ]
            ]
        ]);

        $quoteResponse->assertStatus(201);
        $quoteId = $quoteResponse->json('id');
        $this->assertDatabaseHas('quotations', ['rfq_id' => $rfqId, 'total_price' => 15000.00]);

        // --- Step C: Manager Approves Quotation & Generates PO ---
        $approveResponse = $this->withHeaders([
            'Authorization' => 'Bearer manager_test_token'
        ])->postJson("/api/quotations/{$quoteId}/approve");

        $approveResponse->assertStatus(200);
        $poId = $approveResponse->json('po.id');
        $poNumber = $approveResponse->json('po.po_number');
        
        $this->assertDatabaseHas('purchase_orders', ['id' => $poId, 'status' => 'pending']);
        $this->assertDatabaseHas('rfqs', ['id' => $rfqId, 'status' => 'closed']);

        // --- Step D: Convert PO to Invoice ---
        $invoiceResponse = $this->withHeaders([
            'Authorization' => 'Bearer procurement_test_token'
        ])->postJson("/api/purchase-orders/{$poId}/invoice");

        $invoiceResponse->assertStatus(201);
        $invoiceId = $invoiceResponse->json('invoice.id');
        $this->assertDatabaseHas('invoices', ['purchase_order_id' => $poId, 'status' => 'unpaid']);

        // --- Step E: Download PDF invoice ---
        $pdfResponse = $this->withHeaders([
            'Authorization' => 'Bearer procurement_test_token'
        ])->get("/api/invoices/{$invoiceId}/pdf");

        $pdfResponse->assertStatus(200);
        $pdfResponse->assertHeader('Content-Type', 'application/pdf');
    }
}
