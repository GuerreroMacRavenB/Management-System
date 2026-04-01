# Tarlac Tourism – Inventory Supply Data Management System
**Province of Tarlac, Region III · 2026**

A full-stack MERN application for managing the 2026 Inventory Supply and Demand Report of Tourism Data for the Province of Tarlac. Color palette: **Emerald Green** (primary) & **Gold** (accent).

---

## 🖥️ Tech Stack
- **Backend**: Node.js + Express.js + MongoDB (Mongoose)
- **Frontend**: React 18 + Vite + Tailwind CSS
- **Auth**: JWT-based role access (Admin / Staff)
- **OCR**: Tesseract.js (server-side image text extraction)
- **Charts**: Recharts

---

## 📁 Project Structure
```
tarlac-tourism/
├── backend/          # Express.js API server
│   ├── models/       # Mongoose models (User, SAE, STA, STE)
│   ├── routes/       # REST API routes
│   ├── middleware/   # JWT auth middleware
│   ├── uploads/      # Uploaded images (auto-created)
│   └── server.js     # Entry point
└── frontend/         # React + Vite app
    └── src/
        ├── pages/    # Dashboard, SAE, STA, STE, Upload, Users, Profile
        ├── components/  # Layout, DataTable, Modal, Forms
        ├── context/  # AuthContext
        ├── services/ # Axios API instance
        └── utils/    # Constants, helpers
```

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** v18+ — https://nodejs.org
- **MongoDB** v6+ — https://www.mongodb.com/try/download/community
  - Or use MongoDB Atlas (cloud): https://cloud.mongodb.com

### 1. Clone / Extract
```bash
cd tarlac-tourism
```

### 2. Configure Backend
```bash
cd backend
cp .env.example .env
# Edit .env if needed (especially MONGODB_URI)
npm install
```

### 3. Start MongoDB
```bash
# Local MongoDB (if installed)
mongod

# Or ensure your Atlas connection string is set in .env
```

### 4. Start Backend
```bash
# From /backend
npm start
# Server runs on http://localhost:5000
```

### 5. Create Admin Account (ONE TIME)
After starting the backend, run this once via browser or Postman:
```
POST http://localhost:5000/api/auth/seed
```
Or visit: http://localhost:5000/api/auth/seed (via Postman/curl)

This creates:
- **Email**: admin@tarlac.gov.ph
- **Password**: Admin@2026

### 6. Start Frontend
```bash
# In a new terminal, from /frontend
npm install
npm run dev
# App runs on http://localhost:3000
```

### 7. Open in Browser
```
http://localhost:3000
```

---

## 🔑 Default Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@tarlac.gov.ph | Admin@2026 |

---

## 📊 Data Categories
| Form | Description |
|------|-------------|
| **SAE** | Supply of Accommodation Establishments (Hotels, Resorts, Inns, etc.) |
| **STA** | Supply of Tourist Attractions (Parks, Historical Sites, Events, etc.) |
| **STE** | Supply of Tourism Enterprises (Travel Agencies, Restaurants, etc.) |

---

## 🚀 Features
- ✅ Role-based access (Admin / Staff)
- ✅ Dashboard with charts (Recharts)
- ✅ Full CRUD for SAE, STA, STE records
- ✅ Image upload + OCR text extraction (Tesseract.js)
- ✅ Search, filter (by municipality, year), pagination
- ✅ User management (Admin)
- ✅ Responsive mobile-first design
- ✅ Emerald Green + Gold color scheme
- ✅ JWT authentication

---

## 📄 PDF Export Feature

Each record (SAE, STA, STE) can be exported as a professionally formatted PDF matching the official **Tarlac Tourism Office – Visitor Management** Word template.

### Template Layout (matches uploaded .docx)
- **Header**: Tarlac Tourism Office logo + "Heart of Wonders" tagline
- **Type banner**: Emerald green band with record category
- **Code row**: Attraction Code + Attraction I.D. (green header, styled values)
- **Image row**: Main photo + secondary slot (graceful "No Image" fallback)
- **Data rows**: Name, Municipality, Address, Year, Category badge
- **Description**: Full text block with emerald header
- **Extra details grid**: Type-specific fields (rooms, employees, entry fee, etc.)
- **Footer**: Office info, submitted-by, official stamp, record ID, generation date

