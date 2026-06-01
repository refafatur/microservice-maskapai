<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rute', function (Blueprint $table) {
            $table->id();
            $table->string('kota_asal');
            $table->string('negara_asal');
            $table->string('kota_tujuan');
            $table->string('negara_tujuan');
            $table->integer('jarak_km')->nullable();
            $table->integer('durasi_menit')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rute');
    }
};
