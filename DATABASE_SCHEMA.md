# 📊 Database Schema Reference

## Overview

Database `maskapai` berisi 6 tabel utama:

```
users ──────────┐
                │
                ├─→ tiket ←─ penerbangan ←─ rute
                │                  ↑
                │                  │
pesawat ────────┴──→ penerbangan ←─┘

airlines ──────→ pesawat
```

---

## Table Structure

### 1. USERS

Tabel untuk user aplikasi (customer, admin, petugas)

```
users
├─ id: BIGINT (Primary Key)
├─ name: VARCHAR
├─ email: VARCHAR (UNIQUE)
├─ email_verified_at: TIMESTAMP
├─ password: VARCHAR
├─ remember_token: VARCHAR
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

### 2. AIRLINES (Maskapai)

Tabel untuk data maskapai penerbangan

```
airlines
├─ id: BIGINT (Primary Key)
├─ kode_maskapai: VARCHAR (UNIQUE)
├─ nama_maskapai: VARCHAR
├─ negara: VARCHAR (NULLABLE)
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

### 3. PESAWAT (Aircraft)

Tabel untuk data pesawat

```
pesawat
├─ id: BIGINT (Primary Key)
├─ airline_id: BIGINT (Foreign Key → airlines.id)
├─ tipe_pesawat: VARCHAR
├─ kode_pesawat: VARCHAR (UNIQUE)
├─ kapasitas: INT
├─ status: ENUM ('aktif', 'maintenance', 'retired')
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

### 4. RUTE (Routes)

Tabel untuk data rute penerbangan

```
rute
├─ id: BIGINT (Primary Key)
├─ kota_asal: VARCHAR
├─ negara_asal: VARCHAR
├─ kota_tujuan: VARCHAR
├─ negara_tujuan: VARCHAR
├─ jarak_km: INT (NULLABLE)
├─ durasi_menit: INT (NULLABLE)
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

### 5. PENERBANGAN (Flights)

Tabel untuk jadwal penerbangan

