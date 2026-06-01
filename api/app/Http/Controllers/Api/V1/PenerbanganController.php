<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Penerbangan;
use Illuminate\Http\Request;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class PenerbanganController extends \App\Http\Controllers\Controller
{
    use AuthorizesRequests;
    public function index(Request $request)
    {
        try {
            $query = Penerbangan::with(['pesawat', 'rute']);

            // Filter by asal (origin)
            if ($request->has('asal') && $request->asal) {
                $query->whereHas('rute', function ($q) use ($request) {
                    $q->where('kota_asal', $request->asal);
                });
            }

            // Filter by tujuan (destination)
            if ($request->has('tujuan') && $request->tujuan) {
                $query->whereHas('rute', function ($q) use ($request) {
                    $q->where('kota_tujuan', $request->tujuan);
                });
            }

            // Filter by date
            if ($request->has('tanggal') && $request->tanggal) {
                $query->where('tanggal', $request->tanggal);
            }

            $penerbangan = $query->get();

            return response()->json([
                'data' => $penerbangan,
            ]);
        } catch (\Exception $e) {
            \Log::error('PenerbanganController index error: ' . $e->getMessage());
            return response()->json([
                'error' => $e->getMessage(),
                'message' => 'Failed to fetch flights'
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'kode_penerbangan' => 'required|string|unique:penerbangan',
            'pesawat_id' => 'required|exists:pesawat,id',
            'rute_id' => 'required|exists:rute,id',
            'tanggal' => 'required|date',
            'jam_berangkat' => 'required|date_format:H:i',
            'jam_tiba' => 'required|date_format:H:i',
            'status' => 'sometimes|in:scheduled,on_time,delay,cancelled,completed',
            'harga_tiket' => 'required|numeric|min:0',
            'kursi_tersedia' => 'sometimes|integer|min:0',
        ]);

        $pesawat = \App\Models\Pesawat::find($validated['pesawat_id']);
        $validated['kursi_tersedia'] ??= $pesawat->kapasitas;

        $penerbangan = Penerbangan::create($validated);

        return response()->json([
            'message' => 'Flight created successfully',
            'data' => $penerbangan->load('pesawat', 'rute'),
        ], 201);
    }

    public function show(Penerbangan $penerbangan)
    {
        return response()->json([
            'data' => $penerbangan->load('pesawat', 'rute', 'tiket'),
        ]);
    }

    public function update(Request $request, Penerbangan $penerbangan)
    {
        $validated = $request->validate([
            'kode_penerbangan' => 'sometimes|string|unique:penerbangan,kode_penerbangan,' . $penerbangan->id,
            'pesawat_id' => 'sometimes|exists:pesawat,id',
            'rute_id' => 'sometimes|exists:rute,id',
            'tanggal' => 'sometimes|date',
            'jam_berangkat' => 'sometimes|date_format:H:i',
            'jam_tiba' => 'sometimes|date_format:H:i',
            'status' => 'sometimes|in:scheduled,on_time,delay,cancelled,completed',
            'harga_tiket' => 'sometimes|numeric|min:0',
            'kursi_tersedia' => 'sometimes|integer|min:0',
        ]);

        $penerbangan->update($validated);

        return response()->json([
            'message' => 'Flight updated successfully',
            'data' => $penerbangan->load('pesawat', 'rute'),
        ]);
    }

    public function destroy(Penerbangan $penerbangan)
    {
        $penerbangan->delete();

        return response()->json([
            'message' => 'Flight deleted successfully',
        ]);
    }
}
