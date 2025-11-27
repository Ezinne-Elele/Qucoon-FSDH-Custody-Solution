# Quick Deployment Guide - 10 Minutes

Fastest way to deploy the FSDH Custody Solution for free.

## Prerequisites

- GitHub account
- Email for MongoDB Atlas
- 10 minutes

---

## Step 1: MongoDB Atlas (3 minutes)

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up (free)
3. Create FREE cluster (M0 Sandbox)
4. **Database Access** → Add user:
   - Username: `fsdh_user`
   - Password: Generate & save
5. **Network Access** → Add IP → "Allow from anywhere" (0.0.0.0/0)
6. **Database** → Connect → "Connect your application"
7. Copy connection string:
   ```
   mongodb+srv://fsdh_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
   ```
   **Save this!**

---

## Step 2: Deploy Backend to Render (5 minutes)

1. **Sign up**: https://render.com (use GitHub)
2. **New +** → **Web Service**
3. **Connect GitHub** → Select your repository
4. **Configure**:
   - **Name**: `fsdh-custody-backend`
   - **Root Directory**: `services/gateway`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free
5. **Environment Variables** (click "Environment"):
   ```
   MONGO_URI=mongodb+srv://fsdh_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long-change-this
   ENCRYPTION_KEY=12345678901234567890123456789012
   PORT=10000
   NODE_ENV=production
   ```
6. **Create Web Service**
7. Wait 5-10 minutes for deployment
8. Copy URL: `https://fsdh-custody-backend.onrender.com`

**Note**: For demo, we're deploying just the gateway. In production, deploy each service separately.

---

## Step 3: Deploy Frontend to Vercel (2 minutes)

1. **Sign up**: https://vercel.com (use GitHub)
2. **New Project** → Import repository
3. **Configure**:
   - **Framework Preset**: Vite
   - **Root Directory**: `client-portal`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. **Environment Variables**:
   ```
   VITE_CORE_API=https://fsdh-custody-backend.onrender.com
   VITE_ENABLE_MOCKS=false
   ```
5. **Deploy**
6. Copy URL: `https://your-app.vercel.app`

---

## Step 4: Seed Database

After backend is deployed:

```bash
# Option 1: Use Render Shell
# In Render dashboard → Your service → Shell
cd services/gateway
node ../../scripts/seed.js

# Option 2: Run locally (pointing to production DB)
# Update .env with production MONGO_URI
npm run seed
```

---

## Step 5: Test

1. **Backend**: https://your-backend.onrender.com/health
2. **Frontend**: https://your-app.vercel.app
3. **Login**: 
   - Email: `admin@fsdh.com`
   - Password: `Admin123!`

---

## Troubleshooting

### Backend won't start
- Check environment variables in Render
- Verify MongoDB connection string
- Check logs in Render dashboard

### Frontend can't connect
- Verify `VITE_CORE_API` in Vercel
- Check backend URL is correct
- Ensure backend is running (not sleeping)

### MongoDB connection error
- Check IP whitelist in MongoDB Atlas
- Verify username/password
- Ensure database name is `fsdh_custody`

---

## Free Tier Limits

- **MongoDB Atlas**: 512MB storage
- **Render**: 750 hours/month, sleeps after 15 min
- **Vercel**: Unlimited, 100GB bandwidth

**Total Cost: $0/month**

---

## URLs to Save

- Backend: `https://your-backend.onrender.com`
- Frontend: `https://your-app.vercel.app`
- MongoDB: Connection string

---

## Next Steps

1. ✅ Backend deployed
2. ✅ Frontend deployed
3. ✅ Database seeded
4. ✅ Tested login
5. 🎉 Ready to use!

For detailed instructions, see `DEPLOYMENT_GUIDE.md`

