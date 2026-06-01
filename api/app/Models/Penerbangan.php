<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Penerbangan extends Model
{
    protected $table = 'penerbangan';

    protected $fillable = [
        'kode_penerbangan',
        'pesawat_id',
        'rute_id',
        'tanggal',
        'jam_berangkat',
        'jam_tiba',
        'status',
        'harga_tiket',
        'kursi_tersedia',
    ];

    protected $casts = [
        'tanggal' => 'date',
    ];

    protected $appends = ['airline'];

    public function pesawat(): BelongsTo
    {
        return $this->belongsTo(Pesawat::class, 'pesawat_id');
    }

    public function rute(): BelongsTo
    {
        return $this->belongsTo(Rute::class, 'rute_id');
    }

    public function getAirlineAttribute()
    {
        return $this->pesawat?->airline;
    }

    public function tiket(): HasMany
    {
        return $this->hasMany(Tiket::class, 'penerbangan_id');
    }
}
