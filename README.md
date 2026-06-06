# 🥗 Diet App — دليل الإعداد الكامل

## البنية

```
diet-app/
├── frontend/          ← Vite + الـ engine الموجود
│   └── src/
│       ├── index.html        ← shell (ضع فيه محتوى engine)
│       ├── main.js           ← auth layer (لا يمس الـ engine)
│       └── modules/
│           ├── api.js        ← كل calls للـ backend
│           └── auth-ui.js    ← login/register modal
├── backend/           ← Node.js + Express
│   └── src/
│       ├── server.js         ← entry point
│       ├── routes/           ← auth, users, plans, foods, calc
│       ├── services/         ← calc.service.js
│       └── config/db.js      ← PostgreSQL connection
├── infra/             ← Nginx config
├── docker-compose.yml ← كل حاجة في compose
└── .github/workflows/ ← CI/CD تلقائي
```

---

## الخطوة 1 — الجهاز المحلي (Dev)

### متطلبات
- Node.js 20+
- PostgreSQL 16+ (أو Docker)
- Git

### إعداد
```bash
git clone https://github.com/yourusername/diet-app.git
cd diet-app

# Install all dependencies
npm install

# Backend env
cp backend/.env.example backend/.env
# عدّل DB_PASSWORD و JWT_SECRET في .env

# Run PostgreSQL (لو مش عندك Docker)
# createdb diet_app
# createuser diet_user

# Run with Docker (أسهل)
docker compose up db -d

# Run migrations
npm run db:migrate

# Seed food database
cp diet_engine_final.html .   # ضع الـ HTML هنا
npm run db:seed

# Start dev servers (frontend + backend معاً)
npm run dev
```

Frontend: http://localhost:5173
Backend API: http://localhost:3001

---

## الخطوة 2 — تجهيز الـ Frontend

افتح `frontend/src/index.html` وانسخ محتوى `<body>` من `diet_engine_final.html` فيها كاملاً — **بدون أي تعديل**.

الـ `<script type="module" src="/main.js">` في الأسفل هو اللي بيضيف:
- زرار Login/Logout
- حفظ الـ profile تلقائياً
- تحميل الخطة من السيرفر

---

## الخطوة 3 — الـ VPS (Production)

### اختيار السيرفر
**Hetzner Cloud CX22** — €4.51/شهر — 2 vCPU, 4GB RAM, 40GB SSD
كافي لـ 10,000+ مستخدم

### إعداد السيرفر
```bash
# على السيرفر (Ubuntu 22.04)
sudo apt update && sudo apt upgrade -y
sudo apt install -y nginx postgresql postgresql-contrib certbot python3-certbot-nginx

# PostgreSQL
sudo -u postgres createuser diet_user
sudo -u postgres createdb diet_app -O diet_user
sudo -u postgres psql -c "ALTER USER diet_user PASSWORD 'YOUR_PASSWORD';"

# Node.js 20
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# PM2 (process manager)
sudo npm install -g pm2

# Clone repo
cd /opt
sudo git clone https://github.com/yourusername/diet-app.git
cd diet-app
npm ci -w backend --omit=dev

# Create .env
sudo nano backend/.env
# (أضف كل القيم من .env.example)

# Migrations + seed
npm run db:migrate
cp /path/to/diet_engine_final.html .
npm run db:seed

# Start backend
pm2 start backend/src/server.js --name diet-backend
pm2 save
pm2 startup
```

### Nginx
```bash
sudo cp infra/nginx/diet-app.conf /etc/nginx/conf.d/
# عدّل yourdomain.com للدومين الحقيقي
sudo nginx -t
sudo systemctl reload nginx
```

### SSL (مجاني)
```bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

### Build + Deploy Frontend
```bash
# محلياً
npm run build

# ارفع الـ dist للسيرفر
scp -r dist/frontend/* user@yourserver:/var/www/diet-app/dist/frontend/
```

---

## الخطوة 4 — CI/CD تلقائي

في GitHub repo settings > Secrets:
```
VPS_HOST     = IP السيرفر
VPS_USER     = ubuntu
VPS_SSH_KEY  = محتوى ~/.ssh/id_rsa
```

بعدها كل push لـ `main` يـ deploy تلقائياً ✅

---

## الـ API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | تسجيل حساب جديد |
| POST | /api/auth/login | دخول |
| GET  | /api/users/profile | تحميل بيانات المستخدم |
| PUT  | /api/users/profile | حفظ بيانات المستخدم |
| GET  | /api/plans/current | تحميل الخطة الحالية |
| POST | /api/plans | حفظ خطة جديدة |
| GET/PUT | /api/plans/pool | pool الأطعمة |
| GET/POST | /api/plans/log | اليوميات |
| GET  | /api/foods | بحث في الأطعمة |
| POST | /api/calc/target-cals | حساب السعرات والماكروز |

---

## مبدأ العمل

```
الـ Engine الموجود (diet_engine_final.html)
         │
         ▼
  يشتغل كما هو — 0% تغيير
         │
         ▼
  main.js يضيف فوقه:
  ├── زرار Login/Logout
  ├── حفظ DE state → backend بعد كل تغيير
  ├── تحميل profile من backend عند الدخول
  └── حفظ الخطة المولدة في PostgreSQL
```
