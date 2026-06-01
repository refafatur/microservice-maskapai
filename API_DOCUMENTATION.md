# API Documentation - Maskapai Airlines System

## Overview

REST API untuk sistem manajemen maskapai penerbangan. API menggunakan JWT untuk autentikasi.

## Base URL

```
http://localhost:8000/api/v1
```

## Authentication

API menggunakan JWT Token untuk autentikasi. Include token di header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 📋 Public Endpoints (Tanpa Autentikasi)

### 1. Register User

**POST** `/register`

Request:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "password_confirmation": "password123"
}
```

Response (201):

```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

### 2. Login

**POST** `/login`

Request:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response (200):

```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLC...",
  "token_type": "bearer"
}
```

### 3. Get All Flights (Search)

**GET** `/penerbangan`

Query Parameters:

- `asal` (optional): Kota asal
- `tujuan` (optional): Kota tujuan
- `tanggal` (optional): Format YYYY-MM-DD
- `page` (optional): Halaman (default: 1)

Response (200):

```json
{
  "data": [
    {
      "id": 1,
      "kode_penerbangan": "MAS001",
      "pesawat_id": 1,
      "rute_id": 1,
      "tanggal": "2024-01-20",
      "jam_berangkat": "08:00:00",
      "jam_tiba": "10:00:00",
      "status": "scheduled",
      "kursi_tersedia": 50,
      "pesawat": {
        "id": 1,
        "nama_pesawat": "Boeing 737",
        "kapasitas": 180
      },
      "rute": {
        "id": 1,
        "asal": "Jakarta",
        "tujuan": "Surabaya",
        "jarak": 660
      }
    }
  ],
  "links": { ... },
  "meta": { ... }
}
```

### 4. Get Flight Detail

**GET** `/penerbangan/{id}`

Response (200):

```json
{
  "data": {
    "id": 1,
    "kode_penerbangan": "MAS001",
    "tanggal": "2024-01-20",
    "jam_berangkat": "08:00:00",
    "jam_tiba": "10:00:00",
    "status": "scheduled",
    "kursi_tersedia": 50,
    "pesawat": { ... },
    "rute": { ... },
    "tiket": [
      {
        "id": 1,
        "kode_tiket": "TKT-ABCD1234",
        "status": "booked",
        "harga": 500000
      }
    ]
  }
}
```

### 5. Get All Routes

**GET** `/rute`

Response (200):

```json
{
  "data": [
    {
      "id": 1,
      "kode_rute": "CGK-SUB",
      "asal": "Jakarta",
      "tujuan": "Surabaya",
      "jarak": 660
    }
  ]
}
```

---

## 🔐 Protected Endpoints (Membutuhkan Autentikasi)

### 1. Get Current User Profile

**GET** `/me`

Headers:

```
Authorization: Bearer {token}
```

Response (200):

```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "role": "customer"
}
```

### 2. Logout

**POST** `/logout`

Headers:

```
Authorization: Bearer {token}
```

Response (200):

```json
{
  "message": "Successfully logged out"
}
```

### 3. Refresh Token

**POST** `/refresh`

Headers:

```
Authorization: Bearer {token}
```

Response (200):

```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLC...",
  "token_type": "bearer"
}
```

---

## 🎫 CUSTOMER Endpoints

### 1. Book Ticket

**POST** `/tiket`

Headers:

```
Authorization: Bearer {token}
```

Request:

```json
{
  "penerbangan_id": 1,
  "nomor_kursi": "12A"
}
```

Response (201):

```json
{
  "message": "Ticket booked successfully",
  "data": {
    "id": 1,
    "user_id": 1,
    "penerbangan_id": 1,
    "kode_tiket": "TKT-ABC1234",
    "nomor_kursi": "12A",
    "harga": 500000,
    "status": "booked",
    "qr_code": null
  }
}
```

### 2. Get My Tickets

**GET** `/my-tickets`

Headers:

```
Authorization: Bearer {token}
```

Response (200):

```json
{
  "data": [
    {
      "id": 1,
      "kode_tiket": "TKT-ABC1234",
      "harga": 500000,
      "status": "booked",
      "nomor_kursi": "12A",
      "penerbangan": {
        "id": 1,
        "kode_penerbangan": "MAS001",
        "tanggal": "2024-01-20",
        "jam_berangkat": "08:00:00",
        "jam_tiba": "10:00:00",
        "rute": {
          "asal": "Jakarta",
          "tujuan": "Surabaya"
        }
      }
    }
  ]
}
```

### 3. Cancel Ticket

**DELETE** `/tiket/{id}`

Headers:

```
Authorization: Bearer {token}
```

Response (200):

