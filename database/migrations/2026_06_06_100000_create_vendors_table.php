<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('vendors', function (Blueprint $table) {
            $table->id();
            $table->string('organization_name');
            $table->string('contact_name');
            $table->string('email')->unique();
            $table->string('phone');
            $table->text('address');
            $table->string('status')->default('pending'); // pending, approved, suspended
            $table->text('capabilities')->nullable(); // comma-separated or text listing of capabilities
            $table->string('gst_number')->nullable();
            $table->integer('rating')->default(4); // 1-5 star ratings
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('vendors');
    }
};
