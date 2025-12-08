# Deployment Guide

## Overview

This application consists of:
- **Frontend**: React apps (staff-portal, client-portal)
- **Backend**: Node.js microservices architecture

## Recommended Deployment Strategy

### Option 1: Frontend on Vercel + Backend on Railway (Recommended)

#### Frontend (Vercel)
1. **Deploy Staff Portal:**
   ```bash
   cd staff-portal
   vercel
   ```
   - Vercel will auto-detect React/Vite
   - Set environment variable: `VITE_API_URL=https://your-railway-backend.railway.app`

2. **Deploy Client Portal:**
   ```bash
   cd client-portal
   vercel
   ```
   - Set environment variable: `VITE_API_URL=https://your-railway-backend.railway.app`

#### Backend (Railway)
1. **Connect Railway to your GitHub repo**
2. **Set Environment Variables:**
   - `MONGO_URI` - Your MongoDB Atlas connection string
   - `JWT_SECRET` - Random secret for JWT tokens
   - `PORT` - Railway will set this automatically
   - `MOCK_INTEGRATIONS_URL` - Set to your mock-integrations-service URL (if deployed separately)

3. **Railway will use `railway.json` config:**
   - Builds all services
   - Starts the gateway service
   - Gateway proxies to other services

4. **Run seed script after deployment:**
   ```bash
   railway run npm run seed
   ```

### Option 2: Frontend on Vercel + Backend on Render

#### Backend (Render)
1. Create a new **Web Service**
2. **Build Command:** `npm install && npm run install:services`
3. **Start Command:** `cd services/gateway && npm start`
4. **Environment Variables:** Same as Railway
5. **Health Check Path:** `/health` (if you add one)

### Option 3: Everything on Railway

Railway can host both frontend and backend:
1. Deploy backend as above
2. Create separate service for frontend:
   - Build: `npm install && npm run build`
   - Start: `npm run preview` (for Vite) or serve static files

## Environment Variables

### Frontend (Vercel)
- `VITE_API_URL` - Backend API URL (e.g., `https://your-backend.railway.app`)

### Backend (Railway/Render)
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT tokens
- `NODE_ENV` - `production`
- `MOCK_INTEGRATIONS_URL` - URL for mock integrations service (if separate)

## Important Notes

1. **CORS**: Ensure backend allows requests from your Vercel frontend domain
2. **MongoDB**: Use MongoDB Atlas (free tier available)
3. **Seeding**: Run `npm run seed` after backend deployment to populate dummy data
4. **Mock Data**: Frontend has fallback mock data, but full functionality requires backend

## Quick Start (Railway + Vercel)

### Backend:
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login
railway login

# Initialize project
railway init

# Link to existing project or create new
railway link

# Set environment variables
railway variables set MONGO_URI="your-mongodb-uri"
railway variables set JWT_SECRET="your-secret-key"

# Deploy
railway up

# Seed database
railway run npm run seed
```

### Frontend:
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy staff portal
cd staff-portal
vercel

# Set environment variable
vercel env add VITE_API_URL

# Deploy client portal
cd ../client-portal
vercel
```

## Cost Estimate

- **Vercel**: Free tier (generous limits)
- **Railway**: $5/month starter plan (or free trial)
- **Render**: Free tier available (with limitations)
- **MongoDB Atlas**: Free tier (512MB)

**Total**: ~$5-10/month for full deployment

