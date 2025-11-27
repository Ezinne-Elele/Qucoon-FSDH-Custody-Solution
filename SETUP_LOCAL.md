# Local Setup Guide - Step by Step

Quick guide to get the Custody Core Solution running locally.

## Prerequisites Check

```bash
# Check Node.js version (should be v20+)
node --version

# Check npm version
npm --version

# Check Git
git --version
```

## Step 1: MongoDB Atlas Setup (5 minutes)

1. **Create Account**
   - Visit: https://www.mongodb.com/cloud/atlas/register
   - Sign up (free tier available)

2. **Create Cluster**
   - Click "Build a Database"
   - Select **FREE** (M0 Sandbox)
   - Choose region (closest to you)
   - Click "Create"

3. **Create Database User**
   - Go to "Database Access"
   - Click "Add New Database User"
   - Username: `fsdh_user`
   - Password: Generate secure password (save it!)
   - Click "Add User"

4. **Network Access**
   - Go to "Network Access"
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

5. **Get Connection String**
   - Go to "Database" → Click "Connect"
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<username>` and `<password>`
   - Add database name: `/fsdh_custody?retryWrites=true&w=majority`
   
   Example:
   ```
   mongodb+srv://fsdh_user:YourPassword@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
   ```

## Step 2: Clone/Setup Project

```bash
# If you have the project already
cd /path/to/Qucoon-FSDH-Custody-Solution

# Install root dependencies
npm install

# Install all service dependencies
npm run install:services
```

## Step 3: Configure Environment

```bash
# Create .env file
cp .env.example .env
```

Edit `.env` file:

```env
# MongoDB Connection (from Step 1)
MONGO_URI=mongodb+srv://fsdh_user:YourPassword@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority

# JWT Secret (generate a random string, min 32 chars)
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars-long

# Encryption Key (exactly 32 characters)
ENCRYPTION_KEY=12345678901234567890123456789012

# Service Ports (defaults are fine)
GATEWAY_PORT=3000
TRADE_SERVICE_PORT=3001
RECONCILIATION_SERVICE_PORT=3002
CLIENT_SERVICE_PORT=3003
REPORTING_SERVICE_PORT=3004
ADMIN_SERVICE_PORT=3005
COLLATERAL_SERVICE_PORT=3006

# Logging
LOG_LEVEL=info
```

## Step 4: Seed Database

```bash
# This creates sample data
npm run seed
```

You should see:
```
Seeding users...
Seeding clients...
Seeding instruments...
...
Database seeding completed successfully!
```

## Step 5: Start Services

### Option A: Start All Services (Recommended)

```bash
npm run start:all
```

This starts all 7 services using `concurrently`.

### Option B: Start Services Individually

Open multiple terminals:

**Terminal 1:**
```bash
npm run start:gateway
```

**Terminal 2:**
```bash
npm run start:trade
```

**Terminal 3:**
```bash
npm run start:reconciliation
```

**Terminal 4:**
```bash
npm run start:client
```

**Terminal 5:**
```bash
npm run start:reporting
```

**Terminal 6:**
```bash
npm run start:admin
```

**Terminal 7:**
```bash
npm run start:collateral
```

## Step 6: Verify Services

Open browser or use curl:

```bash
# Gateway
curl http://localhost:3000/health

# Trade Service
curl http://localhost:3001/health

# Test Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
```

## Step 7: Test API Endpoints

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@fsdh.com",
    "password": "Admin123!"
  }'
```

Save the token from response.

### Get Trades (with token)
```bash
curl http://localhost:3000/api/trades \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Get Clients
```bash
curl http://localhost:3000/api/clients \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Step 8: Setup Client Portal (Optional)

```bash
# Navigate to client portal
cd client-portal

# Install dependencies
npm install

# Create .env file
cp .env.example .env
```

Edit `client-portal/.env`:
```env
VITE_CORE_API=http://localhost:3000
VITE_ENABLE_MOCKS=false
```

```bash
# Start client portal
npm run dev
```

Visit: http://localhost:5173

Login with:
- Email: `admin@fsdh.com`
- Password: `Admin123!`

## Troubleshooting

### MongoDB Connection Error

**Error**: `MongoServerError: Authentication failed`

**Solution**:
- Check username/password in connection string
- Verify database user exists in MongoDB Atlas
- Ensure IP is whitelisted

**Error**: `MongooseServerSelectionError`

**Solution**:
- Check network access in MongoDB Atlas
- Verify connection string format
- Try "Allow Access from Anywhere" temporarily

### Port Already in Use

**Error**: `EADDRINUSE: address already in use :::3000`

**Solution**:
```bash
# Find process using port
lsof -i :3000

# Kill process
kill -9 <PID>

# Or change port in .env
GATEWAY_PORT=3001
```

### Module Not Found

**Error**: `Cannot find module 'express'`

**Solution**:
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
npm run install:services
```

### Services Not Starting

**Check**:
1. All dependencies installed?
2. Environment variables set?
3. MongoDB connection working?
4. Ports available?

**View logs**:
- Check terminal output
- Check `logs/` directory if created

## Default Users (After Seeding)

| Email | Password | Role |
|-------|----------|------|
| admin@fsdh.com | Admin123! | admin |
| maker@fsdh.com | Maker123! | maker |
| checker@fsdh.com | Checker123! | checker |

## Next Steps

1. ✅ Services running locally
2. ✅ Test API endpoints
3. ✅ Setup Client Portal
4. ✅ Test full flow
5. 📦 Ready for deployment!

See `DEPLOYMENT_GUIDE.md` for deployment instructions.

