<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Pesawat;
use Illuminate\Http\Request;

class PesawatController extends \App\Http\Controllers\Controller
{
    public function index()
    {
        try {
            return response()->json([
                'data' => Pesawat::with('airline', 'penerbangan')->get(),
            ]);
        } catch (\Exception $e) {
            \Log::error('PesawatController index error: ' . $e->getMessage());
            return response()->json([
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'airline_id' => 'required|exists:airlines,id',
            'kode_pesawat' => 'required|string|unique:pesawat',
            'kapasitas' => 'required|integer|min:1',
            'tipe_pesawat' => 'sometimes|string',
        ]);

        $pesawat = Pesawat::create($validated);

        return response()->json([
            'message' => 'Aircraft created successfully',
            'data' => $pesawat,
        ], 201);
    }

    public function show(Pesawat $pesawat)
    {
        return response()->json([
            'data' => $pesawat->load('airline', 'penerbangan'),
        ]);
    }

    public function update(Request $request, Pesawat $pesawat)
    {
        $validated = $request->validate([
            'airline_id' => 'sometimes|exists:airlines,id',
            'kode_pesawat' => 'sometimes|string|unique:pesawat,kode_pesawat,' . $pesawat->id,
            'kapasitas' => 'sometimes|integer|min:1',
            'tipe_pesawat' => 'sometimes|string',
        ]);

        $pesawat->update($validated);

        return response()->json([
            'message' => 'Aircraft updated successfully',
            'data' => $pesawat,
        ]);
    }

    public function destroy(Pesawat $pesawat)
    {
        $pesawat->delete();

        return response()->json([
            'message' => 'Aircraft deleted successfully',
        ]);
    }
}
