<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PurchaseOrder extends Model
{
    use HasFactory;

    protected $fillable = [
        'po_number',
        'rfq_id',
        'quotation_id',
        'vendor_id',
        'total_amount',
        'tax_amount',
        'grand_total',
        'status', // pending, approved, shipped, delivered, cancelled
    ];

    public function rfq()
    {
        return $this->belongsTo(Rfq::class);
    }

    public function quotation()
    {
        return $this->belongsTo(Quotation::class);
    }

    public function vendor()
    {
        return $this->belongsTo(Vendor::class);
    }

    public function items()
    {
        return $this->hasMany(PurchaseOrderItem::class);
    }

    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }
}
