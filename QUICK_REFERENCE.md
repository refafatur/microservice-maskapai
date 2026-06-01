# ⚡ QUICK REFERENCE CARD

**Print this or bookmark it!**

---

## 🎯 ONE-TIME SETUP (Copy-Paste Ready)

### Step 1: Create Database

**Open MySQL Workbench/Command Prompt:**

```sql
CREATE DATABASE maskapai;
CREATE USER 'maskapai'@'localhost' IDENTIFIED BY 'maskapai123';
GRANT ALL PRIVILEGES ON maskapai.* TO 'maskapai'@'localhost';
FLUSH PRIVILEGES;
```

### Step 2: Laravel API

```bash
cd api
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
npm install
npm run build
```

### Step 3: Next.js UI

```bash
cd ui
npm install
```

---

## 🚀 DAILY: Run These 3 Commands in Separate Terminals

### Terminal 1: Laravel API

```bash
cd api && php artisan serve
```

✅ Opens at: http://localhost:8000

### Terminal 2: Next.js Frontend

```bash
cd ui && npm run dev
```

✅ Opens at: http://localhost:3000

### Terminal 3: Asset Watcher (Optional)

```bash
cd api && npm run dev
```

---

## 🧪 QUICK TESTS

### Test Public API

```bash
curl http://localhost:8000/api/v1/penerbangan
```

### Register

```bash
curl -X POST http://localhost:8000/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"password123","password_confirmation":"password123"}'
```

### Login (Get Token)

```bash
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'
```

### Protected Endpoint

```bash
curl http://localhost:8000/api/v1/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🗄️ DATABASE ACCESS

### MySQL Credentials

```
Host: 127.0.0.1
Database: maskapai
Username: maskapai
Password: maskapai123
```

### Access via Terminal

```bash
mysql -u maskapai -p maskapai
# Password: maskapai123
```

### Access via Artisan Tinker

```bash
cd api
php artisan tinker
# Examples:
# User::all()
# DB::table('penerbangan')->get()
# exit
```

---

## 🔧 COMMON COMMANDS

```bash
# Reset database
php artisan migrate:refresh --seed

# Clear cache
php artisan cache:clear

# View logs real-time
php artisan pail

# Run tests
php artisan test

# Build frontend
npm run build

# Start frontend production
npm start
```

---

## 🚨 TROUBLESHOOTING

| Error                   | Fix                                 |
| ----------------------- | ----------------------------------- |
| MySQL connection failed | Check credentials in `api/.env`     |
| php: command not found  | Restart terminal or install PHP     |
| npm: command not found  | Install Node.js or restart terminal |
| Port 8000 in use        | `php artisan serve --port=8001`     |
| Port 3000 in use        | `npm run dev -- -p 3001`            |
| Database not created    | Run CREATE DATABASE command         |

---

## 📚 IMPORTANT FILES

| File                       | Purpose         |
| -------------------------- | --------------- |
| `api/.env`                 | Database config |
| `ui/.env.local`            | API URL config  |
| `api/routes/api.php`       | API endpoints   |
| `api/database/migrations/` | DB schema       |
| `ui/src/`                  | Frontend code   |

---

## 🌐 URLS & PORTS

```
Frontend:  http://localhost:3000
API:       http://localhost:8000
Database:  127.0.0.1:3306
```

---

## ✅ PREREQUISITE CHECK

```bash
php --version       # Need 8.2+
node --version      # Need 18+
npm --version       # Need latest
composer --version  # Check installed
mysql --version     # Need 8.0+
```

---

## 📖 WHERE TO FIND HELP

| Need Help With    | File                                   |
| ----------------- | -------------------------------------- |
| Getting started   | START_HERE.md                          |
| Step-by-step      | CHECKLIST.md                           |
| Complete guide    | LOCAL_DEV_GUIDE.md                     |
| Quick reference   | QUICK_START.md                         |
| Database info     | DATABASE_SCHEMA.md                     |
| All documentation | DOCUMENTATION_INDEX.md                 |
| API testing       | API_COLLECTION.postman_collection.json |

---

## 🎯 WORKFLOW

**First Time:**

1. Create MySQL database
2. Run Laravel setup (Step 2)
3. Run UI setup (Step 3)

**Every Time You Work:**

1. Open 3 terminals
2. Run Terminal 1, 2, 3 commands
3. Develop & test!

---

## 💡 PRO TIPS

- Keep all 3 terminals open while developing
- Use Postman for API testing (import JSON collection)
- Check database in MySQL Workbench during development
- Use `php artisan tinker` for quick database queries
- Restart Laravel if you change `.env` file

---

**Last Updated:** 2025-01-04
**Status:** ✅ Ready for Local Development
**Next:** Nginx Configuration (After local dev confirmed working)

---

## 🎉 YOU'RE READY!

Everything is configured. Just follow the three steps above and enjoy development! 🚀
