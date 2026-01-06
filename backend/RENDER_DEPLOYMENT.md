# Render Deployment Guide

## Quick Start

### Step 1: Create Render Account
1. Go to https://render.com
2. Sign up with GitHub (recommended)

### Step 2: Create New Web Service
1. Click "New +" → "Web Service"
2. Connect your GitHub repository
3. Select the repository
4. Configure:
   - **Name**: `fsdh-custody-backend`
   - **Region**: Choose closest to you
   - **Branch**: `main` (or your default branch)
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npm run install:services`
   - **Start Command**: `npm run start:all`
   - **Plan**: `Free` (or `Starter` for always-on)

### Step 3: Set Environment Variables

In Render dashboard, go to "Environment" tab and add:

```
NODE_ENV=production
MONGO_URI=your-mongodb-atlas-connection-string
JWT_SECRET=your-secret-key-min-32-chars
ENCRYPTION_KEY=your-32-character-encryption-key
LOG_LEVEL=info
```

**Important**: Replace placeholder values:
- `MONGO_URI`: Your MongoDB Atlas connection string
- `JWT_SECRET`: Generate a random secret (e.g., `openssl rand -base64 32`)
- `ENCRYPTION_KEY`: Exactly 32 characters (e.g., `openssl rand -hex 16`)

### Step 4: Deploy

1. Click "Save Changes"
2. Render will automatically:
   - Build the application
   - Install all dependencies
   - Start all services
3. Wait for deployment to complete (~5-10 minutes)

### Step 5: Seed Database

After first deployment, run the seed script:

1. Go to Render dashboard → Your service → "Shell"
2. Run:
   ```bash
   npm run seed
   ```
3. Wait for seeding to complete

### Step 6: Get Your Backend URL

1. After deployment, Render provides a URL like:
   `https://fsdh-custody-backend.onrender.com`
2. Copy this URL - you'll need it for frontend configuration

## Frontend Configuration

### Update Frontend Environment Variables

1. **Staff Portal** (Vercel):
   - Add environment variable: `VITE_API_URL=https://your-backend-url.onrender.com`

2. **Client Portal** (Vercel):
   - Add environment variable: `VITE_API_URL=https://your-backend-url.onrender.com`

## Testing

After deployment, test the API:

```bash
# Health check
curl https://your-backend-url.onrender.com/health

# Login
curl -X POST https://your-backend-url.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
```

## Troubleshooting

### Services Not Starting
- Check Render logs: Dashboard → Your service → "Logs"
- Ensure all environment variables are set
- Verify MongoDB connection string is correct

### Database Connection Issues
- Check MongoDB Atlas Network Access allows Render IPs
- Verify MongoDB connection string format
- Ensure database user has correct permissions

### Port Issues
- Render automatically sets `PORT` environment variable
- Gateway uses `PORT` or `GATEWAY_PORT`
- Other services use default ports (3001-3006)

### Build Failures
- Check Node.js version (should be 20+)
- Verify all dependencies install correctly
- Check `install:services` script runs successfully

## Free Tier Limitations

- **Sleep after 15 minutes** of inactivity
- **750 hours/month** total runtime
- **First request** after sleep takes ~30 seconds to wake up

**Solution**: For production demos, upgrade to Starter plan ($7/month) for always-on service.

## Cost

- **Free Tier**: $0/month (with sleep limitations)
- **Starter Plan**: $7/month (always-on, 1GB RAM, 1 vCPU)

## Next Steps

1. Deploy frontend to Vercel
2. Update frontend environment variables
3. Test full application flow
4. Share links with stakeholders

