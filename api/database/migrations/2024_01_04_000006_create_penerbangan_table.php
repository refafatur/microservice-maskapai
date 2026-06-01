<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('penerbangan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pesawat_id')->constrained('pesawat')->onDelete('cascade');
            $table->foreignId('rute_id')->constrained('rute')->onDelete('cascade');
            $table->string('kode_penerbangan')->unique();
            $table->date('tanggal');
            $table->time('jam_berangkat');
            $table->time('jam_tiba');
            $table->enum('status', ['scheduled', 'on_time', 'delay', 'cancelled', 'completed'])->default('scheduled');
            $table->decimal('harga_tiket', 15, 2);
            $table->integer('kursi_tersedia');
            $table->integer('kursi_booked')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('penerbangan');
    }
};
