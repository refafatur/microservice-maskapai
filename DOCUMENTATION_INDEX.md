# 📑 Documentation Index

## 🚀 Getting Started (READ FIRST!)

Start with these files in this order:

1. **[SETUP_COMPLETE.md](SETUP_COMPLETE.md)** (5 min)

   - Final summary of everything that's ready
   - What you need to do next
   - Quick commands to copy-paste

2. **[START_HERE.md](START_HERE.md)** (5 min)

   - Overview of setup status
   - 4-step checklist
   - Quick testing guide

3. **[CHECKLIST.md](CHECKLIST.md)** (10 min)

   - Visual step-by-step checklist
   - Detailed setup instructions
   - Testing checklist

4. **[LOCAL_DEV_GUIDE.md](LOCAL_DEV_GUIDE.md)** (15 min)
   - Complete development guide
   - Running 3 terminals
   - Browser & API testing
   - Troubleshooting guide

---

## 📚 Reference Documentation

Use these for specific information:

### Development

- **[QUICK_START.md](QUICK_START.md)**

  - Quick reference for daily development
  - Common troubleshooting
  - Database management commands

- **[LOCAL_SETUP.md](LOCAL_SETUP.md)**
  - Detailed technical setup
  - Prerequisites checking
  - Step-by-step instructions with explanations

### Database & API

- **[DATABASE_SCHEMA.md](DATABASE_SCHEMA.md)**
  - Complete database structure
  - Table relationships
  - Sample queries
  - API endpoints reference

### Configuration

- **[CONFIGURATION_STATUS.md](CONFIGURATION_STATUS.md)**
  - Configuration verification checklist
  - All settings overview
  - Credentials reference

### Other Documentation

- **[DOCUMENTATION_GUIDE.md](DOCUMENTATION_GUIDE.md)**
  - Guide to all documentation files
  - Reading recommendations
  - File organization

---

## 🧪 API Testing

- **[API_COLLECTION.postman_collection.json](API_COLLECTION.postman_collection.json)**
  - Import to Postman or Insomnia
  - Pre-configured API endpoints
  - Authentication endpoints
  - Protected endpoints
  - Token variable management

**How to use:**

1. Download Postman from https://www.postman.com
2. Open Postman
3. Click "Import"
4. Import `API_COLLECTION.postman_collection.json`
5. Test endpoints with GUI

---

## 🏗️ Project Structure

```
maskapai/
├── 📄 Documentation (START HERE!)
│   ├── SETUP_COMPLETE.md ← FINAL SUMMARY
│   ├── START_HERE.md ← QUICK OVERVIEW
│   ├── CHECKLIST.md ← VISUAL CHECKLIST
│   ├── LOCAL_DEV_GUIDE.md ← COMPLETE GUIDE
│   ├── LOCAL_SETUP.md ← TECHNICAL SETUP
│   ├── QUICK_START.md ← QUICK REFERENCE
│   ├── DATABASE_SCHEMA.md ← DATABASE INFO
│   ├── CONFIGURATION_STATUS.md ← CONFIG CHECK
│   ├── DOCUMENTATION_GUIDE.md ← ALL DOCS GUIDE
│   ├── DOCUMENTATION_INDEX.md ← THIS FILE
│   └── API_COLLECTION.postman_collection.json ← POSTMAN
│
├── 📁 api/ (Laravel Backend)
│   ├── .env ✅ CONFIGURED for local
│   ├── routes/api.php
│   ├── app/Models/
│   ├── app/Http/Controllers/
│   ├── database/migrations/
│   └── ...
│
├── 📁 ui/ (Next.js Frontend)
│   ├── .env.local ✅ CONFIGURED for local
│   ├── src/
│   ├── package.json
│   └── ...
│
├── docker-compose.yml (NOT NEEDED for local)
├── nginx.conf (FOR LATER - Nginx setup)
└── README.md (Updated with quick start)
```

---

## 🎯 Quick Command Reference

### Initial Setup (One Time)

**Step 1: Create Database**

```bash
# Open MySQL Workbench/Command Prompt and run:
CREATE DATABASE maskapai;
CREATE USER 'maskapai'@'localhost' IDENTIFIED BY 'maskapai123';
GRANT ALL PRIVILEGES ON maskapai.* TO 'maskapai'@'localhost';
FLUSH PRIVILEGES;
```

**Step 2: Laravel API**

```bash
cd api
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed
npm install
npm run build
```

**Step 3: Next.js UI**

```bash
cd ../ui
npm install
```

### Daily Development (Every Time)

**Terminal 1:**

```bash
cd api
php artisan serve
```

**Terminal 2:**

```bash
cd ui
npm run dev
```

**Terminal 3 (Optional):**

```bash
cd api
npm run dev
```

---

## ✨ Key Features Ready

