# 🛫 Maskapai Airlines System

Sistem manajemen maskapai penerbangan modern yang scalable dan berbasis microservice ringan. Aplikasi ini dirancang untuk mengelola operasional maskapai penerbangan dengan lengkap, mulai dari manajemen penerbangan, pemesanan tiket, hingga manajemen pengguna.

## 🚀 Quick Start - Local Development

**🎯 For Local Development WITHOUT Docker** → See [START_HERE.md](START_HERE.md)

Quick setup:

```bash
# Terminal 1: Laravel API
cd api && php artisan serve

# Terminal 2: Next.js Frontend
cd ui && npm run dev
```

📚 **Documentation Files:**

- [START_HERE.md](START_HERE.md) - Begin here!
- [CHECKLIST.md](CHECKLIST.md) - Step-by-step visual checklist
- [LOCAL_DEV_GUIDE.md](LOCAL_DEV_GUIDE.md) - Complete setup guide
- [CONFIGURATION_STATUS.md](CONFIGURATION_STATUS.md) - Configuration verification
- [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) - Database reference
- [API_COLLECTION.postman_collection.json](API_COLLECTION.postman_collection.json) - Import to Postman

## ✨ Fitur Utama

### 👨‍💼 Admin

- ✅ Login & Autentikasi JWT
- ✅ Kelola User (Admin, Petugas, Customer)
- ✅ Kelola Data Maskapai
- ✅ Kelola Data Pesawat
- ✅ Kelola Rute Penerbangan
- ✅ Kelola Jadwal Penerbangan
- ✅ Monitoring Transaksi & Laporan
- ✅ Dashboard Statistik

### 🚨 Petugas

- ✅ Login & Autentikasi JWT
- ✅ Kelola Jadwal Penerbangan
- ✅ Update Status Penerbangan (On Time, Delay, Cancel)
- ✅ Verifikasi Tiket Customer
- ✅ Input Data Boarding

### 👤 Customer

- ✅ Register & Login
- ✅ Melihat Jadwal Penerbangan
- ✅ Pencarian Tiket (Asal, Tujuan, Tanggal)
- ✅ Booking Tiket
- ✅ Melihat Riwayat Pemesanan
- ✅ Download E-Ticket (QR Code)

## 🏗️ Arsitektur Teknologi

### Backend (API)

- **Framework**: Laravel 12
- **Authentication**: JWT (PHPOpenSourceSaver/jwt-auth)
- **Database**: MySQL 8.0
- **Web Server**: Nginx (via Docker)
- **ORM**: Eloquent
- **API Structure**: RESTful /api/v1

### Frontend (UI)

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **HTTP Client**: Axios
- **Auth**: Token-based (JWT)
- **Utilities**: React Icons, QR Code

### Infrastructure

- **Containerization**: Docker & Docker Compose
- **Database Container**: MySQL 8.0
- **Reverse Proxy**: Nginx

## 🔌 Port & Konfigurasi

| Service     | URL                   | Port |
| ----------- | --------------------- | ---- |
| Laravel API | http://localhost:8000 | 8000 |
| Next.js UI  | http://localhost:3000 | 3000 |
| MySQL       | localhost:3307        | 3307 |
| Nginx       | http://localhost:80   | 80   |

## 📊 Database Configuration

### MySQL Details

```
Host: mysql (dalam docker) atau localhost:3307
Database: db_maskapai
Username: maskapai
Password: maskapai123
Root Password: root
```

### Tabel Utama

- `users` - Data pengguna
- `airlines` - Data maskapai
- `pesawat` - Data pesawat
- `rute` - Data rute penerbangan
- `penerbangan` - Data jadwal penerbangan
- `tiket` - Data tiket pemesanan

## 🚀 Quick Start

### Prerequisites

- Docker & Docker Compose
- Git

### Installation

1. **Clone Repository**

```bash
git clone <your-repo-url>
cd maskapai
```

2. **Setup Environment Variables**

```bash
# API environment (sudah ada di api/.env)
cd api
# Pastikan konfigurasi database sudah benar untuk Docker

# UI environment (sudah ada di ui/.env.local)
cd ../ui
# NEXT_PUBLIC_API_URL sudah diset
```

