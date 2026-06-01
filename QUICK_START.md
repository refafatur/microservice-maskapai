# ⚙️ Quick Start Checklist - Local Development

Ikuti langkah-langkah ini untuk menjalankan aplikasi secara local:

## 1️⃣ Persiapan Awal (Jalankan sekali saja)

- [ ] Buka MySQL Command Prompt atau Workbench
- [ ] Jalankan perintah membuat database:

```sql
CREATE DATABASE maskapai;
CREATE USER 'maskapai'@'localhost' IDENTIFIED BY 'maskapai123';
GRANT ALL PRIVILEGES ON maskapai.* TO 'maskapai'@'localhost';
FLUSH PRIVILEGES;
```

- [ ] Buka CMD/PowerShell di folder `api/`
- [ ] Jalankan:

```bash
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
npm install
npm run build
```

- [ ] Buka CMD/PowerShell di folder `ui/`
- [ ] Jalankan:

```bash
npm install
```

---

## 2️⃣ Menjalankan Aplikasi (Setiap kali develop)

Buka **3 Terminal Terpisah:**

### Terminal 1 - Laravel API Server

```bash
cd api
php artisan serve
# Akses: http://localhost:8000
```

### Terminal 2 - Next.js Frontend Server

```bash
cd ui
npm run dev
# Akses: http://localhost:3000
```

### Terminal 3 - Laravel Assets Watcher (Optional)

```bash
cd api
npm run dev
```

---

## 3️⃣ Test Endpoints

Setelah semua terminal running:

### 1. Test Public Endpoint (tidak perlu login)

```bash
curl http://localhost:8000/api/v1/penerbangan
```

### 2. Test Registration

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

### 3. Test Login dan Get Token

```bash
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
# Catat "access_token" dari response
```

### 4. Test Protected Endpoint (gunakan token dari step 3)

```bash
curl http://localhost:8000/api/v1/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 5. Buka di Browser

- Frontend: http://localhost:3000
- API: http://localhost:8000

---

## 🧹 Database Management

### Reset Database

```bash
cd api
php artisan migrate:refresh
php artisan db:seed
```

### Akses Database via Artisan Tinker

```bash
cd api
php artisan tinker
# Contoh: User::all()
# Contoh: DB::table('users')->get()
```

---

## 🐛 Troubleshooting

| Problem                                | Solution                                                          |
| -------------------------------------- | ----------------------------------------------------------------- |
| "Connection refused to 127.0.0.1:3306" | MySQL service tidak running. Buka Services atau `net start MySQL` |
| "php: command not found"               | PHP belum di PATH. Restart terminal atau install ulang PHP        |
| "npm: command not found"               | Node.js belum di PATH. Install Node.js dari https://nodejs.org    |
| "Port 8000 already in use"             | `php artisan serve --port=8001`                                   |
| "Port 3000 already in use"             | `npm run dev -- -p 3001`                                          |
| Database error saat migrate            | Cek `.env` - pastikan username/password benar                     |

---

## 📋 File Penting yang Sudah Dikonfigurasi

✅ `api/.env` - Database config untuk MySQL lokal
✅ `ui/.env.local` - API URL untuk Next.js
✅ `api/routes/api.php` - API endpoints
✅ `api/database/migrations/` - Database schema

---

## 🎯 Catatan Penting

1. **Jangan ubah .env** untuk development lokal kecuali ada specific reason
2. **Pastikan MySQL running** sebelum jalankan Laravel
3. **Node modules besar** - jangan di-commit ke git, sudah di `.gitignore`
4. **JWT_SECRET** sudah set di `.env`, cukup untuk development

---

## ✨ Selesai Setup Lokal!

Sekarang saya siap memandu Anda untuk konfigurasi **Nginx** setelah Anda confirm lokal development sudah berjalan dengan baik.

Silakan test semua 3 terminal dan let me know hasilnya! 🚀
