<?php

namespace App\Http\Controllers\Api\V1;

use App\Models\Tiket;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class TiketController extends \App\Http\Controllers\Controller
{
    use AuthorizesRequests;
    public function index()
    {
        try {
            return response()->json([
                'data' => Tiket::with('user', 'penerbangan', 'penerbangan.rute')->get(),
            ]);
        } catch (\Exception $e) {
            \Log::error('TiketController index error: ' . $e->getMessage());
            return response()->json([
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'penerbangan_id' => 'required|exists:penerbangan,id',
            'nomor_kursi' => 'sometimes|string|nullable',
        ]);

        $penerbangan = \App\Models\Penerbangan::findOrFail($validated['penerbangan_id']);

        // Check if seats available
        if ($penerbangan->kursi_tersedia <= 0) {
            return response()->json([
                'message' => 'No seats available',
            ], 400);
        }

        // Generate nomor_kursi if not provided
        $nomor_kursi = $validated['nomor_kursi'] ?? $this->generateSeatNumber();

        $tiket = Tiket::create([
            'user_id' => auth()->id(),
            'penerbangan_id' => $validated['penerbangan_id'],
            'kode_tiket' => 'TKT-' . strtoupper(Str::random(8)),
            'nomor_kursi' => $nomor_kursi,
            'harga' => $penerbangan->harga_tiket ?? 500000,
            'status' => 'booked',
            'qr_code' => 'QR-' . uniqid(),
        ]);

        // Update available seats
        $penerbangan->decrement('kursi_tersedia');

        return response()->json([
            'message' => 'Ticket booked successfully',
            'data' => $tiket,
        ], 201);
    }

    private function generateSeatNumber()
    {
        $rows = ['A', 'B', 'C', 'D', 'E', 'F'];
        $cols = range(1, 60);
        
        $row = $rows[array_rand($rows)];
        $col = $cols[array_rand($cols)];
        
        return $row . $col;
    }

    public function show(Tiket $tiket)
    {
        return response()->json([
            'data' => $tiket->load('user', 'penerbangan', 'penerbangan.rute'),
        ]);
    }

    public function myTickets()
    {
        return response()->json([
            'data' => Tiket::where('user_id', auth()->id())
                ->with('penerbangan', 'penerbangan.rute')
                ->paginate(15),
        ]);
    }

    public function myTicketDetail(Tiket $tiket)
    {
        try {
            // Ensure the ticket belongs to the authenticated user
            if ($tiket->user_id !== auth()->id()) {
                return response()->json([
                    'message' => 'Unauthorized access to this ticket',
                ], 403);
            }

            // Eager load all related data
            $tiket->load([
                'user',
                'penerbangan.rute',
                'penerbangan.pesawat.airline',
            ]);

            return response()->json([
                'data' => $tiket,
            ]);
        } catch (\Exception $e) {
            \Log::error('myTicketDetail error: ' . $e->getMessage());
            return response()->json([
                'message' => 'Tiket tidak ditemukan',
                'error' => $e->getMessage(),
            ], 404);
        }
    }

    public function update(Request $request, Tiket $tiket)
    {
        $this->authorize('update', $tiket);

        $validated = $request->validate([
            'status' => 'sometimes|in:pending,booked,confirmed,checked_in,cancelled',
            'nomor_kursi' => 'sometimes|string',
        ]);

        $tiket->update($validated);

        return response()->json([
            'message' => 'Ticket updated successfully',
            'data' => $tiket->load('user', 'penerbangan', 'penerbangan.rute'),
        ]);
    }

    public function destroy(Tiket $tiket)
    {
        $this->authorize('delete', $tiket);

        $penerbangan = $tiket->penerbangan;
        $penerbangan->increment('kursi_tersedia');

        $tiket->delete();

        return response()->json([
            'message' => 'Ticket cancelled successfully',
        ]);
    }
}