### How PDF is Generated
1. **Backend route** `GET /api/export/pdf/:type/:id` builds the HTML template
2. **Puppeteer** (if installed) renders it headless → returns `application/pdf`
3. **Fallback**: Backend returns raw HTML → Frontend uses **html2pdf.js** (CDN, loaded on demand)
4. File named: `EstablishmentName_SAE-XXXXXX.pdf`

### Where Buttons Appear
| Location | Variant |
|----------|---------|
| Table row actions | Gold icon button (🔽) |
| Record detail modal – Details tab | Full gold "Download PDF" button |
| Record detail modal – PDF Preview tab | Small button in preview toolbar |

### Install Puppeteer (optional, for higher quality)
```bash
cd backend
npm install puppeteer
```
Without Puppeteer, the system automatically falls back to html2pdf.js — PDFs still download correctly.

---

## 🌐 API Endpoints
```
POST   /api/auth/login          Login
POST   /api/auth/register       Register
GET    /api/auth/me             Get current user

GET    /api/sae                 List accommodation records
POST   /api/sae                 Create accommodation record
PUT    /api/sae/:id             Update record
DELETE /api/sae/:id             Delete record

GET    /api/sta                 List tourist attraction records
POST   /api/sta                 Create record
...

GET    /api/ste                 List enterprise records
...

GET    /api/export/pdf/:type/:id    Download PDF (Puppeteer or HTML fallback)
GET    /api/export/html/:type/:id   Get raw HTML template (for frontend rendering)

GET    /api/dashboard/stats     Dashboard statistics
POST   /api/ocr/extract         Upload image + OCR extraction

GET    /api/users               List users (Admin)
POST   /api/users               Create user (Admin)
PUT    /api/users/:id           Update user (Admin)
DELETE /api/users/:id           Delete user (Admin)
```

---

## 🎨 Color Palette
- **Primary**: Emerald Green `#059669`
- **Dark**: `#047857`
- **Accent**: Gold `#d97706`
- **Light Gold**: `#f59e0b`

---

## 📝 Environment Variables (.env)
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tarlac_tourism
JWT_SECRET=tarlac_tourism_secret_key_2026_emerald_gold
JWT_EXPIRE=7d
NODE_ENV=development
```

---

## 🛠️ Production Build
```bash
cd frontend
npm run build
# Static files in /frontend/dist
```

---

## 🚀 Deployment

For detailed deployment instructions, see the following guides:

### Quick Deployment Options

#### Option 1: Docker (Recommended)
```bash
# Copy environment file
cp .env.docker .env
# Edit .env with your settings

# Deploy
docker-compose up -d --build

# Create admin account
curl -X POST http://localhost:5000/api/auth/seed
```

#### Option 2: Automated Script
**Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh full
```

**Windows:**
```cmd
deploy.bat full
```

#### Option 3: Manual Setup
See [QUICKSTART.md](QUICKSTART.md) for step-by-step instructions.

### Deployment Documentation
- **[RAILWAY_DEPLOYMENT.md](RAILWAY_DEPLOYMENT.md)** - Step-by-step guide for deploying to Railway.app (recommended for beginners)
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Comprehensive deployment guide covering:
  - Traditional VPS/Dedicated Server setup
  - Platform-as-a-Service (Railway, Render, Heroku)
  - Docker deployment
  - Cloud platforms (AWS, GCP, Azure)
  - Environment configuration
  - Database setup
  - Security checklist
  - Troubleshooting

- **[QUICKSTART.md](QUICKSTART.md)** - Fast deployment reference

### Deployment Files Included
- `docker-compose.yml` - Docker orchestration
- `backend/Dockerfile` - Backend container configuration
- `frontend/Dockerfile` - Frontend container configuration
- `backend/ecosystem.config.js` - PM2 process manager config
- `deploy.sh` - Linux/Mac deployment script
- `deploy.bat` - Windows deployment script
- `.env.docker` - Docker environment template

---

*Developed for the Provincial Tourism Office – Province of Tarlac, 2026*
