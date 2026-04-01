# Tarlac Tourism - Deployment Guide

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Local Development](#local-development)
3. [Production Deployment Options](#production-deployment-options)
   - [Option 1: Traditional VPS/Dedicated Server](#option-1-traditional-vpsdedicated-server)
   - [Option 2: Platform-as-a-Service (PaaS)](#option-2-platform-as-a-service-paas)
   - [Option 3: Docker Deployment](#option-3-docker-deployment)
   - [Option 4: Cloud Platforms (AWS/GCP/Azure)](#option-4-cloud-platforms)
4. [Environment Configuration](#environment-configuration)
5. [Database Setup](#database-setup)
6. [Post-Deployment Steps](#post-deployment-steps)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Software
- **Node.js** v18+ - https://nodejs.org
- **MongoDB** v6+ - https://www.mongodb.com/try/download/community
  - Or MongoDB Atlas (cloud): https://cloud.mongodb.com
- **Git** - https://git-scm.com

### Optional (for enhanced PDF generation)
- **Puppeteer** - Already in package.json, but requires Chromium

---

## Local Development

### Quick Start (Windows)
```bash
# Run the setup script
setup.bat

# Start backend (Terminal 1)
start-backend.bat

# Start frontend (Terminal 2)
start-frontend.bat
```

### Quick Start (Linux/Mac)
```bash
# Run the setup script
chmod +x setup.sh
./setup.sh

# Start backend (Terminal 1)
cd backend
npm start

# Start frontend (Terminal 2)
cd frontend
npm run dev
```

### Manual Setup
```bash
# 1. Backend setup
cd backend
cp .env.example .env
npm install

# 2. Start MongoDB (if local)
mongod

# 3. Start backend
npm start
# Server runs on http://localhost:5000

# 4. Frontend setup (new terminal)
cd frontend
npm install
npm run dev
# App runs on http://localhost:3000

# 5. Create admin account (one time)
# Visit: http://localhost:5000/api/auth/seed (via browser/Postman)
```

### Default Credentials
| Role | Email | Password |
|------|-------|----------|
| Admin | admin@tarlac.gov.ph | Admin@2026 |

---

## Production Deployment Options

### Option 1: Traditional VPS/Dedicated Server

#### Server Requirements
- Ubuntu 20.04/22.04 LTS or similar Linux distribution
- Minimum 2GB RAM, 2 vCPUs
- 20GB+ storage
- Root/sudo access

#### Step-by-Step Deployment

**1. Server Setup**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install MongoDB 6.0
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Install Nginx (reverse proxy)
sudo apt install -y nginx

# Install PM2 (process manager)
sudo npm install -g pm2
```

**2. Deploy Application**
```bash
# Clone or upload your project
cd /var/www
sudo mkdir tarlac-tourism
sudo chown $USER:$USER tarlac-tourism
cd tarlac-tourism

# Upload your files (via SCP, SFTP, or Git)
# Example with Git:
git clone <your-repository-url> .

# Backend setup
cd backend
cp .env.example .env
nano .env  # Edit with production values
npm install --production

# Frontend setup
cd ../frontend
npm install
npm run build
```

**3. Configure Environment Variables**
```bash
# Edit backend/.env
nano /var/www/tarlac-tourism/backend/.env
```

Production `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tarlac_tourism_prod
JWT_SECRET=your_super_secret_production_key_change_this_2026
JWT_EXPIRE=7d
NODE_ENV=production
```

**4. Configure PM2**
```bash
# Create PM2 ecosystem file
cd /var/www/tarlac-tourism/backend
nano ecosystem.config.js
```

Add this content:
```javascript
module.exports = {
  apps: [{
    name: 'tarlac-tourism-backend',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: '/var/log/pm2/tarlac-tourism-error.log',
    out_file: '/var/log/pm2/tarlac-tourism-out.log',
    log_file: '/var/log/pm2/tarlac-tourism-combined.log',
    time: true
  }]
};
```

**5. Start Backend with PM2**
```bash
# Create log directory
sudo mkdir -p /var/log/pm2
sudo chown $USER:$USER /var/log/pm2

# Start application
pm2 start ecosystem.config.js

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup systemd -u $USER --hp /home/$USER
```

**6. Configure Nginx**
```bash
sudo nano /etc/nginx/sites-available/tarlac-tourism
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;  # Replace with your domain

    # Frontend static files
    location / {
        root /var/www/tarlac-tourism/frontend/dist;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Uploaded files
    location /uploads {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/javascript application/json;
}
```

**7. Enable Site and Restart Nginx**
```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/tarlac-tourism /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx

# Setup SSL with Let's Encrypt (recommended)
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

**8. Create Admin Account**
```bash
curl -X POST http://localhost:5000/api/auth/seed
# Or visit: http://your-domain.com/api/auth/seed
```

**9. Firewall Configuration**
```bash
# Allow SSH, HTTP, HTTPS
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

---

### Option 2: Platform-as-a-Service (PaaS)

#### A. Railway.app (Recommended for simplicity)

**1. Prepare for Railway**
```bash
# Create Procfile in backend directory
echo "web: node server.js" > backend/Procfile
```

**2. Deploy Backend**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Initialize project
cd backend
railway init

# Add MongoDB plugin
railway add mongodb

# Deploy
railway up
```

**3. Configure Environment Variables**
In Railway dashboard:
- `PORT` = 5000
- `MONGODB_URI` = (auto-provided by Railway MongoDB plugin)
- `JWT_SECRET` = your_production_secret
- `JWT_EXPIRE` = 7d
- `NODE_ENV` = production

**4. Deploy Frontend**
```bash
cd frontend
railway init
railway up
```

**5. Update Frontend API URL**
In `frontend/src/services/api.js`, update the baseURL to your Railway backend URL.

#### B. Render.com

**1. Backend Deployment**
- Create new Web Service in Render
- Connect your GitHub repository
- Build Command: `cd backend && npm install`
- Start Command: `cd backend && npm start`
- Add environment variables in Render dashboard

**2. Frontend Deployment**
- Create new Static Site in Render
- Build Command: `cd frontend && npm install && npm run build`
- Publish Directory: `frontend/dist`

**3. Add MongoDB**
- Create MongoDB instance in Render or use MongoDB Atlas

#### C. Heroku

**1. Prepare Backend**
```bash
# Create Procfile
echo "web: node server.js" > backend/Procfile

# Create heroku-postbuild script in backend/package.json
```

Add to `backend/package.json`:
```json
"scripts": {
  "start": "node server.js",
  "heroku-postbuild": "cd ../frontend && npm install && npm run build"
}
```

**2. Deploy**
```bash
# Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create tarlac-tourism-backend

# Add MongoDB addon
heroku addons:create mongodb:hobby-dev

# Set environment variables
heroku config:set JWT_SECRET=your_production_secret
heroku config:set JWT_EXPIRE=7d
heroku config:set NODE_ENV=production

# Deploy
git subtree push --prefix backend heroku main
```

---

### Option 3: Docker Deployment

**1. Create Dockerfile for Backend**
```bash
nano backend/Dockerfile
```

Add:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["node", "server.js"]
```

**2. Create Dockerfile for Frontend**
```bash
nano frontend/Dockerfile
```

Add:
```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

**3. Create Frontend Nginx Config**
```bash
nano frontend/nginx.conf
```

Add:
```nginx
server {
    listen 80;
    server_name localhost;

    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://backend:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /uploads {
        proxy_pass http://backend:5000;
    }
}
```

**4. Create Docker Compose**
```bash
nano docker-compose.yml
```

Add:
```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:6
    container_name: tarlac-mongodb
    restart: always
    volumes:
      - mongodb_data:/data/db
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: tarlac_tourism

  backend:
    build: ./backend
    container_name: tarlac-backend
    restart: always
    ports:
      - "5000:5000"
    depends_on:
      - mongodb
    environment:
      PORT: 5000
      MONGODB_URI: mongodb://mongodb:27017/tarlac_tourism
      JWT_SECRET: your_production_secret_change_this
      JWT_EXPIRE: 7d
      NODE_ENV: production

  frontend:
    build: ./frontend
    container_name: tarlac-frontend
    restart: always
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  mongodb_data:
```

**5. Deploy with Docker Compose**
```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

**6. Create Admin Account**
```bash
docker exec tarlac-backend node -e "
const http = require('http');
http.get('http://localhost:5000/api/auth/seed', (res) => {
  console.log('Admin account created');
});
"
```

---

### Option 4: Cloud Platforms

#### A. AWS (Amazon Web Services)

**1. EC2 Instance Setup**
- Launch Ubuntu 22.04 LTS instance
- Configure Security Group (ports 22, 80, 443)
- SSH into instance

**2. Follow Traditional VPS Steps**
- Use the [Traditional VPS](#option-1-traditional-vpsdedicated-server) guide above

**3. Use AWS Services**
- **RDS** for MongoDB (or DocumentDB)
- **S3** for file uploads
- **CloudFront** for CDN
- **Route 53** for DNS

#### B. Google Cloud Platform

**1. Compute Engine**
- Create VM instance
- Follow Traditional VPS steps

**2. App Engine (Alternative)**
```bash
# Create app.yaml
runtime: nodejs18

env_variables:
  PORT: 8080
  MONGODB_URI: mongodb://...
  JWT_SECRET: your_secret
  NODE_ENV: production

handlers:
  - url: /api/.*
    script: auto
  - url: /.*
    static_dir: frontend/dist
```

#### C. Microsoft Azure

**1. Azure App Service**
- Create App Service for backend
- Create Static Web App for frontend
- Use Azure Cosmos DB (MongoDB API)

---

## Environment Configuration

### Backend Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/tarlac_tourism` |
| `JWT_SECRET` | Secret key for JWT tokens | `your_super_secret_key` |
| `JWT_EXPIRE` | JWT token expiration | `7d` |
| `NODE_ENV` | Environment mode | `production` |

### Frontend Configuration

Update `frontend/src/services/api.js` for production:
```javascript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  // ...
});
```

Set environment variable in deployment:
```env
VITE_API_URL=https://your-api-domain.com/api
```

---

## Database Setup

### MongoDB Atlas (Recommended for Production)

**1. Create Cluster**
- Go to https://cloud.mongodb.com
- Create free tier cluster
- Configure database user
- Whitelist your server IP

**2. Get Connection String**
```
mongodb+srv://<username>:<password>@cluster.mongodb.net/tarlac_tourism?retryWrites=true&w=majority
```

**3. Update .env**
```env
MONGODB_URI=mongodb+srv://admin:password@cluster.mongodb.net/tarlac_tourism
```

### Local MongoDB (Development Only)
```bash
# Start MongoDB
mongod

# Or as service
sudo systemctl start mongod
```

---

## Post-Deployment Steps

### 1. Create Admin Account
```bash
# Via curl
curl -X POST https://your-domain.com/api/auth/seed

# Or visit in browser
https://your-domain.com/api/auth/seed
```

### 2. Verify Deployment
- [ ] Frontend loads at your domain
- [ ] Backend API responds at `/api/health` (if implemented)
- [ ] Can login with admin credentials
- [ ] Can create/read/update/delete records
- [ ] PDF export works
- [ ] Image upload works

### 3. Security Checklist
- [ ] Change default admin password
- [ ] Use strong JWT_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall
- [ ] Set up regular backups
- [ ] Enable MongoDB authentication
- [ ] Review CORS settings

### 4. Monitoring Setup
```bash
# PM2 monitoring
pm2 monit

# View logs
pm2 logs tarlac-tourism-backend

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 5. Backup Strategy
```bash
# MongoDB backup
mongodump --db tarlac_tourism --out /backup/$(date +%Y%m%d)

# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --db tarlac_tourism --out /backup/$DATE
find /backup -type d -mtime +7 -exec rm -rf {} +
```

---

## Troubleshooting

### Common Issues

**1. Port Already in Use**
```bash
# Find process using port 5000
lsof -i :5000
# Kill process
kill -9 <PID>
```

**2. MongoDB Connection Failed**
```bash
# Check MongoDB status
sudo systemctl status mongod

# Check MongoDB logs
sudo tail -f /var/log/mongodb/mongod.log

# Verify connection string in .env
```

**3. Frontend Build Fails**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**4. PM2 Process Not Starting**
```bash
# Check PM2 logs
pm2 logs

# Restart process
pm2 restart tarlac-tourism-backend

# Delete and recreate
pm2 delete tarlac-tourism-backend
pm2 start ecosystem.config.js
```

**5. Nginx 502 Bad Gateway**
```bash
# Check if backend is running
pm2 status

# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Verify proxy_pass URL in Nginx config
```

**6. CORS Errors**
- Update CORS configuration in `backend/server.js`
- Add your frontend domain to allowed origins

**7. PDF Export Not Working**
```bash
# Install Puppeteer dependencies (Ubuntu)
sudo apt install -y libx11-xcb1 libxcomposite1 libxdamage1 libxi6 libxtst6 libnss3 libcups2 libxss1 libxrandr2 libasound2 libpangocairo-1.0-0 libatk1.0-0 libatk-bridge2.0-0 libgtk-3-0

# Or use html2pdf.js fallback (already implemented)
```

---

## Performance Optimization

### Backend
- Enable gzip compression in Nginx
- Use PM2 cluster mode
- Implement Redis caching (optional)
- Optimize MongoDB queries with indexes

### Frontend
- Enable CDN for static assets
- Implement lazy loading for routes
- Optimize images
- Use service workers for caching

### Database
- Create indexes for frequently queried fields
```javascript
// In your Mongoose models
schema.index({ municipality: 1, year: 1 });
schema.index({ createdAt: -1 });
```

---

## Support

For issues or questions:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review application logs
3. Verify environment configuration
4. Test API endpoints with Postman/curl

---

## Quick Reference Commands

### Development
```bash
# Start backend
cd backend && npm start

# Start frontend
cd frontend && npm run dev

# Build frontend
cd frontend && npm run build
```

### Production (PM2)
```bash
# Start
pm2 start ecosystem.config.js

# Stop
pm2 stop tarlac-tourism-backend

# Restart
pm2 restart tarlac-tourism-backend

# Logs
pm2 logs tarlac-tourism-backend

# Status
pm2 status
```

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
```

### Database
```bash
# Backup
mongodump --db tarlac_tourism --out /backup/$(date +%Y%m%d)

# Restore
mongorestore --db tarlac_tourism /backup/20260401/tarlac_tourism

# Connect to MongoDB shell
mongosh tarlac_tourism
```

---

*Last Updated: April 2026*
*Developed for the Provincial Tourism Office – Province of Tarlac*
