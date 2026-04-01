# Deploy Tarlac Tourism to Railway.app

## 🚀 Railway Deployment Guide

Railway.app is the easiest way to deploy your full-stack application online. This guide will walk you through deploying both the backend and frontend.

---

## 📋 Prerequisites

1. **GitHub Account** - https://github.com
2. **Railway Account** - https://railway.app (Sign up with GitHub)
3. **Your code pushed to GitHub**

---

## Step 1: Prepare Your Repository

### 1.1 Create a GitHub Repository

```bash
# Initialize git (if not already)
cd tarlac-tourism
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Tarlac Tourism application"

# Add remote (replace with your GitHub repo URL)
git remote add origin https://github.com/YOUR_USERNAME/tarlac-tourism.git

# Push to GitHub
git push -u origin main
```

### 1.2 Create Procfile for Backend

```bash
echo "web: node server.js" > backend/Procfile
```

### 1.3 Update Backend package.json

Add this script to `backend/package.json`:
```json
"scripts": {
  "start": "node server.js",
  "dev": "nodemon server.js",
  "railway:build": "cd ../frontend && npm install && npm run build"
}
```

---

## Step 2: Deploy Backend to Railway

### 2.1 Create Backend Service

1. Go to https://railway.app
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your `tarlac-tourism` repository
5. Select **"Add variables"** and configure:

### 2.2 Configure Backend Environment Variables

In Railway dashboard, add these variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `PORT` | `5000` | Server port (Railway auto-assigns) |
| `MONGODB_URI` | `mongodb://mongodb:27017/tarlac_tourism` | Will be updated after adding MongoDB |
| `JWT_SECRET` | `your_super_secret_key_change_this` | Generate a strong secret |
| `JWT_EXPIRE` | `7d` | JWT token expiration |
| `NODE_ENV` | `production` | Environment mode |
| `NIXPACKS_NODE_VERSION` | `18` | Node.js version |

### 2.3 Add MongoDB to Backend Service

1. In your Railway project, click **"New"**
2. Select **"Database"** → **"Add MongoDB"**
3. Railway will create a MongoDB instance
4. Click on the MongoDB service
5. Copy the **Connection URL**
6. Go back to your backend service
7. Update `MONGODB_URI` with the copied connection URL

### 2.4 Configure Root Directory

1. In backend service settings
2. Set **Root Directory** to `/backend`
3. This tells Railway to deploy from the backend folder

### 2.5 Deploy Backend

1. Railway will automatically deploy when you push to GitHub
2. Or click **"Deploy"** manually
3. Wait for deployment to complete
4. Note your backend URL (e.g., `https://tarlac-tourism-backend.up.railway.app`)

---

## Step 3: Deploy Frontend to Railway

### 3.1 Create Frontend Service

1. In the same Railway project, click **"New"**
2. Select **"Deploy from GitHub repo"**
3. Choose the same `tarlac-tourism` repository
4. Configure the service:

### 3.2 Configure Frontend Environment Variables

| Variable | Value | Description |
|----------|-------|-------------|
| `VITE_API_URL` | `https://your-backend-url.up.railway.app/api` | Your backend API URL |
| `NIXPACKS_NODE_VERSION` | `18` | Node.js version |

### 3.3 Configure Root Directory

1. In frontend service settings
2. Set **Root Directory** to `/frontend`
3. This tells Railway to deploy from the frontend folder

### 3.4 Configure Build Settings

1. **Build Command**: `npm run build`
2. **Output Directory**: `dist`
3. **Install Command**: `npm install`

### 3.5 Deploy Frontend

1. Railway will automatically deploy
2. Wait for deployment to complete
3. Note your frontend URL (e.g., `https://tarlac-tourism-frontend.up.railway.app`)

---

## Step 4: Update Frontend API Configuration

### 4.1 Update API Base URL

Edit `frontend/src/services/api.js`:

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
```

### 4.2 Redeploy Frontend

After updating, push changes to GitHub:
```bash
git add .
git commit -m "Update API configuration for Railway"
git push
```

Railway will automatically redeploy.

---

## Step 5: Create Admin Account

### 5.1 Using Railway CLI (Recommended)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Link to your project
railway link

# Run the seed command
railway run curl -X POST https://your-backend-url.up.railway.app/api/auth/seed
```

### 5.2 Using curl

```bash
curl -X POST https://your-backend-url.up.railway.app/api/auth/seed
```

### 5.3 Using Browser

Visit: `https://your-backend-url.up.railway.app/api/auth/seed`

---

## Step 6: Custom Domain (Optional)

### 6.1 Add Custom Domain to Frontend