```
penerbangan
├─ id: BIGINT (Primary Key)
├─ pesawat_id: BIGINT (Foreign Key → pesawat.id)
├─ rute_id: BIGINT (Foreign Key → rute.id)
├─ kode_penerbangan: VARCHAR (UNIQUE)
├─ tanggal_keberangkatan: DATE
├─ waktu_keberangkatan: TIME
├─ tanggal_kedatangan: DATE
├─ waktu_kedatangan: TIME
├─ status_penerbangan: ENUM ('terjadwal', 'boarding', 'terbang', 'tiba', 'dibatalkan')
├─ harga_tiket: DECIMAL(10,2)
├─ kursi_tersedia: INT
├─ kursi_booked: INT
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

### 6. TIKET (Tickets)

Tabel untuk pembelian tiket oleh user

```
tiket
├─ id: BIGINT (Primary Key)
├─ user_id: BIGINT (Foreign Key → users.id)
├─ penerbangan_id: BIGINT (Foreign Key → penerbangan.id)
├─ nomor_tiket: VARCHAR (UNIQUE)
├─ nama_penumpang: VARCHAR
├─ status_tiket: ENUM ('aktif', 'digunakan', 'dibatalkan')
├─ harga_dibayar: DECIMAL(10,2)
├─ metode_pembayaran: VARCHAR (NULLABLE)
├─ tanggal_pembelian: TIMESTAMP
├─ created_at: TIMESTAMP
└─ updated_at: TIMESTAMP
```

---

## Relationships

### Users → Tiket (One-to-Many)

- Satu user bisa punya banyak tiket
- Query: `$user->tikets()` atau `User::find(1)->tikets`

### Penerbangan → Tiket (One-to-Many)

- Satu flight bisa punya banyak tiket
- Query: `$penerbangan->tikets()` atau `Penerbangan::find(1)->tikets`

### Pesawat → Penerbangan (One-to-Many)

- Satu pesawat bisa melakukan banyak penerbangan
- Query: `$pesawat->penerbangans()` atau `Pesawat::find(1)->penerbangans`

### Rute → Penerbangan (One-to-Many)

- Satu rute bisa melayani banyak penerbangan
- Query: `$rute->penerbangans()` atau `Rute::find(1)->penerbangans`

### Airline → Pesawat (One-to-Many)

- Satu maskapai punya banyak pesawat
- Query: `$airline->pesawats()` atau `Airline::find(1)->pesawats`

---

## Sample Data

Ketika `php artisan db:seed` dijalankan, akan membuat:

### Airlines

| kode | nama             | negara    |
| ---- | ---------------- | --------- |
| GA   | Garuda Indonesia | Indonesia |
| QZ   | Lion Air         | Indonesia |
| ID   | Batik Air        | Indonesia |

### Pesawat

| kode   | tipe        | kapasitas | airline          |
| ------ | ----------- | --------- | ---------------- |
| GA-001 | Boeing 777  | 350       | Garuda Indonesia |
| QZ-001 | Airbus A320 | 180       | Lion Air         |

### Rute

| asal    | tujuan     | jarak | durasi |
| ------- | ---------- | ----- | ------ |
| Jakarta | Bali       | 850   | 120    |
| Jakarta | Surabaya   | 650   | 90     |
| Bali    | Yogyakarta | 400   | 60     |

### Penerbangan

| kode   | pesawat | rute             | tanggal    | harga   |
| ------ | ------- | ---------------- | ---------- | ------- |
| GA-001 | GA-001  | Jakarta-Bali     | 2024-01-15 | 1500000 |
| QZ-001 | QZ-001  | Jakarta-Surabaya | 2024-01-15 | 800000  |

---

## Query Examples

### Get all airlines

```bash
php artisan tinker
>>> Airline::all()
```

### Get flights from Jakarta to Bali

```bash
>>> Penerbangan::whereHas('rute', function($q) {
  $q->where('kota_asal', 'Jakarta')->where('kota_tujuan', 'Bali');
})->get()
```

### Get user's tickets with flight details

```bash
>>> User::find(1)->tikets()->with('penerbangan.rute')->get()
```

### Get available seats for a flight

```bash
>>> $flight = Penerbangan::find(1);
>>> $available = $flight->kursi_tersedia - $flight->kursi_booked;
```

---

## API Endpoints for Database Operations

### Public Endpoints

- `GET /api/v1/penerbangan` - Get all flights
- `GET /api/v1/penerbangan/{id}` - Get flight details
- `GET /api/v1/rute` - Get all routes

### Protected Endpoints (Require Login)

- `GET /api/v1/airlines` - Get all airlines
- `POST /api/v1/airlines` - Create airline (Admin only)
- `GET /api/v1/pesawat` - Get all aircraft
- `POST /api/v1/pesawat` - Create aircraft (Admin only)
- `POST /api/v1/tiket` - Buy ticket
- `GET /api/v1/my-tickets` - Get user's tickets
- `DELETE /api/v1/tiket/{id}` - Cancel ticket

---

## Database Maintenance

### Reset Database (Warning: Deletes all data!)

```bash
php artisan migrate:refresh --seed
```

### Run Migrations Only (Without Seeding)

```bash
php artisan migrate
```

### Rollback Last Migration

```bash
php artisan migrate:rollback
```

### View Database via MySQL

```bash
mysql -u maskapai -p maskapai
# Password: maskapai123
mysql> use maskapai;
mysql> show tables;
mysql> describe airlines;
```

---

## Notes

- Semua `id` adalah auto-increment BIGINT
- Semua tabel punya `created_at` dan `updated_at` timestamps
- Foreign keys sudah dikonfigurasi dengan cascade delete
- Indexes sudah ada di kolom frequently-queried
- Default timezone: UTC (sesuai Laravel default)
