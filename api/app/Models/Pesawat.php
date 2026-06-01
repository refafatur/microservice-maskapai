<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pesawat extends Model
{
    protected $table = 'pesawat';

    protected $fillable = [
        'airline_id',
        'kode_pesawat',
        'kapasitas',
        'tipe_pesawat',
    ];

    public function airline(): BelongsTo
    {
        return $this->belongsTo(Airline::class, 'airline_id');
    }

    public function penerbangan(): HasMany
    {
        return $this->hasMany(Penerbangan::class, 'pesawat_id');
    }
}
