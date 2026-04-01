# Deployment Files Overview

This document lists all deployment-related files created for the Tarlac Tourism application.

## 📁 Deployment Files Created

### Documentation
| File | Description |
|------|-------------|
| [DEPLOYMENT.md](DEPLOYMENT.md) | Comprehensive deployment guide with multiple deployment options |
| [QUICKSTART.md](QUICKSTART.md) | Fast deployment reference guide |
| [DEPLOYMENT_FILES.md](DEPLOYMENT_FILES.md) | This file - overview of all deployment files |

### Docker Configuration
| File | Description |
|------|-------------|
| [docker-compose.yml](docker-compose.yml) | Docker orchestration for all services (MongoDB, Backend, Frontend) |
| [backend/Dockerfile](backend/Dockerfile) | Backend container configuration with Puppeteer support |
| [frontend/Dockerfile](frontend/Dockerfile) | Multi-stage frontend build with Nginx |
| [frontend/nginx.conf](frontend/nginx.conf) | Nginx configuration for frontend container |
| [backend/.dockerignore](backend/.dockerignore) | Files to exclude from backend Docker build |
| [frontend/.dockerignore](frontend/.dockerignore) | Files to exclude from frontend Docker build |
| [.env.docker](.env.docker) | Environment variables template for Docker deployment |

### Process Management
| File | Description |
|------|-------------|
| [backend/ecosystem.config.js](backend/ecosystem.config.js) | PM2 configuration for production deployment |

### Deployment Scripts
| File | Description |
|------|-------------|
| [deploy.sh](deploy.sh) | Automated deployment script for Linux/Mac |
| [deploy.bat](deploy.bat) | Automated deployment script for Windows |

---

## 🚀 Quick Deployment Commands

### Docker (Recommended)
```bash
# Setup
cp .env.docker .env
# Edit .env with your settings

# Deploy
docker-compose up -d --build

# Create admin
curl -X POST http://localhost:5000/api/auth/seed
```

### Automated Script
```bash
# Linux/Mac
chmod +x deploy.sh
./deploy.sh full

# Windows
deploy.bat full
```

### Manual Setup
```bash
# Backend
cd backend
cp .env.example .env
npm install
npm start

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

---

## 📋 Deployment Options Covered

The deployment files support multiple deployment scenarios:

### 1. **Local Development**
- Manual setup with npm
- Automated scripts (deploy.sh/deploy.bat)

### 2. **Docker Deployment**
- Single-command deployment
- Includes MongoDB, Backend, and Frontend
- Production-ready configuration

### 3. **Traditional VPS/Dedicated Server**
- PM2 process management
- Nginx reverse proxy
- SSL/HTTPS support
- Systemd service configuration

### 4. **Platform-as-a-Service (PaaS)**
- Railway.app
- Render.com
- Heroku
- Configuration files included

### 5. **Cloud Platforms**
- AWS (EC2, RDS, S3)
- Google Cloud Platform
- Microsoft Azure
- Deployment guides in DEPLOYMENT.md

---

## 🔧 Configuration Files

### Environment Variables
- **`.env.example`** - Backend environment template
- **`.env.docker`** - Docker environment template

### Process Management
- **`ecosystem.config.js`** - PM2 configuration with cluster mode, logging, and auto-restart

### Web Server
- **`nginx.conf`** - Nginx configuration for frontend container with:
  - Gzip compression
  - Static asset caching
  - API proxy
  - Security headers

---

## 📊 What Each File Does

### docker-compose.yml
Orchestrates three services:
1. **mongodb** - MongoDB 6 database with authentication
2. **backend** - Node.js API server with health checks
3. **frontend** - React app served by Nginx

### backend/Dockerfile
- Uses Node.js 18 Alpine
- Installs Puppeteer dependencies
- Sets up health checks
- Creates uploads directory

### frontend/Dockerfile
- Multi-stage build (build + production)
- Builds React app with Vite
- Serves with Nginx
- Includes health checks

### ecosystem.config.js
- Runs backend in cluster mode (all CPU cores)
- Configures logging
- Sets up auto-restart on failure
- Memory limit monitoring

### deploy.sh / deploy.bat
Automated scripts that can:
- Check dependencies
- Setup backend and frontend
- Build for production
- Start services
- Create admin account
- Deploy with Docker

---

## 🔐 Security Considerations

All deployment files include:
- Environment variable configuration
- JWT secret management
- MongoDB authentication
- CORS configuration
- Security headers (Nginx)
- Firewall rules (documented)

---

## 📚 Additional Resources

- **[README.md](README.md)** - Main project documentation
- **[DEPLOYMENT.md](DEPLOYMENT.md)** - Detailed deployment guide
- **[QUICKSTART.md](QUICKSTART.md)** - Fast deployment reference

---

## 🆘 Troubleshooting

For deployment issues:
1. Check [DEPLOYMENT.md](DEPLOYMENT.md) troubleshooting section
2. Review logs: `docker-compose logs` or `pm2 logs`
3. Verify environment configuration
4. Test API endpoints with curl/Postman

---

*Created: April 2026*
*For: Provincial Tourism Office – Province of Tarlac*
