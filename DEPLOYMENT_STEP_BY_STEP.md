# Step-by-Step Deployment Guide
## FSDH Custody Solution - Staff & Client Portals

This guide provides two deployment options:
- **Option 1: Quick Deploy (Mock Data)** - Deploy only frontends, no backend needed ⚡
- **Option 2: Full Stack Deploy** - Deploy everything including backend services

---

## 🚀 Option 1: Quick Deploy (Recommended for Demo)

Since both portals now use mock data, you can deploy them independently without any backend services. This is the fastest and cheapest option.

### Prerequisites
- GitHub account
- Vercel account (free) - for frontend hosting
- Git installed on your computer

---

## Step 1: Prepare Your Code

### 1.1 Push to GitHub

If you haven't already, push your code to GitHub:

```bash
# Navigate to your project directory
cd "/Users/zinnymay/Documents/CAREER/QUCOON/PROJECTS/CONSULTING /FSDH/Qucoon-FSDH-Custody-Solution"

# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - Ready for deployment"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

**Note:** Make sure to create a `.gitignore` file if you don't have one:

```bash
# .gitignore
node_modules/
.env
.DS_Store
dist/
build/
*.log
```

---

## Step 2: Deploy Staff Portal to Vercel

### 2.1 Create Vercel Account

1. Go to [https://vercel.com](https://vercel.com)
2. Click **"Sign Up"**
3. Sign up with your **GitHub account** (recommended for easy deployment)

### 2.2 Deploy Staff Portal

1. After logging in, click **"Add New..."** → **"Project"**
2. Import your GitHub repository
3. **Configure the project:**
   - **Framework Preset:** `Vite`
   - **Root Directory:** `staff-portal` (click "Edit" and set this)
   - **Build Command:** `npm run build` (auto-detected)
   - **Output Directory:** `dist` (auto-detected)
   - **Install Command:** `npm install` (auto-detected)

4. **Environment Variables:** (Click "Environment Variables")
   - You can skip this for now since we're using mock data
   - If you want to add later:
     ```
     VITE_API_URL=https://your-backend-url.com
     ```

5. Click **"Deploy"**
6. Wait 2-3 minutes for deployment
7. You'll get a URL like: `https://your-staff-portal.vercel.app`

### 2.3 Test Staff Portal

1. Visit your deployed URL
2. Try logging in with:
   - **Email:** `admin@fsdh.com`
   - **Password:** `admin123`
3. Verify all features work

---

## Step 3: Deploy Client Portal to Vercel

### 3.1 Create Second Project

1. In Vercel dashboard, click **"Add New..."** → **"Project"**
2. Import the **same GitHub repository**
3. **Configure the project:**
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client-portal` (click "Edit" and set this)
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

4. **Environment Variables:** (Optional)
   ```
   VITE_CORE_API=https://your-backend-url.com
   ```

5. Click **"Deploy"**
6. Wait 2-3 minutes
7. You'll get a URL like: `https://your-client-portal.vercel.app`

### 3.2 Test Client Portal

1. Visit your deployed URL
2. Try logging in with:
   - **Email:** `client@example.com`
   - **Password:** `client123`
3. Verify all features work

---

## Step 4: Share Your Links

You now have two live URLs:
- **Staff Portal:** `https://your-staff-portal.vercel.app`
- **Client Portal:** `https://your-client-portal.vercel.app`

Share these links with anyone who needs access!

---

## 🎯 Option 2: Full Stack Deployment

If you want to deploy the backend services as well (for production use or to connect real APIs), follow these steps.

---

## Step 1: Set Up MongoDB Atlas

### 1.1 Create MongoDB Atlas Account

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click **"Try Free"** or **"Sign Up"**
3. Create your account (free tier available)

### 1.2 Create a Cluster

1. After login, click **"Build a Database"**
2. Choose **FREE** tier (M0 Sandbox)
3. Select cloud provider: **AWS**
4. Choose a region (e.g., `us-east-1`)
5. Click **"Create Cluster"**
6. Wait 3-5 minutes

### 1.3 Create Database User

1. Go to **"Database Access"** in left sidebar
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Enter username: `fsdh_admin`
5. Generate a secure password (save it!)
6. Set privileges to **"Atlas Admin"**
7. Click **"Add User"**

### 1.4 Configure Network Access

1. Go to **"Network Access"** in left sidebar
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (0.0.0.0/0)
   - **Note:** For production, use specific IPs
4. Click **"Confirm"**

### 1.5 Get Connection String

1. Go to **"Database"** in left sidebar
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Select **"Node.js"** and version **"5.5 or later"**
5. Copy the connection string
6. Replace `<username>` and `<password>` with your credentials
7. Add database name: `fsdh_custody`

**Example:**
```
mongodb+srv://fsdh_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
```

**Save this - you'll need it!**

---

## Step 2: Deploy Backend to Render

### 2.1 Create Render Account

