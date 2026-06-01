<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Airline;
use App\Models\Pesawat;
use App\Models\Rute;
use App\Models\Penerbangan;
use App\Models\Tiket;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Users
        $users = [
            [
                'name' => 'Admin User',
                'email' => 'admin@maskapai.com',
                'password' => bcrypt('password123'),
                'role' => 'admin',
            ],
            [
                'name' => 'Petugas User',
                'email' => 'petugas@maskapai.com',
                'password' => bcrypt('password123'),
                'role' => 'petugas',
            ],
            [
                'name' => 'Budi Santoso',
                'email' => 'budi@example.com',
                'password' => bcrypt('password123'),
                'role' => 'customer',
            ],
            [
                'name' => 'Siti Nurhaliza',
                'email' => 'siti@example.com',
                'password' => bcrypt('password123'),
                'role' => 'customer',
            ],
            [
                'name' => 'Rinto Harahap',
                'email' => 'rinto@example.com',
                'password' => bcrypt('password123'),
                'role' => 'customer',
            ],
            [
                'name' => 'Diana Kusuma',
                'email' => 'diana@example.com',
                'password' => bcrypt('password123'),
                'role' => 'customer',
            ],
        ];

        foreach ($users as $user) {
            User::create($user);
        }

        // Create Airlines
        $airlines = [
            [
                'kode_maskapai' => 'GA',
                'nama_maskapai' => 'Garuda Indonesia',
                'negara' => 'Indonesia',
            ],
            [
                'kode_maskapai' => 'QZ',
                'nama_maskapai' => 'Lion Air',
                'negara' => 'Indonesia',
            ],
            [
                'kode_maskapai' => 'ID',
                'nama_maskapai' => 'Batik Air',
                'negara' => 'Indonesia',
            ],
            [
                'kode_maskapai' => 'SJ',
                'nama_maskapai' => 'Sriwijaya Air',
                'negara' => 'Indonesia',
            ],
        ];

        foreach ($airlines as $airline) {
            Airline::create($airline);
        }

        // Create Aircraft
        $pesawatList = [
            [
                'airline_id' => 1, // Garuda
                'tipe_pesawat' => 'Boeing 777',
                'kode_pesawat' => 'GA-001',
                'kapasitas' => 350,
                'status' => 'aktif',
            ],
            [
                'airline_id' => 1, // Garuda
                'tipe_pesawat' => 'Boeing 737',
                'kode_pesawat' => 'GA-002',
                'kapasitas' => 189,
                'status' => 'aktif',
            ],
            [
                'airline_id' => 2, // Lion Air
                'tipe_pesawat' => 'Airbus A320',
                'kode_pesawat' => 'QZ-001',
                'kapasitas' => 180,
                'status' => 'aktif',
            ],
            [
                'airline_id' => 2, // Lion Air
                'tipe_pesawat' => 'Airbus A320',
                'kode_pesawat' => 'QZ-002',
                'kapasitas' => 180,
                'status' => 'aktif',
            ],
            [
                'airline_id' => 3, // Batik Air
                'tipe_pesawat' => 'Airbus A320',
                'kode_pesawat' => 'ID-001',
                'kapasitas' => 180,
                'status' => 'aktif',
            ],
            [
                'airline_id' => 4, // Sriwijaya
                'tipe_pesawat' => 'Boeing 737',
                'kode_pesawat' => 'SJ-001',
                'kapasitas' => 189,
                'status' => 'aktif',
            ],
        ];

        foreach ($pesawatList as $pesawat) {
            Pesawat::create($pesawat);
        }

        // Create Routes
        $routes = [
            [
                'kota_asal' => 'Jakarta',
                'negara_asal' => 'Indonesia',
                'kota_tujuan' => 'Surabaya',
                'negara_tujuan' => 'Indonesia',
                'jarak_km' => 650,
                'durasi_menit' => 90,
            ],
            [
                'kota_asal' => 'Jakarta',
                'negara_asal' => 'Indonesia',
                'kota_tujuan' => 'Bali',
                'negara_tujuan' => 'Indonesia',
                'jarak_km' => 850,
                'durasi_menit' => 120,
            ],
            [
                'kota_asal' => 'Jakarta',
                'negara_asal' => 'Indonesia',
                'kota_tujuan' => 'Yogyakarta',
                'negara_tujuan' => 'Indonesia',
                'jarak_km' => 500,
                'durasi_menit' => 75,
            ],
            [
                'kota_asal' => 'Jakarta',
                'negara_asal' => 'Indonesia',
                'kota_tujuan' => 'Medan',
                'negara_tujuan' => 'Indonesia',
                'jarak_km' => 900,
                'durasi_menit' => 135,
            ],
            [
                'kota_asal' => 'Surabaya',
                'negara_asal' => 'Indonesia',
                'kota_tujuan' => 'Bali',
                'negara_tujuan' => 'Indonesia',
                'jarak_km' => 350,
                'durasi_menit' => 50,
            ],
            [
                'kota_asal' => 'Bali',
                'negara_asal' => 'Indonesia',
                'kota_tujuan' => 'Yogyakarta',
                'negara_tujuan' => 'Indonesia',
                'jarak_km' => 400,
                'durasi_menit' => 60,
            ],
            [
                'kota_asal' => 'Jakarta',
                'negara_asal' => 'Indonesia',
                'kota_tujuan' => 'Bandung',
                'negara_tujuan' => 'Indonesia',
                'jarak_km' => 180,
                'durasi_menit' => 45,
            ],
        ];

        foreach ($routes as $route) {
            Rute::create($route);
        }

        // Create Flights
        $today = Carbon::today();
        $tomorrow = Carbon::tomorrow();
        $next7Days = Carbon::now()->addDays(7);

        $flights = [
            // Today's flights
            [
                'pesawat_id' => 1,
                'rute_id' => 1,
                'kode_penerbangan' => 'GA-001-JKT-SUB',
                'tanggal' => $today->format('Y-m-d'),
                'jam_berangkat' => '06:00',
                'jam_tiba' => '07:30',
                'status' => 'on_time',
                'harga_tiket' => 850000,
                'kursi_tersedia' => 350,
                'kursi_booked' => 0,
            ],
            [
                'pesawat_id' => 2,
                'rute_id' => 2,
                'kode_penerbangan' => 'GA-002-JKT-BLI',
                'tanggal' => $today->format('Y-m-d'),
                'jam_berangkat' => '08:00',
                'jam_tiba' => '10:00',
                'status' => 'scheduled',
                'harga_tiket' => 1200000,
                'kursi_tersedia' => 189,
                'kursi_booked' => 0,
            ],
            [
                'pesawat_id' => 3,
                'rute_id' => 1,
                'kode_penerbangan' => 'QZ-001-JKT-SUB',
                'tanggal' => $today->format('Y-m-d'),
                'jam_berangkat' => '10:30',
                'jam_tiba' => '12:00',
                'status' => 'scheduled',
                'harga_tiket' => 650000,
                'kursi_tersedia' => 180,
                'kursi_booked' => 0,
            ],

            // Tomorrow's flights
            [
                'pesawat_id' => 1,
                'rute_id' => 3,
                'kode_penerbangan' => 'GA-003-JKT-YGY',
                'tanggal' => $tomorrow->format('Y-m-d'),
                'jam_berangkat' => '07:00',
                'jam_tiba' => '08:15',
                'status' => 'scheduled',
                'harga_tiket' => 950000,
                'kursi_tersedia' => 350,
                'kursi_booked' => 0,
            ],
            [
                'pesawat_id' => 4,
                'rute_id' => 4,
                'kode_penerbangan' => 'QZ-002-JKT-MDN',
                'tanggal' => $tomorrow->format('Y-m-d'),
                'jam_berangkat' => '09:00',
                'jam_tiba' => '11:15',
                'status' => 'scheduled',
                'harga_tiket' => 1100000,
                'kursi_tersedia' => 180,
                'kursi_booked' => 0,
            ],
            [
                'pesawat_id' => 5,
                'rute_id' => 5,
                'kode_penerbangan' => 'ID-001-SUB-BLI',
                'tanggal' => $tomorrow->format('Y-m-d'),
                'jam_berangkat' => '12:00',
                'jam_tiba' => '12:50',
                'status' => 'scheduled',
                'harga_tiket' => 700000,
                'kursi_tersedia' => 180,
                'kursi_booked' => 0,
            ],

            // Next 7 days flights
            [
                'pesawat_id' => 6,
                'rute_id' => 2,
                'kode_penerbangan' => 'SJ-001-JKT-BLI',
                'tanggal' => $next7Days->format('Y-m-d'),
                'jam_berangkat' => '06:30',
                'jam_tiba' => '08:30',
                'status' => 'scheduled',
                'harga_tiket' => 1150000,
                'kursi_tersedia' => 189,
                'kursi_booked' => 0,
            ],
            [
                'pesawat_id' => 1,
                'rute_id' => 7,
                'kode_penerbangan' => 'GA-004-JKT-BDG',
                'tanggal' => $next7Days->format('Y-m-d'),
                'jam_berangkat' => '14:00',
                'jam_tiba' => '14:45',
                'status' => 'scheduled',
                'harga_tiket' => 500000,
                'kursi_tersedia' => 350,
                'kursi_booked' => 0,
            ],
        ];

        foreach ($flights as $flight) {
            Penerbangan::create($flight);
        }

        // Create Tickets
        $seatNumbers = ['1A', '1B', '1C', '2A', '2B', '2C', '3A', '3B', '3C'];
        $tickets = [
            [
                'user_id' => 3, // Budi
                'penerbangan_id' => 1,
                'kode_tiket' => 'TKT-' . date('YmdHis') . '-001',
                'nomor_kursi' => $seatNumbers[0],
                'harga' => 850000,
                'status' => 'booked',
                'qr_code' => 'QR-001',
            ],
            [
                'user_id' => 4, // Siti
                'penerbangan_id' => 1,
                'kode_tiket' => 'TKT-' . date('YmdHis') . '-002',
                'nomor_kursi' => $seatNumbers[1],
                'harga' => 850000,
                'status' => 'booked',
                'qr_code' => 'QR-002',
            ],
            [
                'user_id' => 5, // Rinto
                'penerbangan_id' => 2,
                'kode_tiket' => 'TKT-' . date('YmdHis') . '-003',
                'nomor_kursi' => $seatNumbers[2],
                'harga' => 1200000,
                'status' => 'booked',
                'qr_code' => 'QR-003',
            ],
            [
                'user_id' => 6, // Diana
                'penerbangan_id' => 3,
                'kode_tiket' => 'TKT-' . date('YmdHis') . '-004',
                'nomor_kursi' => $seatNumbers[3],
                'harga' => 650000,
                'status' => 'booked',
                'qr_code' => 'QR-004',
            ],
            [
                'user_id' => 3, // Budi
                'penerbangan_id' => 4,
                'kode_tiket' => 'TKT-' . date('YmdHis') . '-005',
                'nomor_kursi' => $seatNumbers[4],
                'harga' => 950000,
                'status' => 'booked',
                'qr_code' => 'QR-005',
            ],
            [
                'user_id' => 4, // Siti
                'penerbangan_id' => 5,
                'kode_tiket' => 'TKT-' . date('YmdHis') . '-006',
                'nomor_kursi' => $seatNumbers[5],
                'harga' => 1100000,
                'status' => 'booked',
                'qr_code' => 'QR-006',
            ],
            [
                'user_id' => 5, // Rinto
                'penerbangan_id' => 6,
                'kode_tiket' => 'TKT-' . date('YmdHis') . '-007',
                'nomor_kursi' => $seatNumbers[6],
                'harga' => 700000,
                'status' => 'booked',
                'qr_code' => 'QR-007',
            ],
        ];

        foreach ($tickets as $ticket) {
            Tiket::create($ticket);
        }
    }
}
