<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Tiket extends Model
{
    protected $table = 'tiket';

    protected $fillable = [
        'user_id',
        'penerbangan_id',
        'kode_tiket',
        'nomor_kursi',
        'harga',
        'status',
        'qr_code',
    ];

    protected $casts = [
        'harga' => 'decimal:2',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function penerbangan(): BelongsTo
    {
        return $this->belongsTo(Penerbangan::class, 'penerbangan_id');
    }
}