1. In Railway frontend service
2. Go to **Settings** → **Domains**
3. Click **"Custom Domain"**
4. Enter your domain (e.g., `tarlac-tourism.gov.ph`)
5. Add the CNAME record to your DNS:
   ```
   CNAME tarlac-tourism.gov.ph → your-frontend-url.up.railway.app
   ```

### 6.2 Add Custom Domain to Backend

1. In Railway backend service
2. Go to **Settings** → **Domains**
3. Click **"Custom Domain"**
4. Enter your API domain (e.g., `api.tarlac-tourism.gov.ph`)
5. Add the CNAME record to your DNS:
   ```
   CNAME api.tarlac-tourism.gov.ph → your-backend-url.up.railway.app
   ```

### 6.3 Update Frontend Environment

Update `VITE_API_URL` in Railway:
```
VITE_API_URL=https://api.tarlac-tourism.gov.ph/api
```

---

## Step 7: Verify Deployment

### 7.1 Check Backend

```bash
# Test API health
curl https://your-backend-url.up.railway.app/api/auth/me

# Should return 401 (Unauthorized) - this is expected
```

### 7.2 Check Frontend

1. Visit your frontend URL
2. You should see the login page
3. Login with:
   - **Email**: admin@tarlac.gov.ph
   - **Password**: Admin@2026

### 7.3 Test Features

- [ ] Login works
- [ ] Dashboard loads
- [ ] Can create records
- [ ] Can upload images
- [ ] PDF export works
- [ ] User management works (admin only)

---

## 🔧 Railway-Specific Configuration Files

### Procfile (Backend)
```
web: node server.js
```

### railway.json (Optional)
Create `backend/railway.json`:
```json
{
  "$schema": "https://railway.com/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "node server.js",
    "healthcheckPath": "/api/health",
    "healthcheckTimeout": 100,
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 10
  }
}
```

---

## 💰 Railway Pricing

### Free Tier
- **$5 credit** per month
- **500 hours** of usage
- **1GB RAM** per service
- **1GB storage** for databases

### Paid Plans
- **Pro**: $20/month - Unlimited usage
- **Team**: $20/user/month - Collaboration features

### Cost Estimation
For Tarlac Tourism:
- **Backend**: ~$3-5/month
- **Frontend**: ~$1-2/month
- **MongoDB**: ~$2-3/month
- **Total**: ~$6-10/month

---

## 🛠️ Troubleshooting

### Deployment Fails

**Check logs:**
1. Go to Railway dashboard
2. Click on the service
3. View **"Deployments"** tab
4. Check **"Build Logs"** and **"Deploy Logs"**

**Common issues:**
- Missing environment variables
- Wrong root directory
- Build command errors

### MongoDB Connection Failed

**Solution:**
1. Verify `MONGODB_URI` is correct
2. Check MongoDB service is running
3. Ensure network access is configured

### Frontend Can't Reach Backend

**Solution:**
1. Verify `VITE_API_URL` is correct
2. Check CORS configuration in backend
3. Ensure backend is deployed and running

### Build Takes Too Long

**Solution:**
1. Check `package-lock.json` exists
2. Use `npm ci` instead of `npm install`
3. Optimize dependencies

### Out of Memory

**Solution:**
1. Upgrade to Pro plan
2. Optimize application code
3. Reduce bundle size

---

## 📊 Monitoring

### Railway Dashboard
- View real-time logs
- Monitor resource usage
- Track deployments
- Manage environment variables

### Health Checks
Add to `backend/server.js`:
```javascript
app.get('/api/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

---

## 🔄 Continuous Deployment

Railway automatically deploys when you push to GitHub:

```bash
# Make changes
git add .
git commit -m "Update feature"
git push

# Railway will automatically:
# 1. Detect changes
# 2. Build application
# 3. Deploy to production
# 4. Update URLs
```

---

## 🔐 Security Checklist

- [ ] Changed default admin password
- [ ] Strong `JWT_SECRET` set
- [ ] MongoDB authentication enabled
- [ ] CORS configured properly
- [ ] Environment variables secured
- [ ] HTTPS enabled (automatic on Railway)
- [ ] Regular backups configured

---

## 📞 Support

### Railway Support
- **Documentation**: https://docs.railway.app
- **Discord**: https://discord.gg/railway
- **GitHub**: https://github.com/railwayapp

### Application Issues
- Check Railway logs
- Review [DEPLOYMENT.md](DEPLOYMENT.md) troubleshooting section
- Test API endpoints with Postman/curl

---

## 🎉 Success!

Your Tarlac Tourism application is now live on Railway!

**Access your application:**
- **Frontend**: https://your-frontend-url.up.railway.app
- **Backend API**: https://your-backend-url.up.railway.app

**Default Login:**
- **Email**: admin@tarlac.gov.ph
- **Password**: Admin@2026

⚠️ **Remember to change the password after first login!**

---

*Last Updated: April 2026*
