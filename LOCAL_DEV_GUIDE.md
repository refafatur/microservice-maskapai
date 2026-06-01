# 🚀 Setup Lokal - Ringkasan Lengkap

## Status Konfigurasi ✅

Semua file sudah dikonfigurasi untuk **development lokal tanpa Docker**:

- ✅ `api/.env` - MySQL lokal setup
- ✅ `ui/.env.local` - API URL terhubung ke localhost:8000
- ✅ Routes API - Ready di `api/routes/api.php`
- ✅ Controllers - Semua sudah ada di `api/app/Http/Controllers/Api/V1/`
- ✅ Database Migrations - Ready di `api/database/migrations/`

---

## 🎯 Yang Perlu Anda Lakukan

### Step 1: Setup MySQL Database (Jalankan 1x)

Buka **MySQL Command Prompt** atau **MySQL Workbench** dan jalankan:

```sql
CREATE DATABASE maskapai;
CREATE USER 'maskapai'@'localhost' IDENTIFIED BY 'maskapai123';
GRANT ALL PRIVILEGES ON maskapai.* TO 'maskapai'@'localhost';
FLUSH PRIVILEGES;
```

### Step 2: Install Dependencies & Setup API

Buka **PowerShell/CMD** di folder `C:\Users\refafatur\Laravel\maskapai\api\`:

```bash
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
npm install
npm run build
```

### Step 3: Install Dependencies UI

Buka **PowerShell/CMD** di folder `C:\Users\refafatur\Laravel\maskapai\ui\`:

```bash
npm install
```

---

## 🏃 Menjalankan Aplikasi

Buka **3 Terminal Terpisah**:

### Terminal 1: Laravel API

```bash
cd C:\Users\refafatur\Laravel\maskapai\api
php artisan serve
```

✅ Akan berjalan di: `http://localhost:8000`

### Terminal 2: Next.js Frontend

```bash
cd C:\Users\refafatur\Laravel\maskapai\ui
npm run dev
```

✅ Akan berjalan di: `http://localhost:3000`

### Terminal 3: Assets Watcher (Optional)

```bash
cd C:\Users\refafatur\Laravel\maskapai\api
npm run dev
```

---

## 🧪 Testing API

### Option A: Gunakan Browser

- Buka `http://localhost:3000` untuk UI
- Coba register dan login

### Option B: Gunakan cURL

```bash
# Get all penerbangan (public)
curl http://localhost:8000/api/v1/penerbangan

# Register
curl -X POST http://localhost:8000/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"password123","password_confirmation":"password123"}'

# Login
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"password123"}'

# Me (dengan token dari login)
curl http://localhost:8000/api/v1/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Option C: Gunakan Postman/Insomnia

- Import file: `API_COLLECTION.postman_collection.json`
- Ganti `{{access_token}}` dengan token dari login

---

## 📊 Database Access

### Via MySQL Workbench

- Host: `localhost`
- User: `maskapai`
- Password: `maskapai123`
- Database: `maskapai`

### Via Artisan Tinker

```bash
cd api
php artisan tinker
# Contoh:
# >>> User::all()
# >>> DB::table('penerbangan')->get()
```

---

## 🔧 Port Configuration

Jika port sudah terpakai, gunakan:

```bash
# Laravel di port berbeda
php artisan serve --port=8001

# Next.js di port berbeda
npm run dev -- -p 3001
```

Lalu update `ui/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8001/api/v1
```

---

## ❌ Troubleshooting

| Error                                  | Solusi                                                 |
| -------------------------------------- | ------------------------------------------------------ |
| `Connection refused to 127.0.0.1:3306` | MySQL tidak running. Start: `net start MySQL`          |
| `SQLSTATE[HY000] [1045]`               | Username/password `.env` tidak sesuai database         |
| `php: command not found`               | PHP tidak di PATH. Restart terminal atau reinstall     |
| `npm: command not found`               | Node.js tidak di PATH. Restart terminal atau reinstall |
| `Port 8000 already in use`             | Gunakan `php artisan serve --port=8001`                |
| `NEXT_PUBLIC_API_URL not working`      | Restart `npm run dev` setelah ubah `.env.local`        |

---

## ✨ Dokumentasi Lengkap

📄 **LOCAL_SETUP.md** - Setup detail lengkap
📄 **QUICK_START.md** - Quick start checklist
📄 **API_COLLECTION.postman_collection.json** - Postman collection

---

## 🎯 Sekarang Test!

Setelah semuanya running, silakan:

1. ✅ Buka `http://localhost:3000` di browser
2. ✅ Coba register/login
3. ✅ Coba akses beberapa endpoint API
4. ✅ Cek database di MySQL Workbench

Jika semua sudah berjalan dengan baik, **kabari saya!** Maka saya akan memandu Anda setup **Nginx** untuk production-like environment. 🚀

---

## 📝 Notes untuk Nginx Setup Nanti

Ketika sudah siap Nginx, kita akan:

1. Configure Nginx sebagai **reverse proxy** untuk Laravel API di path `/api/v1`
2. Configure Nginx untuk serve **Next.js** di root path `/`
3. Setup **SSL certificates** (opsional)
4. Configure **upstream** untuk PHP-FPM production
5. Setup **Gzip compression** dan caching

Tapi fokus di lokal dulu! 💪
