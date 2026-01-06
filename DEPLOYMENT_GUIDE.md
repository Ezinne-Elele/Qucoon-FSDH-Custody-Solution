# Deployment Guide - FSDH Custody Solution

## Overview

This application consists of:
- **Frontend**: React apps (staff-portal, client-portal)
- **Backend**: Node.js microservices architecture

## Recommended Deployment Strategy

**Frontend on Vercel + Backend on Render** (Cheapest & Simplest)

---

## Part 1: Backend Deployment on Render

### Prerequisites
- GitHub account
- MongoDB Atlas account (free tier available)
- Render account (free tier available)

### Step 1: Prepare MongoDB Atlas

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas/register
   - Sign up (free tier available)

2. **Create Cluster**
   - Click "Build a Database"
   - Select **FREE** (M0 Sandbox)
   - Choose region closest to you
   - Click "Create"

3. **Create Database User**
   - Go to "Database Access" → "Add New Database User"
   - Username: `fsdh_user`
   - Password: Generate secure password (save it!)
   - Database User Privileges: "Read and write to any database"
   - Click "Add User"

4. **Network Access**
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Database" → Click "Connect"
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<username>` and `<password>` with your credentials
   - Add database name: `/fsdh_custody?retryWrites=true&w=majority`
   
   Example:
   ```
   mongodb+srv://fsdh_user:yourpassword@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
   ```

### Step 2: Deploy Backend to Render

1. **Create Render Account**
   - Go to https://render.com
   - Sign up with GitHub (recommended for easy repo connection)

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository containing this project

3. **Configure Service**
   - **Name**: `fsdh-custody-backend`
   - **Region**: Choose closest to you
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run install:services`
   - **Start Command**: `npm run start:all`
   - **Plan**: 
     - `Free` - Sleeps after 15 min inactivity (good for demos)
     - `Starter` ($7/month) - Always-on (recommended for production)

4. **Set Environment Variables**
   
   Click "Environment" tab and add:
   
   ```
   NODE_ENV=production
   MONGO_URI=mongodb+srv://fsdh_user:yourpassword@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
   JWT_SECRET=your-random-secret-key-minimum-32-characters-long
   ENCRYPTION_KEY=your-32-character-encryption-key-exactly
   LOG_LEVEL=info
   ```
   
   **Generate Secrets:**
   ```bash
   # Generate JWT_SECRET (32+ characters)
   openssl rand -base64 32
   
   # Generate ENCRYPTION_KEY (exactly 32 characters)
   openssl rand -hex 16
   ```
   
   **Important**: 
   - Replace `MONGO_URI` with your actual MongoDB connection string
   - Replace `JWT_SECRET` with generated secret
   - Replace `ENCRYPTION_KEY` with generated 32-character key

5. **Deploy**
   - Click "Create Web Service"
   - Render will automatically:
     - Clone your repository
     - Install dependencies
     - Build the application
     - Start all services
   - Wait for deployment (~5-10 minutes)
   - You'll see logs in real-time

6. **Get Your Backend URL**
   - After successful deployment, Render provides a URL:
     `https://fsdh-custody-backend.onrender.com`
   - Copy this URL - you'll need it for frontend configuration

### Step 3: Seed Database

After first deployment, populate the database with dummy data:

1. **Open Render Shell**
   - Go to Render dashboard → Your service → "Shell" tab
   - Or use Render CLI:
     ```bash
     render shell fsdh-custody-backend
     ```

2. **Run Seed Script**
   ```bash
   npm run seed
   ```
   
   This creates:
   - Users (admin, maker, checker, etc.)
   - Clients
   - Counterparties
   - Instruments
   - Trades
   - Instructions (pending approvals)
   - Account closure requests
   - Exceptions
   - And more...

3. **Verify Seeding**
   - Check logs for "Database seeding completed successfully!"
   - Test API: `curl https://your-backend.onrender.com/health`

### Step 4: Test Backend API

```bash
# Health check
curl https://your-backend.onrender.com/health

# Login test
curl -X POST https://your-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
```

---

## Part 2: Frontend Deployment on Vercel

### Step 1: Deploy Staff Portal

1. **Install Vercel CLI** (if not installed)
   ```bash
   npm i -g vercel
   ```

2. **Deploy Staff Portal**
   ```bash
   cd staff-portal
   vercel
   ```
   
   Follow prompts:
   - Link to existing project? `N` (first time)
   - Project name: `fsdh-staff-portal` (or your choice)
   - Directory: `./` (current directory)
   - Override settings? `N`

3. **Set Environment Variable**
   ```bash
   vercel env add VITE_API_URL
   ```
   - When prompted, enter: `https://your-backend.onrender.com`
   - Select environments: `Production`, `Preview`, `Development`
   
   Or via Vercel Dashboard:
   - Go to your project → Settings → Environment Variables
   - Add: `VITE_API_URL` = `https://your-backend.onrender.com`

