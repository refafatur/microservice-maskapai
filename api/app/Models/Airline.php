<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Airline extends Model
{
    protected $table = 'airlines';

    protected $fillable = [
        'kode_maskapai',
        'nama_maskapai',
        'negara',
    ];

    protected $appends = ['kode', 'nama'];

    public function getKodeAttribute()
    {
        return $this->kode_maskapai;
    }

    public function getNamaAttribute()
    {
        return $this->nama_maskapai;
    }

    public function pesawat(): HasMany
    {
        return $this->hasMany(Pesawat::class, 'airline_id');
    }
}
