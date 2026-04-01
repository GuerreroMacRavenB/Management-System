# Railway.app Quick Start - Tarlac Tourism

## 🚀 Deploy to Railway in 5 Minutes

### Step 1: Push to GitHub
```bash
cd tarlac-tourism
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/tarlac-tourism.git
git push -u origin main
```

### Step 2: Deploy Backend
1. Go to https://railway.app → **New Project** → **Deploy from GitHub repo**
2. Select your repository
3. Set **Root Directory** to `/backend`
4. Add MongoDB: Click **New** → **Database** → **Add MongoDB**
5. Copy MongoDB connection URL to `MONGODB_URI` environment variable
6. Add environment variables:
   ```
   PORT=5000
   JWT_SECRET=your_secret_key_here
   JWT_EXPIRE=7d
   NODE_ENV=production
   ```
7. Deploy!

### Step 3: Deploy Frontend
1. In same project → **New** → **Deploy from GitHub repo**
2. Select same repository
3. Set **Root Directory** to `/frontend`
4. Add environment variable:
   ```
   VITE_API_URL=https://your-backend-url.up.railway.app/api
   ```
5. Deploy!

### Step 4: Create Admin Account
```bash
curl -X POST https://your-backend-url.up.railway.app/api/auth/seed
```

### Step 5: Access Your App
- **Frontend**: https://your-frontend-url.up.railway.app
- **Backend**: https://your-backend-url.up.railway.app

### Login Credentials
- **Email**: admin@tarlac.gov.ph
- **Password**: Admin@2026

⚠️ **Change password after first login!**

---

## 📚 Full Guide
See [RAILWAY_DEPLOYMENT.md](RAILWAY_DEPLOYMENT.md) for detailed instructions.

## 💰 Cost
- **Free tier**: $5 credit/month (enough for small apps)
- **Estimated**: ~$6-10/month for production use

## 🆘 Issues?
- Check Railway logs in dashboard
- Verify environment variables
- See [DEPLOYMENT.md](DEPLOYMENT.md) troubleshooting section
