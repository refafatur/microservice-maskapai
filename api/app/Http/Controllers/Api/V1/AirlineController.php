<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Airline;
use Illuminate\Http\Request;

class AirlineController extends \App\Http\Controllers\Controller
{
    public function index()
    {
        try {
            return response()->json([
                'data' => Airline::with('pesawat')->get(),
            ]);
        } catch (\Exception $e) {
            \Log::error('AirlineController index error: ' . $e->getMessage());
            return response()->json([
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kode_maskapai' => 'required|string|unique:airlines',
            'nama_maskapai' => 'required|string',
            'negara' => 'sometimes|string',
        ]);

        $airline = Airline::create($validated);

        return response()->json([
            'message' => 'Airline created successfully',
            'data' => $airline,
        ], 201);
    }

    public function show(Airline $airline)
    {
        return response()->json([
            'data' => $airline->load('pesawat'),
        ]);
    }

    public function update(Request $request, Airline $airline)
    {
        $validated = $request->validate([
            'kode_maskapai' => 'sometimes|string|unique:airlines,kode_maskapai,' . $airline->id,
            'nama_maskapai' => 'sometimes|string',
            'negara' => 'sometimes|string',
        ]);

        $airline->update($validated);

        return response()->json([
            'message' => 'Airline updated successfully',
            'data' => $airline,
        ]);
    }

    public function destroy(Airline $airline)
    {
        $airline->delete();

        return response()->json([
            'message' => 'Airline deleted successfully',
        ]);
    }
}
