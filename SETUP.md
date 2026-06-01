# 🚀 Setup Guide - Maskapai Airlines System

Panduan lengkap untuk setup dan menjalankan aplikasi Maskapai Airlines System.

## 📋 Prerequisites

Pastikan sudah terinstall:

- Docker Desktop (version 20.0+)
- Docker Compose (version 2.0+)
- Git

### Verifikasi Installation

```bash
docker --version
docker-compose --version
```

## 🔧 Setup Steps

### 1. Clone Repository

```bash
git clone <your-repository-url>
cd maskapai
```

### 2. Verify Project Structure

Pastikan struktur folder lengkap:

```
maskapai/
├── api/
│   ├── app/
│   ├── database/
│   ├── routes/
│   ├── .env
│   ├── Dockerfile
│   └── composer.json
├── ui/
│   ├── src/
│   ├── .env.local
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── nginx.conf
└── README.md
```

### 3. Configure Environment Variables

#### Laravel API (.env)

File `api/.env` sudah pre-configured untuk Docker:

```env
DB_CONNECTION=mysql
DB_HOST=mysql              # Nama service di docker-compose
DB_PORT=3306
DB_DATABASE=db_maskapai
DB_USERNAME=maskapai
DB_PASSWORD=maskapai123

JWT_SECRET=your_jwt_secret_key_here
NEXT_PUBLIC_API_URL=http://localhost:8000
```

#### Next.js Frontend (.env.local)

File `ui/.env.local` sudah dikonfigurasi:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### 4. Start Docker Services

#### Build dan Run Containers

```bash
# Build images and start all services
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

#### Logs

```bash
# View all logs
docker-compose logs

# View specific service logs
docker-compose logs laravel-app
docker-compose logs nextjs-app
docker-compose logs mysql
```

### 5. Verify Services

Tunggu sampai semua services berjalan. Biasanya memakan waktu 2-3 menit.

#### Check Laravel

```bash
# Test API
curl http://localhost:8000/api/v1/penerbangan
```

Respon yang diharapkan:

```json
{
  "data": []
}
```

#### Check Next.js

```bash
# Test Frontend
curl http://localhost:3000
```

#### Check MySQL

```bash
docker-compose exec mysql mysql -u maskapai -p -e "SELECT DATABASE();" db_maskapai
# Password: maskapai123
```

### 6. Initialize Database

Migrations berjalan otomatis pada startup pertama. Jika ada masalah:

```bash
# Manual migrations
docker-compose exec laravel-app php artisan migrate

# Fresh migrations (CAUTION: akan drop all tables)
docker-compose exec laravel-app php artisan migrate:fresh
```

### 7. Create First Admin User

Gunakan Laravel Tinker:

```bash
# Access Tinker
docker-compose exec laravel-app php artisan tinker

# Dalam tinker shell:
use App\Models\User;
use Illuminate\Support\Facades\Hash;

User::create([
    'name' => 'Admin User',
    'email' => 'admin@example.com',
    'password' => Hash::make('password123'),
    'role' => 'admin'
]);

exit
```

### 8. Test Login

Buka http://localhost:3000

1. **Login dengan Admin Account**

   - Email: `admin@example.com`
   - Password: `password123`

2. **Register Customer Account**
   - Gunakan form register di frontend
   - Email dan password custom Anda

## 📖 Next Steps

### Add Sample Data

```bash
# Access Tinker
docker-compose exec laravel-app php artisan tinker

# Create Airline
$airline = App\Models\Airline::create([
    'kode_maskapai' => 'MAS',
    'nama_maskapai' => 'Maskapai Indonesia',
    'negara' => 'Indonesia'
]);

# Create Aircraft
$aircraft = App\Models\Pesawat::create([
    'airline_id' => $airline->id,
    'kode_pesawat' => 'PK-001',
    'nama_pesawat' => 'Boeing 737',
    'kapasitas' => 180,
    'tipe_pesawat' => 'Narrow-body'
]);

# Create Route
$route = App\Models\Rute::create([
    'kode_rute' => 'CGK-SUB',
    'asal' => 'Jakarta',
    'tujuan' => 'Surabaya',
    'jarak' => 660
]);

# Create Flight
$flight = App\Models\Penerbangan::create([
    'kode_penerbangan' => 'MAS001',
    'pesawat_id' => $aircraft->id,
    'rute_id' => $route->id,
    'tanggal' => '2024-01-20',
    'jam_berangkat' => '08:00:00',
    'jam_tiba' => '10:00:00',
    'status' => 'scheduled',
    'kursi_tersedia' => 180
]);

