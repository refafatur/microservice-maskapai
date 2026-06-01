# Setup Local Development (Tanpa Docker)

## ✅ Prerequisites

Pastikan sudah terinstall di Windows:

1. **PHP 8.2+** - [Download](https://www.php.net/downloads)

   - Dengan extensions: MySQL, OpenSSL, Fileinfo, Tokenizer
   - Pastikan PHP ada di PATH (test: `php --version`)

2. **MySQL 8.0+** - [Download](https://dev.mysql.com/downloads/mysql/)

   - Atau gunakan MariaDB
   - Pastikan MySQL service running
   - Buat database: `maskapai`

3. **Node.js 18+** - [Download](https://nodejs.org/)

   - Dengan npm (sudah included)
   - Cek: `node --version` dan `npm --version`

4. **Composer** - [Download](https://getcomposer.org/)
   - Untuk manage PHP dependencies
   - Cek: `composer --version`

---

## 🔧 Setup Step-by-Step

### Step 1: Setup Database MySQL

Buka MySQL Command atau MySQL Workbench:

```sql
CREATE DATABASE maskapai;
CREATE USER 'maskapai'@'localhost' IDENTIFIED BY 'maskapai123';
GRANT ALL PRIVILEGES ON maskapai.* TO 'maskapai'@'localhost';
FLUSH PRIVILEGES;
```

### Step 2: Setup Laravel API

```bash
cd api

# Install PHP dependencies
composer install

# Generate app key (jika belum ada)
php artisan key:generate

# Update .env dengan database credentials
# Buka api/.env dan pastikan:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_DATABASE=maskapai
# DB_USERNAME=maskapai
# DB_PASSWORD=maskapai123

# Run migrations
php artisan migrate

# Seed database (optional)
php artisan db:seed

# Install node dependencies untuk frontend assets
npm install
npm run build
```

### Step 3: Start Laravel Development Server

Dari folder `api/`:

```bash
php artisan serve
```

Server akan berjalan di `http://localhost:8000`

Untuk development dengan auto-reload assets:

```bash
npm run dev
```

Di terminal lain, jalankan queue (jika diperlukan):

```bash
php artisan queue:listen
```

### Step 4: Setup Next.js UI

```bash
cd ui

# Install dependencies
npm install
```

### Step 5: Start Next.js Development Server

Dari folder `ui/`:

```bash
npm run dev
```

Server akan berjalan di `http://localhost:3000`

---

## ✨ Running Both Services

### Option A: Separate Terminals

**Terminal 1 - Laravel API:**

```bash
cd api
php artisan serve
```

**Terminal 2 - Next.js UI:**

```bash
cd ui
npm run dev
```

**Terminal 3 - (Optional) Laravel Assets Watcher:**

```bash
cd api
npm run dev
```

### Option B: Using npm concurrently (dari root folder)

Dari folder root `maskapai/`:

```bash
npm install -g concurrently
cd api
npm install
concurrently "php artisan serve" "npm run dev"
```

Dan di terminal lain:

```bash
cd ui
npm run dev
```

---

## 🧪 Testing

### API Endpoints

Test API di `http://localhost:8000/api/v1`

### Frontend

Akses UI di `http://localhost:3000`

### Database Connection

```bash
cd api
php artisan tinker
# Di prompt, test: DB::connection()->getPdo()
```

---

## 📝 Troubleshooting

### Laravel won't start

- Pastikan PHP di PATH: `php --version`
- Cek database connection: `php artisan tinker` → `DB::connection()->getPdo()`
- Clear cache: `php artisan cache:clear`

### Database connection failed

- MySQL service sudah running? (Services > MySQL)
- Database `maskapai` sudah ada?
- Username dan password di `.env` sesuai?

### Next.js won't start

- Node version minimal 18: `node --version`
- Delete `node_modules` dan `package-lock.json`, lalu `npm install` lagi
- Port 3000 sudah digunakan? Gunakan: `npm run dev -- -p 3001`

### Port sudah digunakan

- Laravel: `php artisan serve --port=8001`
- Next.js: `npm run dev -- -p 3001`

---

## 🎯 Next Steps: Nginx Configuration

Setelah local development sudah berjalan dengan baik, saya akan memandu setup Nginx untuk:

1. Serve Laravel API di path `/api`
2. Serve Next.js UI di root `/`
3. Proper routing dan proxy setup

Siap? Mari lanjut ke Nginx setup! 🚀