1. Go to [https://render.com](https://render.com)
2. Click **"Get Started for Free"**
3. Sign up with **GitHub** (recommended)

### 2.2 Deploy API Gateway

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repository
3. Select your repository
4. **Configure Service:**
   - **Name:** `fsdh-gateway`
   - **Environment:** `Node`
   - **Region:** Choose closest to you
   - **Branch:** `main`
   - **Root Directory:** `services/gateway`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free

5. **Environment Variables:**
   Click **"Environment"** and add:
   ```
   MONGO_URI=mongodb+srv://fsdh_admin:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long-change-this
   ENCRYPTION_KEY=your-32-character-encryption-key-here
   NODE_ENV=production
   PORT=10000
   TRADE_SERVICE_PORT=10001
   RECONCILIATION_SERVICE_PORT=10002
   CLIENT_SERVICE_PORT=10003
   REPORTING_SERVICE_PORT=10004
   ADMIN_SERVICE_PORT=10005
   COLLATERAL_SERVICE_PORT=10006
   ```

6. Click **"Create Web Service"**
7. Wait 5-10 minutes for deployment
8. Copy the service URL: `https://fsdh-gateway.onrender.com`

### 2.3 Deploy Other Services (Optional)

**Note:** Render free tier allows only 1 web service. For multiple services, you can:

**Option A:** Deploy all services to Railway (allows multiple services on free tier)
**Option B:** Combine services into one (simpler for demo)

If using Railway:
1. Go to [https://railway.app](https://railway.app)
2. Sign up with GitHub
3. Create new project
4. Add each service as a separate service
5. Configure environment variables for each

---

## Step 3: Update Frontend Environment Variables

### 3.1 Update Staff Portal

1. Go to Vercel dashboard
2. Select your staff portal project
3. Go to **"Settings"** → **"Environment Variables"**
4. Add:
   ```
   VITE_API_URL=https://fsdh-gateway.onrender.com
   ```
5. Redeploy (Vercel will auto-redeploy)

### 3.2 Update Client Portal

1. Go to Vercel dashboard
2. Select your client portal project
3. Go to **"Settings"** → **"Environment Variables"**
4. Add:
   ```
   VITE_CORE_API=https://fsdh-gateway.onrender.com
   ```
5. Redeploy

---

## Step 4: Seed Database

### 4.1 Seed Locally (Recommended)

1. Update your local `.env` file with MongoDB connection string
2. Run:
   ```bash
   npm run seed
   ```
3. This creates sample users, clients, trades, etc.

### 4.2 Verify Data

1. Go to MongoDB Atlas dashboard
2. Click **"Browse Collections"**
3. Verify collections are created (users, clients, trades, etc.)

---

## Step 5: Test Full Stack

1. **Test Backend:**
   ```bash
   curl https://fsdh-gateway.onrender.com/health
   ```

2. **Test Login:**
   - Visit staff portal
   - Login with seeded credentials
   - Verify API calls work (check browser DevTools → Network)

3. **Test Client Portal:**
   - Visit client portal
   - Login with client credentials
   - Verify data loads from backend

---

## 📋 Deployment Checklist

### Quick Deploy (Mock Data)
- [ ] Code pushed to GitHub
- [ ] Vercel account created
- [ ] Staff portal deployed
- [ ] Client portal deployed
- [ ] Both portals tested
- [ ] Links shared

### Full Stack Deploy
- [ ] MongoDB Atlas cluster created
- [ ] Database user created
- [ ] Network access configured
- [ ] Connection string obtained
- [ ] Render/Railway account created
- [ ] Backend services deployed
- [ ] Environment variables set
- [ ] Database seeded
- [ ] Frontend environment variables updated
- [ ] End-to-end testing completed

---

## 💰 Cost Summary

### Option 1: Quick Deploy (Mock Data)
- **Vercel:** Free (unlimited deployments, 100GB bandwidth)
- **Total:** $0/month

### Option 2: Full Stack
- **MongoDB Atlas:** Free (512MB storage)
- **Render:** Free (750 hours/month, 1 web service)
- **Vercel:** Free (unlimited deployments)
- **Total:** $0/month (for demo/development)

---

## 🔧 Troubleshooting

### Frontend Issues

**Build fails:**
- Check Node.js version (should be 18+)
- Verify all dependencies in `package.json`
- Check build logs in Vercel dashboard

**Page shows blank:**
- Check browser console for errors
- Verify routing is configured correctly
- Check if `index.html` exists

**API calls fail:**
- Verify environment variables are set
- Check CORS settings (if using backend)
- Verify backend URL is correct

### Backend Issues

**Service won't start:**
- Check environment variables
- Verify MongoDB connection string
- Check logs in Render/Railway dashboard

**MongoDB connection errors:**
- Verify IP is whitelisted (0.0.0.0/0 for Render)
- Check username/password
- Ensure database name is correct

**Port conflicts:**
- Render/Railway assigns ports automatically
- Use `process.env.PORT` in your code

---

## 🎉 Next Steps

1. **Custom Domains:** Add custom domains in Vercel settings
2. **SSL:** Automatically handled by Vercel
3. **Monitoring:** Set up error tracking (Sentry, etc.)
4. **CI/CD:** Automatic deployments on git push (already enabled)

---

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Review deployment logs in Vercel/Render dashboards
3. Verify all environment variables are set correctly
4. Ensure MongoDB Atlas network access is configured

---

## 🚀 Quick Start Commands

```bash
# Option 1: Just deploy frontends (no backend needed)
# 1. Push to GitHub
git push origin main

# 2. Deploy via Vercel dashboard (see steps above)

# Option 2: Full stack
# 1. Set up MongoDB Atlas (see steps above)
# 2. Deploy backend to Render (see steps above)
# 3. Update frontend env vars in Vercel
# 4. Seed database: npm run seed
```

---

**Congratulations!** Your application is now live and accessible to anyone with the links! 🎊

