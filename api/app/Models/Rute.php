<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Rute extends Model
{
    protected $table = 'rute';

    protected $fillable = [
        'kota_asal',
        'negara_asal',
        'kota_tujuan',
        'negara_tujuan',
        'jarak_km',
        'durasi_menit',
    ];

    protected $appends = ['asal', 'tujuan'];

    public function getAsalAttribute()
    {
        return $this->kota_asal;
    }

    public function getTujuanAttribute()
    {
        return $this->kota_tujuan;
    }

    public function penerbangan(): HasMany
    {
        return $this->hasMany(Penerbangan::class, 'rute_id');
    }
}