```json
{
  "message": "Ticket cancelled successfully"
}
```

---

## 👥 ADMIN Endpoints

### User Management

#### Get All Users

**GET** `/users`

Headers:

```
Authorization: Bearer {token}
```

Roles: `admin`

Response (200):

```json
{
  "data": [
    {
      "id": 1,
      "name": "Admin User",
      "email": "admin@example.com",
      "role": "admin"
    }
  ]
}
```

#### Get User Detail

**GET** `/users/{id}`

Response (200):

```json
{
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "customer"
  }
}
```

#### Update User

**PUT** `/users/{id}`

Request:

```json
{
  "name": "John Updated",
  "email": "john.updated@example.com",
  "role": "petugas"
}
```

Response (200):

```json
{
  "message": "User updated successfully",
  "data": { ... }
}
```

#### Delete User

**DELETE** `/users/{id}`

Response (200):

```json
{
  "message": "User deleted successfully"
}
```

### Airline Management

#### Get All Airlines

**GET** `/airlines`

Response (200):

```json
{
  "data": [
    {
      "id": 1,
      "kode_maskapai": "MAS",
      "nama_maskapai": "Maskapai Indonesia",
      "negara": "Indonesia",
      "pesawat": [ ... ]
    }
  ]
}
```

#### Create Airline

**POST** `/airlines`

Request:

```json
{
  "kode_maskapai": "MAS",
  "nama_maskapai": "Maskapai Indonesia",
  "negara": "Indonesia"
}
```

Response (201):

```json
{
  "message": "Airline created successfully",
  "data": { ... }
}
```

#### Update Airline

**PUT** `/airlines/{id}`

Response (200):

```json
{
  "message": "Airline updated successfully",
  "data": { ... }
}
```

#### Delete Airline

**DELETE** `/airlines/{id}`

Response (200):

```json
{
  "message": "Airline deleted successfully"
}
```

### Aircraft Management

#### Get All Aircraft

**GET** `/pesawat`

Response (200):

```json
{
  "data": [
    {
      "id": 1,
      "airline_id": 1,
      "kode_pesawat": "PK-001",
      "nama_pesawat": "Boeing 737",
      "kapasitas": 180,
      "tipe_pesawat": "Narrow-body"
    }
  ]
}
```

#### Create Aircraft

**POST** `/pesawat`

Request:

```json
{
  "airline_id": 1,
  "kode_pesawat": "PK-001",
  "nama_pesawat": "Boeing 737",
  "kapasitas": 180,
  "tipe_pesawat": "Narrow-body"
}
```

Response (201):

```json
{
  "message": "Aircraft created successfully",
  "data": { ... }
}
```

#### Update Aircraft

**PUT** `/pesawat/{id}`

Response (200):

```json
{
  "message": "Aircraft updated successfully",
  "data": { ... }
}
```

#### Delete Aircraft

**DELETE** `/pesawat/{id}`

Response (200):

```json
{
  "message": "Aircraft deleted successfully"
}
```

### Route Management

#### Get All Routes

**GET** `/rute`

Response (200):

```json
{
  "data": [
    {
      "id": 1,
      "kode_rute": "CGK-SUB",
      "asal": "Jakarta",
      "tujuan": "Surabaya",
      "jarak": 660
    }
  ]
}
```

#### Create Route

**POST** `/rute`

Request:

```json
{
  "kode_rute": "CGK-SUB",
  "asal": "Jakarta",
  "tujuan": "Surabaya",
  "jarak": 660
}
```

Response (201):

```json
{
  "message": "Route created successfully",
  "data": { ... }
}
```

#### Update Route

**PUT** `/rute/{id}`

Response (200):

```json
{
  "message": "Route updated successfully",
  "data": { ... }
}
```

#### Delete Route

**DELETE** `/rute/{id}`

Response (200):

```json
{
  "message": "Route deleted successfully"
}
```

### Flight Management

#### Get All Flights

**GET** `/penerbangan`

Response: (sama seperti public endpoint)

#### Create Flight

**POST** `/penerbangan`

Request:

```json
{
  "kode_penerbangan": "MAS001",
  "pesawat_id": 1,
  "rute_id": 1,
  "tanggal": "2024-01-20",
  "jam_berangkat": "08:00",
  "jam_tiba": "10:00",
  "status": "scheduled",
  "kursi_tersedia": 180
}
```

Response (201):

```json
{
  "message": "Flight created successfully",
  "data": { ... }
}
```

#### Update Flight

**PUT** `/penerbangan/{id}`

Request:

```json
{
  "status": "delay",
  "kursi_tersedia": 50
}
```

Response (200):

