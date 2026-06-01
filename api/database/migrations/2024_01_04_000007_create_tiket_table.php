<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tiket', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('penerbangan_id')->constrained('penerbangan')->onDelete('cascade');
            $table->string('kode_tiket')->unique();
            $table->string('nomor_kursi');
            $table->decimal('harga', 15, 2);
            $table->enum('status', ['pending', 'booked', 'confirmed', 'checked_in', 'cancelled'])->default('booked');
            $table->string('qr_code')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tiket');
    }
};
