# Tarlac Tourism - Quick Start Guide

## 🚀 Fastest Way to Deploy

### Option 1: Docker (Recommended for Production)

```bash
# 1. Clone or extract the project
cd tarlac-tourism

# 2. Copy environment file
cp .env.docker .env

# 3. Edit .env with your settings (especially passwords)
# nano .env  (Linux/Mac)
# notepad .env  (Windows)

# 4. Deploy with Docker
docker-compose up -d --build

# 5. Create admin account
curl -X POST http://localhost:5000/api/auth/seed

# 6. Access the application
# Frontend: http://localhost
# Backend API: http://localhost:5000
```

### Option 2: Automated Script

**Linux/Mac:**
```bash
chmod +x deploy.sh
./deploy.sh full
```

**Windows:**
```cmd
deploy.bat full
```

### Option 3: Manual Setup

**Backend:**
```bash
cd backend
cp .env.example .env
npm install
npm start
```

**Frontend (new terminal):**
```bash
cd frontend
npm install
npm run dev
```

**Create Admin:**
```bash
curl -X POST http://localhost:5000/api/auth/seed
```

---

## 📋 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@tarlac.gov.ph | Admin@2026 |

⚠️ **Change the password after first login!**

---

## 🌐 Access URLs

| Service | Development | Production (Docker) |
|---------|-------------|---------------------|
| Frontend | http://localhost:3000 | http://localhost |
| Backend API | http://localhost:5000 | http://localhost:5000 |
| MongoDB | localhost:27017 | localhost:27017 |

---

## 🛠️ Common Commands

### Docker
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Rebuild and restart
docker-compose up -d --build

# View running containers
docker-compose ps
```

### PM2 (Production without Docker)
```bash
# Start backend
pm2 start backend/ecosystem.config.js

# View logs
pm2 logs

# Restart
pm2 restart tarlac-tourism-backend

# Stop
pm2 stop tarlac-tourism-backend

# Monitor
pm2 monit
```

### Development
```bash
# Start backend
cd backend && npm start

# Start frontend
cd frontend && npm run dev

# Build frontend
cd frontend && npm run build
```

---

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tarlac_tourism
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d
NODE_ENV=production
```

**Docker (.env):**
```env
MONGO_USERNAME=admin
MONGO_PASSWORD=your_secure_password
JWT_SECRET=your_jwt_secret
```

---

## 📁 Project Structure

```
tarlac-tourism/
├── backend/              # Express.js API
│   ├── server.js        # Entry point
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   └── middleware/      # Auth middleware
├── frontend/            # React + Vite
│   ├── src/            # Source code
│   └── dist/           # Built files (after build)
├── docker-compose.yml  # Docker orchestration
├── deploy.sh           # Linux/Mac deployment script
└── deploy.bat          # Windows deployment script
```

---

## 🆘 Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000  # Linux/Mac
netstat -ano | findstr :5000  # Windows

# Kill process
kill -9 <PID>  # Linux/Mac
taskkill /PID <PID> /F  # Windows
```

### MongoDB Connection Failed
```bash
# Check if MongoDB is running
sudo systemctl status mongod  # Linux
mongod --version  # Check installation

# Verify connection string in .env
```

### Frontend Build Fails
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

### Docker Issues
```bash
# View container logs
docker-compose logs backend
docker-compose logs frontend

# Restart containers
docker-compose restart

# Clean up
docker-compose down -v
docker system prune -a
```

---

## 📞 Support

For issues:
1. Check the [DEPLOYMENT.md](DEPLOYMENT.md) for detailed guides
2. Review logs: `docker-compose logs` or `pm2 logs`
3. Verify environment configuration
4. Test API endpoints with Postman/curl

---

## 🔐 Security Checklist

- [ ] Change default admin password
- [ ] Use strong JWT_SECRET
- [ ] Enable HTTPS/SSL in production
- [ ] Configure firewall rules
- [ ] Set up regular database backups
- [ ] Review CORS settings
- [ ] Enable MongoDB authentication

---

*Last Updated: April 2026*
