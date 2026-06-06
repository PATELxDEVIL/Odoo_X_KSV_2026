<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\VendorController;
use App\Http\Controllers\Api\RfqController;
use App\Http\Controllers\Api\QuotationController;
use App\Http\Controllers\Api\PurchaseOrderController;
use App\Http\Controllers\Api\InvoiceController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ActivityLogController;
use Illuminate\Support\Facades\Route;

// Public Authentication Routes
Route::post('/auth/signup', [AuthController::class, 'signup']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Authenticated Routes (Protected by custom token.auth middleware)
Route::middleware(['token.auth'])->group(function () {
    
    // Auth Profile & Logout
    Route::get('/auth/profile', [AuthController::class, 'profile']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Vendors Management
    Route::get('/vendors', [VendorController::class, 'index']);
    Route::get('/vendors/{id}', [VendorController::class, 'show']);
    Route::middleware(['role:admin,procurement'])->group(function () {
        Route::post('/vendors', [VendorController::class, 'store']);
        Route::put('/vendors/{id}', [VendorController::class, 'update']);
        Route::delete('/vendors/{id}', [VendorController::class, 'destroy']);
    });

    // RFQ Management
    Route::get('/rfqs', [RfqController::class, 'index']);
    Route::get('/rfqs/{id}', [RfqController::class, 'show']);
    Route::get('/rfqs/{id}/quotations', [RfqController::class, 'quotations'])->middleware('role:admin,procurement,manager');
    Route::middleware(['role:admin,procurement'])->group(function () {
        Route::post('/rfqs', [RfqController::class, 'store']);
        Route::put('/rfqs/{id}', [RfqController::class, 'update']);
        Route::delete('/rfqs/{id}', [RfqController::class, 'destroy']);
        Route::post('/rfqs/{id}/invite', [RfqController::class, 'invite']);
    });

    // Quotations Management
    Route::get('/quotations', [QuotationController::class, 'index']);
    Route::get('/quotations/{id}', [QuotationController::class, 'show']);
    Route::post('/quotations', [QuotationController::class, 'store'])->middleware('role:vendor');
    Route::post('/quotations/{id}/approve', [QuotationController::class, 'approve'])->middleware('role:admin,manager');
    Route::post('/quotations/{id}/reject', [QuotationController::class, 'reject'])->middleware('role:admin,manager');

    // Purchase Orders Management
    Route::get('/purchase-orders', [PurchaseOrderController::class, 'index']);
    Route::get('/purchase-orders/{id}', [PurchaseOrderController::class, 'show']);
    Route::patch('/purchase-orders/{id}/status', [PurchaseOrderController::class, 'updateStatus']);
    Route::post('/purchase-orders/{id}/invoice', [PurchaseOrderController::class, 'generateInvoice']);

    // Invoices Management
    Route::get('/invoices', [InvoiceController::class, 'index']);
    Route::get('/invoices/{id}', [InvoiceController::class, 'show']);
    Route::patch('/invoices/{id}/status', [InvoiceController::class, 'updateStatus'])->middleware('role:admin,procurement');
    Route::get('/invoices/{id}/pdf', [InvoiceController::class, 'downloadPdf']);
    Route::post('/invoices/{id}/email', [InvoiceController::class, 'sendEmail']);

    // Reports & Analytics (Admin, Procurement and Managers only)
    Route::middleware(['role:admin,procurement,manager'])->group(function () {
        Route::get('/reports/spend', [ReportController::class, 'spend']);
        Route::get('/reports/vendor-performance', [ReportController::class, 'vendorPerformance']);
        Route::get('/activity-logs', [ActivityLogController::class, 'index']);
    });
});