3. **Run Docker Compose**

```bash
cd ..
docker-compose up --build
```

4. **Initial Database Setup**
   Aplikasi akan otomatis menjalankan:

- `composer install`
- `php artisan migrate`
- `php artisan jwt:secret`

5. **Access Application**

- Frontend: http://localhost:3000
- API: http://localhost:8000/api/v1
- Swagger/Docs: Check API_DOCUMENTATION.md

## 📖 API Documentation

Dokumentasi lengkap API tersedia di [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

### Quick API Examples

**Register User**

```bash
curl -X POST http://localhost:8000/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "password_confirmation": "password123"
  }'
```

**Login**

```bash
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

**Search Flights**

```bash
curl -X GET "http://localhost:8000/api/v1/penerbangan?asal=Jakarta&tujuan=Surabaya"
```

**Book Ticket**

```bash
curl -X POST http://localhost:8000/api/v1/tiket \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "penerbangan_id": 1,
    "nomor_kursi": "12A"
  }'
```

## 📁 Project Structure

```
maskapai/
├── api/                          # Backend Laravel
│   ├── app/
│   │   ├── Models/              # Eloquent Models
│   │   ├── Http/
│   │   │   ├── Controllers/     # API Controllers
│   │   │   └── Middleware/      # Custom Middleware
│   │   ├── Policies/            # Authorization Policies
│   │   └── Providers/
│   ├── database/
│   │   ├── migrations/          # Database Migrations
│   │   ├── seeders/             # Data Seeders
│   │   └── factories/           # Factory untuk Testing
│   ├── routes/
│   │   ├── api.php              # API Routes
│   │   └── web.php              # Web Routes
│   ├── .env                     # Environment Variables
│   ├── Dockerfile               # Docker Configuration
│   └── composer.json            # PHP Dependencies
│
├── ui/                           # Frontend Next.js
│   ├── src/
│   │   ├── app/                 # Next.js App Router
│   │   │   ├── page.tsx         # Home Page
│   │   │   ├── login/           # Login Page
│   │   │   ├── register/        # Register Page
│   │   │   ├── flights/         # Flight Search
│   │   │   ├── bookings/        # My Bookings
│   │   │   ├── admin/           # Admin Dashboard
│   │   │   ├── petugas/         # Petugas Dashboard
│   │   │   └── layout.tsx       # Root Layout
│   │   ├── components/          # React Components
│   │   ├── lib/                 # Utilities
│   │   │   └── api.ts           # Axios Instance
│   │   └── store/               # Zustand Stores
│   │       └── authStore.ts     # Auth Store
│   ├── .env.local               # Environment Variables
│   ├── Dockerfile               # Docker Configuration
│   ├── package.json             # NPM Dependencies
│   └── tailwind.config.ts       # Tailwind Config
│
├── docker-compose.yml           # Docker Compose Config
├── nginx.conf                   # Nginx Configuration
├── API_DOCUMENTATION.md         # API Docs
└── README.md                    # This file
```

## 🔐 Role-Based Access Control

| Feature              | Admin | Petugas | Customer |
| -------------------- | ----- | ------- | -------- |
| Kelola Users         | ✅    | ❌      | ❌       |
| Kelola Maskapai      | ✅    | ❌      | ❌       |
| Kelola Pesawat       | ✅    | ❌      | ❌       |
| Kelola Rute          | ✅    | ❌      | ❌       |
| Kelola Penerbangan   | ✅    | ✅      | ❌       |
| Lihat Penerbangan    | ✅    | ✅      | ✅       |
| Book Tiket           | ✅    | ✅      | ✅       |
| Lihat My Tickets     | ✅    | ✅      | ✅       |
| Update Flight Status | ✅    | ✅      | ❌       |
| View Dashboard       | ✅    | ✅      | ❌       |

## 🔑 Default Test Credentials

Aplikasi tidak menyediakan seeder default. Anda perlu:

1. **Register** user baru melalui frontend atau API
2. **Gunakan email dan password** untuk login
3. Admin dan Petugas harus di-create oleh Admin user

Untuk development/testing, bisa:

```bash
docker-compose exec laravel-app php artisan tinker
# Di dalam tinker:
User::create(['name' => 'Admin', 'email' => 'admin@test.com', 'password' => Hash::make('password'), 'role' => 'admin']);
```

## 🛠️ Development

### Backend Development

```bash
# Install dependencies
docker-compose exec laravel-app composer install

