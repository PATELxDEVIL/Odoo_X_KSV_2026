<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Rfq extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'deadline',
        'status', // draft, active, closed
        'attachments',
    ];

    protected $casts = [
        'deadline' => 'datetime',
        'attachments' => 'array',
    ];

    public function vendors()
    {
        return $this->belongsToMany(Vendor::class, 'rfq_vendor');
    }

    public function quotations()
    {
        return $this->hasMany(Quotation::class);
    }

    public function purchaseOrders()
    {
        return $this->hasMany(PurchaseOrder::class);
    }
}