✅ Laravel 12 API with JWT authentication
✅ Next.js 16 frontend with Tailwind CSS
✅ MySQL database with migrations
✅ Complete CRUD operations
✅ User authentication & authorization
✅ REST API endpoints
✅ Database seeding with sample data

---

## 🚀 Development URLs

| Service  | URL                          | Purpose       |
| -------- | ---------------------------- | ------------- |
| Frontend | http://localhost:3000        | Next.js UI    |
| API      | http://localhost:8000        | Laravel API   |
| API Docs | http://localhost:8000/api/v1 | API endpoints |
| Database | localhost:3306               | MySQL         |

---

## 💾 Database Credentials

```
Database Name: maskapai
Username: maskapai
Password: maskapai123
Host: 127.0.0.1
Port: 3306
Connection Type: MySQL
```

---

## 🔍 Verify Before Starting

Check these before running setup:

```bash
# PHP 8.2+
php --version

# Node.js 18+
node --version
npm --version

# Composer
composer --version

# MySQL 8.0+
mysql --version
```

Missing something? Install from:

- PHP: https://www.php.net/downloads
- Node.js: https://nodejs.org/
- MySQL: https://dev.mysql.com/downloads/mysql/
- Composer: https://getcomposer.org/

---

## 🧪 Testing Endpoints

### Public Endpoints (No Auth)

Get all flights:

```bash
curl http://localhost:8000/api/v1/penerbangan
```

Get all routes:

```bash
curl http://localhost:8000/api/v1/rute
```

### Authentication Endpoints

Register:

```bash
curl -X POST http://localhost:8000/api/v1/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"password123","password_confirmation":"password123"}'
```

Login:

```bash
curl -X POST http://localhost:8000/api/v1/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"password123"}'
```

### Protected Endpoints (With Auth Token)

Get current user:

```bash
curl http://localhost:8000/api/v1/me \
  -H "Authorization: Bearer YOUR_TOKEN_FROM_LOGIN"
```

For more API testing → See [API_COLLECTION.postman_collection.json](API_COLLECTION.postman_collection.json)

---

## ⏱️ Typical Setup Time

- Database setup: 5 minutes
- Laravel setup: 10-15 minutes
- UI setup: 5 minutes
- **Total: ~25-30 minutes**

---

## 📞 Help Resources

| Problem               | Solution                                               |
| --------------------- | ------------------------------------------------------ |
| MySQL won't connect   | Check [QUICK_START.md](QUICK_START.md) troubleshooting |
| PHP command not found | Reinstall PHP or add to PATH                           |
| npm not working       | Reinstall Node.js                                      |
| Port already in use   | Use different port (see docs)                          |
| Database errors       | Check credentials match `.env`                         |
| API not responding    | Ensure Laravel server is running                       |
| UI won't load         | Ensure Node.js server is running                       |

---

## 🎓 Learning Path

1. **First**: Read [SETUP_COMPLETE.md](SETUP_COMPLETE.md)
2. **Second**: Read [START_HERE.md](START_HERE.md)
3. **Third**: Follow [CHECKLIST.md](CHECKLIST.md)
4. **Setup**: Execute commands from documentation
5. **Daily**: Reference [QUICK_START.md](QUICK_START.md)
6. **Questions**: Check relevant documentation file

---

## 🚀 Next Phases

### Phase 1: ✅ Local Development (DONE)

- Setup without Docker
- 3 separate servers
- Easy testing & debugging

### Phase 2: 📋 Nginx Configuration (COMING)

- After local dev is confirmed working
- Reverse proxy setup
- Production-like environment
- Single port (80/443)

### Phase 3: 🐳 Docker Setup (LATER)

- Containerize applications
- Docker Compose orchestration
- Production deployment

---

## 📝 Notes

- All documentation is markdown
- All code examples are ready to copy-paste
- All configurations are for **local development**
- No Docker needed yet
- MySQL credentials are set for local access
- JWT secret is development-only (change in production)

---

## ✅ Status Summary

| Item           | Status                   |
| -------------- | ------------------------ |
| Documentation  | ✅ Complete (9 files)    |
| Laravel Config | ✅ Ready for local       |
| Next.js Config | ✅ Ready for local       |
| Database Setup | ✅ Instructions provided |
| API Routes     | ✅ Configured            |
| Controllers    | ✅ Ready                 |
| Models         | ✅ Ready                 |
| Migrations     | ✅ Ready                 |

---

## 🎉 Ready to Start!

Everything is set up. Pick a starting point:

🟢 **New to this?** → [SETUP_COMPLETE.md](SETUP_COMPLETE.md)
🟢 **Want overview?** → [START_HERE.md](START_HERE.md)
🟢 **Ready to setup?** → [CHECKLIST.md](CHECKLIST.md)
🟢 **Need guide?** → [LOCAL_DEV_GUIDE.md](LOCAL_DEV_GUIDE.md)
🟢 **During development?** → [QUICK_START.md](QUICK_START.md)

---

**Happy Coding! 🚀**