4. **Redeploy** (to apply environment variable)
   ```bash
   vercel --prod
   ```

### Step 2: Deploy Client Portal

1. **Deploy Client Portal**
   ```bash
   cd ../client-portal
   vercel
   ```
   
   Follow prompts:
   - Link to existing project? `N`
   - Project name: `fsdh-client-portal`
   - Directory: `./`
   - Override settings? `N`

2. **Set Environment Variable**
   ```bash
   vercel env add VITE_API_URL
   ```
   - Enter: `https://your-backend.onrender.com`
   - Select all environments

3. **Redeploy**
   ```bash
   vercel --prod
   ```

### Step 3: Get Frontend URLs

After deployment, Vercel provides URLs:
- Staff Portal: `https://fsdh-staff-portal.vercel.app`
- Client Portal: `https://fsdh-client-portal.vercel.app`

---

## Part 3: Testing & Verification

### Test Backend
```bash
# Health check
curl https://your-backend.onrender.com/health

# Login
curl -X POST https://your-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
```

### Test Frontend
1. Open staff portal URL in browser
2. Login with: `admin@fsdh.com` / `Admin123!`
3. Verify all features work:
   - Dashboard loads
   - Authorization Queue shows pending items
   - Trade Operations works
   - Users can be viewed/managed
   - Exceptions display correctly

---

## Troubleshooting

### Backend Issues

**Services Not Starting**
- Check Render logs: Dashboard → Service → "Logs"
- Verify all environment variables are set correctly
- Check MongoDB connection string format
- Ensure MongoDB Atlas allows Render IPs (0.0.0.0/0)

**Database Connection Failed**
- Verify `MONGO_URI` is correct
- Check MongoDB Atlas Network Access settings
- Ensure database user has correct permissions
- Test connection string locally first

**Build Failures**
- Check Node.js version (should be 20+)
- Verify all dependencies install correctly
- Check `install:services` script completes
- Review build logs for specific errors

**Port Issues**
- Render automatically sets `PORT` environment variable
- Gateway uses `PORT` or `GATEWAY_PORT`
- Other services use default ports (3001-3006) on localhost

### Frontend Issues

**API Calls Failing**
- Verify `VITE_API_URL` is set correctly
- Check backend URL is accessible
- Ensure CORS is enabled on backend
- Check browser console for errors

**Authentication Issues**
- Verify backend is running
- Check JWT_SECRET matches backend
- Clear browser localStorage and try again

**Environment Variables Not Working**
- Redeploy after adding environment variables
- Use `vercel --prod` to force production deployment
- Check Vercel dashboard → Settings → Environment Variables

---

## Cost Breakdown

### Free Tier (Demo/Testing)
- **Render**: Free (750 hours/month, sleeps after 15 min)
- **Vercel**: Free (generous limits)
- **MongoDB Atlas**: Free (512MB storage)
- **Total**: $0/month

### Production (Always-On)
- **Render Starter**: $7/month (always-on, 1GB RAM, 1 vCPU)
- **Vercel**: Free
- **MongoDB Atlas**: Free (or $9/month for M10 cluster)
- **Total**: $7-16/month

---

## Environment Variables Reference

### Backend (Render)
```
NODE_ENV=production
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/fsdh_custody?retryWrites=true&w=majority
JWT_SECRET=your-secret-key-minimum-32-characters
ENCRYPTION_KEY=your-exactly-32-character-key
LOG_LEVEL=info
```

### Frontend (Vercel)
```
VITE_API_URL=https://your-backend.onrender.com
```

---

## Default User Credentials

After seeding, use these credentials:

| Email | Password | Role | Permissions |
|-------|----------|------|-------------|
| admin@fsdh.com | Admin123! | admin | All permissions |
| maker@fsdh.com | Maker123! | maker | Create trades |
| checker@fsdh.com | Checker123! | checker | Approve instructions |
| ezinne.elele@fsdh.com | Ezinne123! | checker | Approve instructions |
| aliu.muibi@fsdh.com | Aliu123! | maker | Create trades |

---

## Next Steps

1. ✅ Deploy backend to Render
2. ✅ Seed database
3. ✅ Deploy frontend to Vercel
4. ✅ Test all features
5. ✅ Share links with stakeholders

## Support

For issues:
1. Check Render logs: Dashboard → Service → Logs
2. Check Vercel logs: Dashboard → Project → Deployments → Logs
3. Verify environment variables are set correctly
4. Test API endpoints directly with curl

---

## Alternative: Railway Deployment

If you prefer Railway over Render, see `backend/railway.json` for configuration.
Railway uses similar setup but with usage-based pricing (~$5-10/month).