```json
{
  "message": "Flight updated successfully",
  "data": { ... }
}
```

#### Delete Flight

**DELETE** `/penerbangan/{id}`

Response (200):

```json
{
  "message": "Flight deleted successfully"
}
```

### Ticket Management

#### Get All Tickets

**GET** `/tiket`

Response (200):

```json
{
  "data": [
    {
      "id": 1,
      "user_id": 1,
      "penerbangan_id": 1,
      "kode_tiket": "TKT-ABC1234",
      "harga": 500000,
      "status": "booked"
    }
  ]
}
```

#### Get Ticket Detail

**GET** `/tiket/{id}`

Response (200):

```json
{
  "data": { ... }
}
```

#### Update Ticket Status

**PUT** `/tiket/{id}`

Request:

```json
{
  "status": "confirmed"
}
```

Response (200):

```json
{
  "message": "Ticket updated successfully",
  "data": { ... }
}
```

---

## 🚨 PETUGAS Endpoints

### Update Flight Status

**PUT** `/penerbangan/{id}`

Request:

```json
{
  "status": "on_time"
}
```

Allowed Status:

- `scheduled`: Terjadwal
- `on_time`: Tepat waktu
- `delay`: Tunda
- `cancelled`: Dibatalkan
- `completed`: Selesai

Response (200):

```json
{
  "message": "Flight updated successfully",
  "data": { ... }
}
```

---

## Error Responses

### 401 Unauthorized

```json
{
  "message": "Unauthorized"
}
```

### 403 Forbidden

```json
{
  "message": "Forbidden"
}
```

### 404 Not Found

```json
{
  "message": "Resource not found"
}
```

### 422 Unprocessable Entity (Validation Error)

```json
{
  "message": "The given data was invalid.",
  "errors": {
    "email": ["The email field is required."]
  }
}
```

### 500 Internal Server Error

```json
{
  "message": "Internal server error"
}
```

---

## Role-Based Access Control

| Endpoint            | Admin | Petugas | Customer |
| ------------------- | ----- | ------- | -------- |
| POST /register      | ✅    | ✅      | ✅       |
| POST /login         | ✅    | ✅      | ✅       |
| GET /penerbangan    | ✅    | ✅      | ✅       |
| POST /penerbangan   | ✅    | ❌      | ❌       |
| PUT /penerbangan    | ✅    | ✅      | ❌       |
| DELETE /penerbangan | ✅    | ❌      | ❌       |
| GET /tiket          | ✅    | ✅      | ❌       |
| POST /tiket         | ✅    | ✅      | ✅       |
| GET /my-tickets     | ✅    | ✅      | ✅       |
| DELETE /tiket       | ✅    | ✅      | ✅       |
| POST /airlines      | ✅    | ❌      | ❌       |
| PUT /airlines       | ✅    | ❌      | ❌       |
| DELETE /airlines    | ✅    | ❌      | ❌       |
| POST /pesawat       | ✅    | ❌      | ❌       |
| PUT /pesawat        | ✅    | ❌      | ❌       |
| DELETE /pesawat     | ✅    | ❌      | ❌       |
| POST /users         | ✅    | ❌      | ❌       |
| PUT /users          | ✅    | ❌      | ❌       |
| DELETE /users       | ✅    | ❌      | ❌       |

---

## Sample Usage

### Register & Login Flow

```bash
# 1. Register
curl -X POST http://localhost:8000/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "password_confirmation": "password123"
  }'

# 2. Login
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# 3. Use token in subsequent requests
curl -X GET http://localhost:8000/api/v1/me \
  -H "Authorization: Bearer {your_token}"
```

### Search Flights

```bash
curl -X GET "http://localhost:8000/api/v1/penerbangan?asal=Jakarta&tujuan=Surabaya&tanggal=2024-01-20"
```

### Book Ticket

```bash
curl -X POST http://localhost:8000/api/v1/tiket \
  -H "Authorization: Bearer {your_token}" \
  -H "Content-Type: application/json" \
  -d '{
    "penerbangan_id": 1,
    "nomor_kursi": "12A"
  }'
```

---

## Pagination

Semua list endpoints mendukung pagination:

Query Parameters:

- `page`: Halaman (default: 1)
- `limit`: Jumlah item per halaman (default: 15)

Response:

```json
{
  "data": [ ... ],
  "links": {
    "first": "...",
    "last": "...",
    "prev": null,
    "next": "..."
  },
  "meta": {
    "current_page": 1,
    "from": 1,
    "last_page": 5,
    "path": "...",
    "per_page": 15,
    "to": 15,
    "total": 75
  }
}
```

---

## Contact & Support

Untuk pertanyaan atau masalah, hubungi tim development.