exit
```

### Access Admin Panel

1. Login dengan admin account
2. Klik "Admin Panel" di navbar
3. Manage semua data (Users, Airlines, Aircraft, Routes, Flights)

### Test Customer Flow

1. **Register** new customer account
2. Go to **Flights** page
3. **Search** available flights
4. **Book** ticket
5. View **My Bookings**
6. Download **E-Ticket**

### Test Petugas Dashboard

1. Create Petugas user (via Admin panel)
2. Login dengan Petugas account
3. Go to **Dashboard**
4. Update flight status

## 🛑 Stop Services

```bash
# Stop all services (keep volumes)
docker-compose stop

# Stop and remove containers
docker-compose down

# Remove everything including volumes
docker-compose down -v
```

## 🔍 Troubleshooting

### Port Already in Use

Jika port sudah digunakan:

```bash
# Linux/Mac
lsof -i :8000
lsof -i :3000
lsof -i :3307

# Windows
netstat -ano | findstr :8000
netstat -ano | findstr :3000
netstat -ano | findstr :3307

# Kill process
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

### MySQL Connection Failed

```bash
# Check MySQL logs
docker-compose logs mysql

# Restart MySQL
docker-compose restart mysql

# Wait for healthy status
docker-compose exec mysql mysqladmin ping -h localhost
```

### Laravel Migrations Failed

```bash
# Check migration status
docker-compose exec laravel-app php artisan migrate:status

# Re-run migrations
docker-compose exec laravel-app php artisan migrate --force

# Reset everything (CAUTION!)
docker-compose exec laravel-app php artisan migrate:fresh --force
```

### Frontend Can't Connect to API

```bash
# Verify NEXT_PUBLIC_API_URL in ui/.env.local
cat ui/.env.local

# Test API from frontend container
docker-compose exec nextjs-app curl http://laravel-app:8000/api/v1/penerbangan

# Check if API is responding
curl http://localhost:8000/api/v1/penerbangan
```

### JWT Secret Not Set

```bash
# Generate JWT secret
docker-compose exec laravel-app php artisan jwt:secret --force

# Verify in .env
docker-compose exec laravel-app cat .env | grep JWT_SECRET
```

## 📊 Database Access

### Via MySQL Command Line

```bash
docker-compose exec mysql mysql -u maskapai -p db_maskapai
# Password: maskapai123
```

### Via MySQL Workbench (GUI)

Connection Settings:

- Host: `localhost`
- Port: `3307`
- Username: `maskapai`
- Password: `maskapai123`
- Database: `db_maskapai`

## 🧹 Cleanup

### Remove unused Docker resources

```bash
# Remove unused images
docker image prune

# Remove unused volumes
docker volume prune

# Remove everything (all containers, images, networks)
docker system prune
```

## 📝 Common Commands Reference

```bash
# Container Management
docker-compose up -d                    # Start in background
docker-compose down                     # Stop services
docker-compose restart <service>        # Restart service
docker-compose logs -f <service>        # View logs (follow)

# Laravel Commands
docker-compose exec laravel-app php artisan migrate
docker-compose exec laravel-app php artisan tinker
docker-compose exec laravel-app php artisan route:list
docker-compose exec laravel-app composer install

# Next.js Commands
docker-compose exec nextjs-app npm install
docker-compose exec nextjs-app npm run build
docker-compose exec nextjs-app npm run dev

# Database
docker-compose exec mysql mysql -u maskapai -p db_maskapai
docker-compose exec mysql mysqldump -u maskapai -p db_maskapai > backup.sql

# Debugging
docker-compose exec laravel-app php artisan config:show
docker-compose exec laravel-app php artisan env
```

## ✅ Verification Checklist

Pastikan semua item tercentang:

- [ ] Docker Desktop running
- [ ] All 3 services healthy (`docker-compose ps`)
- [ ] MySQL accessible
- [ ] Laravel API responds
- [ ] Next.js UI loads
- [ ] Can register user
- [ ] Can login
- [ ] Can view flights
- [ ] Can book ticket
- [ ] Admin panel works

## 🎉 Success!

Jika semua berjalan lancar, Anda siap menggunakan Maskapai Airlines System!

### Links:

- **Frontend**: http://localhost:3000
- **API**: http://localhost:8000/api/v1
- **Database**: localhost:3307

### Default Test Credentials:

- **Email**: admin@example.com (setelah create)
- **Password**: password123

---

**Need Help?** Check API_DOCUMENTATION.md or README.md
