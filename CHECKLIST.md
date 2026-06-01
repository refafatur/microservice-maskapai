# ✅ LOCAL DEVELOPMENT CHECKLIST

## PRE-REQUISITES (Install Once)

- [ ] **PHP 8.2+** installed and in PATH

  ```bash
  php --version
  ```

- [ ] **MySQL 8.0+** installed and running

  ```bash
  mysql --version
  # Windows: Check Services app for MySQL
  ```

- [ ] **Node.js 18+** installed and in PATH

  ```bash
  node --version
  npm --version
  ```

- [ ] **Composer** installed and in PATH
  ```bash
  composer --version
  ```

---

## INITIAL SETUP (One Time)

### Step 1: Create Database

- [ ] Open MySQL Command Prompt / Workbench
- [ ] Copy & Paste this:

```sql
CREATE DATABASE maskapai;
CREATE USER 'maskapai'@'localhost' IDENTIFIED BY 'maskapai123';
GRANT ALL PRIVILEGES ON maskapai.* TO 'maskapai'@'localhost';
FLUSH PRIVILEGES;
```

### Step 2: Laravel API Setup

- [ ] Open PowerShell in folder: `C:\Users\refafatur\Laravel\maskapai\api\`
- [ ] Run each command (wait for completion):

  ```bash
  composer install
  ```

  ```bash
  php artisan key:generate
  ```

  ```bash
  php artisan migrate
  ```

  ```bash
  php artisan db:seed
  ```

  ```bash
  npm install
  npm run build
  ```

- [ ] Verify `.env` database config:
  - DB_HOST=127.0.0.1
  - DB_USERNAME=maskapai
  - DB_PASSWORD=maskapai123

### Step 3: UI Frontend Setup

- [ ] Open PowerShell in folder: `C:\Users\refafatur\Laravel\maskapai\ui\`
- [ ] Run:
  ```bash
  npm install
  ```

---

## DAILY DEVELOPMENT (Every Time You Work)

### Terminal 1: Laravel API Server

- [ ] Open PowerShell in: `C:\Users\refafatur\Laravel\maskapai\api\`
- [ ] Run:
  ```bash
  php artisan serve
  ```
- [ ] Check: `http://localhost:8000` responds
- [ ] Keep this terminal open

### Terminal 2: Next.js Frontend Server

- [ ] Open PowerShell in: `C:\Users\refafatur\Laravel\maskapai\ui\`
- [ ] Run:
  ```bash
  npm run dev
  ```
- [ ] Check: `http://localhost:3000` loads
- [ ] Keep this terminal open

### Terminal 3: Asset Watcher (Optional)

- [ ] Open PowerShell in: `C:\Users\refafatur\Laravel\maskapai\api\`
- [ ] Run:
  ```bash
  npm run dev
  ```
- [ ] Keep this terminal open (for hot reload of assets)

---

## TESTING

### Browser Testing

- [ ] Visit `http://localhost:3000`
- [ ] Test navigation
- [ ] Test register/login
- [ ] Test API calls

### API Testing

- [ ] Test public endpoint:

  ```bash
  curl http://localhost:8000/api/v1/penerbangan
  ```

- [ ] Test register:

  ```bash
  curl -X POST http://localhost:8000/api/v1/register \
    -H "Content-Type: application/json" \
    -d '{"name":"Test User","email":"test@example.com","password":"password123","password_confirmation":"password123"}'
  ```

- [ ] Test login (get token from response):

  ```bash
  curl -X POST http://localhost:8000/api/v1/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"password123"}'
  ```

- [ ] Test protected endpoint (use token from login):
  ```bash
  curl http://localhost:8000/api/v1/me \
    -H "Authorization: Bearer YOUR_TOKEN_HERE"
  ```

### Database Testing

- [ ] Open MySQL Workbench
- [ ] Connect: `localhost:3306`, user `maskapai`, password `maskapai123`
- [ ] Browse tables in `maskapai` database

---

## COMMON ISSUES & FIXES

### Issue: MySQL Connection Error

- [ ] MySQL service running? (Check Windows Services)
- [ ] Correct credentials in `.env`?
- [ ] Database `maskapai` created?
- **Fix**: Run SQL commands above again

### Issue: "php: command not found"

- [ ] PHP in PATH?
- **Fix**: Restart terminal or reinstall PHP and add to PATH

### Issue: "npm: command not found"

- [ ] Node.js installed?
- **Fix**: Reinstall Node.js, ensure it's in PATH

### Issue: Port 8000 already in use

- [ ] Check what's using port 8000
- **Fix**: Use different port: `php artisan serve --port=8001`

### Issue: Port 3000 already in use

- [ ] Check what's using port 3000
- **Fix**: Use different port: `npm run dev -- -p 3001`

### Issue: Dependencies not installing

- [ ] Delete `node_modules` folder
- [ ] Run `npm install` again
- **For Laravel**: Run `composer install` again

---

## WHEN READY FOR NGINX

Once all 3 terminals are running and tests pass:

1. Keep local development running
2. Tell me everything is working
3. I will guide you through Nginx setup
4. We will configure:
   - Nginx as reverse proxy
   - API routes at `/api/v1`
   - Frontend at root `/`
   - Production-like settings

---

## FILES REFERENCE

| File                               | Purpose                       |
| ---------------------------------- | ----------------------------- |
| `api/.env`                         | Laravel database & JWT config |
| `ui/.env.local`                    | Frontend API URL config       |
| `api/routes/api.php`               | API endpoints                 |
| `api/app/Http/Controllers/Api/V1/` | API handlers                  |
| `ui/src/`                          | React/Next.js components      |

---

## QUICK COMMANDS REFERENCE

```bash
# Reset database
php artisan migrate:refresh --seed

# Clear Laravel cache
php artisan cache:clear

# View Laravel logs in real-time
php artisan pail

# Interactive DB shell
php artisan tinker

# Run tests
php artisan test

# Production build (UI)
npm run build

# Production start (UI)
npm start
```

---

## YOU ARE READY! 🚀

✅ All setup files created
✅ Configuration ready
✅ Documentation complete

**Next Step**: Follow the checklist above and let me know when all 3 terminals are running!

---

**Questions?** Check the detailed guides:

- 📄 LOCAL_SETUP.md
- 📄 LOCAL_DEV_GUIDE.md
- 📄 QUICK_START.md
