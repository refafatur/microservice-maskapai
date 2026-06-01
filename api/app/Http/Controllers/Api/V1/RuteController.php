<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Rute;
use Illuminate\Http\Request;

class RuteController extends \App\Http\Controllers\Controller
{
    public function index()
    {
        try {
            return response()->json([
                'data' => Rute::get(),
            ]);
        } catch (\Exception $e) {
            \Log::error('RuteController index error: ' . $e->getMessage());
            return response()->json([
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kota_asal' => 'required|string',
            'negara_asal' => 'required|string',
            'kota_tujuan' => 'required|string',
            'negara_tujuan' => 'required|string',
            'jarak_km' => 'sometimes|integer|min:0',
            'durasi_menit' => 'sometimes|integer|min:0',
        ]);

        $rute = Rute::create($validated);

        return response()->json([
            'message' => 'Route created successfully',
            'data' => $rute,
        ], 201);
    }

    public function show(Rute $rute)
    {
        return response()->json([
            'data' => $rute,
        ]);
    }

    public function update(Request $request, Rute $rute)
    {
        $validated = $request->validate([
            'kota_asal' => 'sometimes|string',
            'negara_asal' => 'sometimes|string',
            'kota_tujuan' => 'sometimes|string',
            'negara_tujuan' => 'sometimes|string',
            'jarak_km' => 'sometimes|integer|min:0',
            'durasi_menit' => 'sometimes|integer|min:0',
        ]);

        $rute->update($validated);

        return response()->json([
            'message' => 'Route updated successfully',
            'data' => $rute,
        ]);
    }

    public function destroy(Rute $rute)
    {
        $rute->delete();

        return response()->json([
            'message' => 'Route deleted successfully',
        ]);
    }
}