# Run migrations
docker-compose exec laravel-app php artisan migrate

# Create fresh database
docker-compose exec laravel-app php artisan migrate:fresh --seed

# Access Laravel Tinker
docker-compose exec laravel-app php artisan tinker
```

### Frontend Development

```bash
# Install dependencies
docker-compose exec nextjs-app npm install

# Build frontend
docker-compose exec nextjs-app npm run build

# Development server (already running)
# Access: http://localhost:3000
```

## 📝 Database Migrations

Tersedia migrations untuk:

- `0001_01_01_000000_create_users_table.php` - Users dengan role
- `0001_01_01_000001_create_cache_table.php` - Cache
- `0001_01_01_000002_create_jobs_table.php` - Queue Jobs
- `2024_01_04_000003_create_airlines_table.php` - Airlines
- `2024_01_04_000004_create_pesawat_table.php` - Aircraft
- `2024_01_04_000005_create_rute_table.php` - Routes
- `2024_01_04_000006_create_penerbangan_table.php` - Flights
- `2024_01_04_000007_create_tiket_table.php` - Tickets

## 🧪 Testing

```bash
# Run Laravel Tests
docker-compose exec laravel-app php artisan test

# Run specific test
docker-compose exec laravel-app php artisan test tests/Feature/AuthTest.php
```

## 📦 Dependencies

### Backend (Laravel)

- `laravel/framework: ^12.0`
- `laravel/sanctum: ^4.0`
- `tymon/jwt-auth: ^2.1`

### Frontend (Next.js)

- `next: ^16.1.1`
- `react: ^19.2.3`
- `axios: ^1.6.0`
- `zustand: ^4.4.1`
- `js-cookie: ^3.0.5`
- `react-icons: ^5.0.1`
- `qrcode.react: ^1.0.1`

## 🚀 Production Deployment

### Environment Variables (Production)

```bash
# api/.env
APP_ENV=production
APP_DEBUG=false
JWT_EXPIRATION_TIME=7200

# ui/.env.local
NEXT_PUBLIC_API_URL=https://yourdomain.com/api/v1
```

### Docker Production Build

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 🐛 Troubleshooting

### MySQL Connection Error

```bash
# Check if MySQL is healthy
docker-compose exec mysql mysqladmin ping -h localhost

# Rebuild containers
docker-compose down
docker-compose up --build
```

### API Not Responding

```bash
# Check Laravel logs
docker-compose logs laravel-app

# Check if migrations ran
docker-compose exec laravel-app php artisan migrate:status
```

### Frontend Can't Connect to API

```bash
# Check NEXT_PUBLIC_API_URL in ui/.env.local
# Should be: http://localhost:8000/api/v1

# Check if API is running
curl http://localhost:8000/api/v1/penerbangan
```

## 📚 Useful Commands

```bash
# View logs
docker-compose logs -f laravel-app
docker-compose logs -f nextjs-app
docker-compose logs -f mysql

# Restart services
docker-compose restart laravel-app
docker-compose restart nextjs-app

# Run artisan commands
docker-compose exec laravel-app php artisan <command>

# Access MySQL
docker-compose exec mysql mysql -u maskapai -p db_maskapai

# Stop all services
docker-compose down

# Remove all volumes (CAREFUL!)
docker-compose down -v
```

## 🤝 Contributing

1. Create feature branch (`git checkout -b feature/AmazingFeature`)
2. Commit changes (`git commit -m 'Add AmazingFeature'`)
3. Push to branch (`git push origin feature/AmazingFeature`)
4. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Created for Maskapai Airlines System - 2024

## 📞 Support

Untuk bantuan dan pertanyaan:

- 📧 Email: support@maskapai.test
- 📖 Docs: See API_DOCUMENTATION.md
- 🐛 Issues: Report via GitHub Issues

---

**Happy Coding! ✈️**
