# Deployment Guide - FSDH Custody Solution

Complete guide for deploying the Custody Core Solution and Client Portal using free hosting services.

## Table of Contents

1. [MongoDB Atlas Setup](#mongodb-atlas-setup)
2. [Local Development Setup](#local-development-setup)
3. [Free Hosting Options](#free-hosting-options)
4. [Deploying Custody Core Solution](#deploying-custody-core-solution)
5. [Deploying Client Portal](#deploying-client-portal)
6. [Environment Variables](#environment-variables)
7. [Testing Deployment](#testing-deployment)

---

## MongoDB Atlas Setup

### Step 1: Create MongoDB Atlas Account

1. Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Click "Try Free" or "Sign Up"
3. Create your account (free tier available)

### Step 2: Create a Cluster

1. After login, click "Build a Database"
2. Choose **FREE** tier (M0 Sandbox)
3. Select a cloud provider (AWS recommended)
4. Choose a region closest to you (e.g., `us-east-1`)
5. Click "Create Cluster"
6. Wait 3-5 minutes for cluster creation

### Step 3: Create Database User

1. Go to "Database Access" in left sidebar
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Enter username (e.g., `fsdh_admin`)
5. Generate a secure password (save it!)
6. Set user privileges to "Atlas Admin" (for demo)
7. Click "Add User"

### Step 4: Configure Network Access

1. Go to "Network Access" in left sidebar
2. Click "Add IP Address"
3. For development: Click "Allow Access from Anywhere" (0.0.0.0/0)
   - **Note**: For production, use specific IPs
4. Click "Confirm"

### Step 5: Get Connection String

1. Go to "Database" in left sidebar
2. Click "Connect" on your cluster
3. Choose "Connect your application"
4. Select "Node.js" and version "5.5 or later"
5. Copy the connection string
   - It looks like: `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Replace `<username>` and `<password>` with your database user credentials
7. Add database name: `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority`

**Save this connection string - you'll need it for deployment!**

---

## Local Development Setup

### Prerequisites

- Node.js v20+ installed
- npm or yarn
- Git

### Step 1: Install Dependencies

```bash
# In the root directory
npm install
npm run install:services
```

### Step 2: Configure Environment

```bash
# Copy example env file
cp .env.example .env
```

Edit `.env` and set:
```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
ENCRYPTION_KEY=your-32-character-encryption-key-here
```

### Step 3: Seed Database

```bash
npm run seed
```

This creates sample data (users, clients, trades, etc.)

### Step 4: Start Services Locally

```bash
# Start all services
npm run start:all
```

Or start individually:
```bash
npm run start:gateway      # Port 3000
npm run start:trade        # Port 3001
npm run start:reconciliation # Port 3002
npm run start:client       # Port 3003
npm run start:reporting    # Port 3004
npm run start:admin        # Port 3005
npm run start:collateral   # Port 3006
```

### Step 5: Test Locally

- API Gateway: http://localhost:3000/health
- Trade Service: http://localhost:3001/health
- Test login: POST http://localhost:3000/api/auth/login

---

## Free Hosting Options

### Option 1: Render (Recommended) ⭐

**Pros:**
- Free tier with 750 hours/month
- Automatic SSL
- Easy environment variable management
- Supports multiple services
- Free PostgreSQL (but we use MongoDB Atlas)

**Cons:**
- Services sleep after 15 min inactivity (free tier)
- Cold start delay (~30 seconds)

**Best for:** Backend microservices

### Option 2: Railway

**Pros:**
- $5 free credit monthly
- Fast deployments
- Good for microservices
- Easy MongoDB integration

**Cons:**
- Limited free tier
- Credit-based pricing

**Best for:** Backend services

### Option 3: Fly.io

**Pros:**
- Generous free tier
- Global edge deployment
- Good performance

**Cons:**
- More complex setup
- Requires Docker knowledge

**Best for:** Advanced users

### Option 4: Vercel (Frontend Only)

**Pros:**
- Excellent for React apps
- Automatic deployments
- Free SSL
- Global CDN

**Cons:**
- Serverless functions only (not for long-running services)

**Best for:** Client Portal frontend

---

## Deploying Custody Core Solution

### Using Render (Recommended)

#### Step 1: Prepare for Deployment

Since Render requires each service to be deployable independently, we'll create a unified service that runs all microservices together.

Create `services/unified-server/server.js`:

```javascript
require('dotenv').config();
const { spawn } = require('child_process');
const path = require('path');

const services = [
  { name: 'gateway', port: process.env.GATEWAY_PORT || 3000 },
  { name: 'trade', port: process.env.TRADE_SERVICE_PORT || 3001 },
  { name: 'reconciliation', port: process.env.RECONCILIATION_SERVICE_PORT || 3002 },
  { name: 'client', port: process.env.CLIENT_SERVICE_PORT || 3003 },
  { name: 'reporting', port: process.env.REPORTING_SERVICE_PORT || 3004 },
  { name: 'admin', port: process.env.ADMIN_SERVICE_PORT || 3005 },
  { name: 'collateral', port: process.env.COLLATERAL_SERVICE_PORT || 3006 },
];

services.forEach(service => {
  const servicePath = path.join(__dirname, '..', `${service.name}-service`);
  const server = spawn('node', ['server.js'], {
    cwd: servicePath,
    env: { ...process.env, PORT: service.port },
    stdio: 'inherit',
  });
  
  server.on('error', (err) => {
    console.error(`Failed to start ${service.name} service:`, err);
  });
});

// Keep process alive
process.on('SIGTERM', () => {
  process.exit(0);
});
```

#### Step 2: Deploy to Render

1. **Create Render Account**
   - Go to [https://render.com](https://render.com)
   - Sign up with GitHub

2. **Create New Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository

3. **Configure Service**
   - **Name**: `fsdh-custody-core`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run install:services`
   - **Start Command**: `cd services/gateway && npm start`
   - **Plan**: Free

4. **Set Environment Variables**
   Click "Environment" and add:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
   ENCRYPTION_KEY=your-32-character-encryption-key-here
   GATEWAY_PORT=10000
   TRADE_SERVICE_PORT=10001
   RECONCILIATION_SERVICE_PORT=10002
   CLIENT_SERVICE_PORT=10003
   REPORTING_SERVICE_PORT=10004
   ADMIN_SERVICE_PORT=10005
   COLLATERAL_SERVICE_PORT=10006
   NODE_ENV=production
   ```

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Copy the service URL (e.g., `https://fsdh-custody-core.onrender.com`)

#### Step 3: Deploy Individual Services (Alternative)

For better scalability, deploy each service separately:

1. **Gateway Service**
   - Create new Web Service
   - Root Directory: `services/gateway`
   - Build: `npm install`
   - Start: `npm start`
   - Add all environment variables

2. **Repeat for each service** (trade, reconciliation, client, reporting, admin, collateral)

**Note**: Free tier allows one web service. For multiple services, consider:
- Using Railway (multiple services on free tier)
- Combining services into one (simpler for demo)

### Using Railway

1. **Sign up** at [railway.app](https://railway.app)
2. **New Project** → "Deploy from GitHub repo"
3. **Add Service** → Select your repo
4. **Configure**:
   - Root Directory: `services/gateway`
   - Build Command: `npm install`
   - Start Command: `npm start`
5. **Add Environment Variables** (same as Render)
6. **Deploy**

Railway automatically provides a public URL.

---

## Deploying Client Portal

### Using Vercel (Recommended) ⭐

#### Step 1: Prepare Client Portal

1. Ensure `client-portal` folder is ready
2. Update `.env.example` with production API URL

#### Step 2: Deploy to Vercel

**Option A: Via Vercel Dashboard**

1. Go to [https://vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click "New Project"
4. Import your repository
5. **Configure Project**:
   - **Framework Preset**: Vite
   - **Root Directory**: `client-portal`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

6. **Environment Variables**:
   ```
   VITE_CORE_API=https://your-backend-url.onrender.com
   VITE_SESSION_TIMEOUT=10
   ```

7. Click "Deploy"
8. Wait 2-3 minutes
9. Get your URL: `https://your-app.vercel.app`

**Option B: Via CLI**

```bash
cd client-portal
npm i -g vercel
vercel login
vercel
```

Follow prompts and set environment variables.

#### Step 3: Update API URL

After deployment, update `VITE_CORE_API` in Vercel dashboard to point to your deployed backend.

---

## Environment Variables

### Backend (Custody Core)

```env
# MongoDB
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
JWT_EXPIRES_IN=24h

# Encryption
ENCRYPTION_KEY=your-32-character-encryption-key-here

# Service Ports (for local dev)
GATEWAY_PORT=3000
TRADE_SERVICE_PORT=3001
RECONCILIATION_SERVICE_PORT=3002
CLIENT_SERVICE_PORT=3003
REPORTING_SERVICE_PORT=3004
ADMIN_SERVICE_PORT=3005
COLLATERAL_SERVICE_PORT=3006

# Environment
NODE_ENV=production
LOG_LEVEL=info
```

### Frontend (Client Portal)

```env
# Backend API URL
VITE_CORE_API=https://your-backend-url.onrender.com

# App Config
VITE_APP_NAME=FSDH Client Portal
VITE_SESSION_TIMEOUT=10

# Mocks (disable in production)
VITE_ENABLE_MOCKS=false
```

---

## Testing Deployment

### Test Backend

1. **Health Check**:
   ```bash
   curl https://your-backend.onrender.com/health
   ```

2. **Login Test**:
   ```bash
   curl -X POST https://your-backend.onrender.com/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
   ```

3. **Get Trades** (with token):
   ```bash
   curl https://your-backend.onrender.com/api/trades \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

### Test Frontend

1. Visit your Vercel URL
2. Try logging in
3. Check if API calls work (open browser DevTools → Network tab)
4. Test all major features

---

## Troubleshooting

### Backend Issues

**Service won't start:**
- Check environment variables are set correctly
- Verify MongoDB connection string
- Check logs in Render/Railway dashboard

**MongoDB connection errors:**
- Verify IP is whitelisted in MongoDB Atlas
- Check username/password in connection string
- Ensure database name is correct

**Port conflicts:**
- Render/Railway assigns ports automatically
- Use `process.env.PORT` in your code

### Frontend Issues

**API calls failing:**
- Verify `VITE_CORE_API` is correct
- Check CORS settings in backend
- Ensure backend is running

**Build errors:**
- Check Node.js version (v18+)
- Verify all dependencies installed
- Check build logs in Vercel

---

## Quick Deployment Checklist

### Backend
- [ ] MongoDB Atlas cluster created
- [ ] Database user created
- [ ] Network access configured
- [ ] Connection string obtained
- [ ] Render/Railway account created
- [ ] Repository connected
- [ ] Environment variables set
- [ ] Service deployed
- [ ] Health check passes

### Frontend
- [ ] Vercel account created
- [ ] Repository connected
- [ ] Build configuration set
- [ ] Environment variables set (API URL)
- [ ] Deployed successfully
- [ ] Login tested
- [ ] API integration verified

---

## Cost Summary

**Free Tier Limits:**

- **MongoDB Atlas**: 512MB storage, shared RAM
- **Render**: 750 hours/month, 1 web service
- **Vercel**: Unlimited deployments, 100GB bandwidth
- **Railway**: $5 credit/month

**Total Cost: $0/month** (for demo/development)

---

## Next Steps

1. Set up MongoDB Atlas
2. Deploy backend to Render
3. Deploy frontend to Vercel
4. Update environment variables
5. Test end-to-end
6. Seed database with sample data
7. Share URLs with team

For production, consider:
- Upgraded MongoDB Atlas (M10+)
- Paid hosting plans for better performance
- Custom domain setup
- SSL certificates
- Monitoring and logging services

