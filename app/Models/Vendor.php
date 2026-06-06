<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Vendor extends Model
{
    use HasFactory;

    protected $fillable = [
        'organization_name',
        'contact_name',
        'email',
        'phone',
        'address',
        'status',
        'capabilities',
        'gst_number',
        'rating',
    ];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function rfqs()
    {
        return $this->belongsToMany(Rfq::class, 'rfq_vendor');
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
