# Deployment Summary - FSDH Custody Solution

## Quick Reference

### Free Hosting Services

| Service | What It Hosts | Free Tier | Best For |
|---------|---------------|-----------|----------|
| **MongoDB Atlas** | Database | 512MB storage | Database |
| **Render** | Backend APIs | 750 hrs/month | Backend services |
| **Vercel** | Frontend | Unlimited | React app |
| **Railway** | Backend/Frontend | $5 credit/month | Alternative to Render |

### Recommended Setup

1. **Database**: MongoDB Atlas (Free)
2. **Backend**: Render (Free) - 1 service for demo
3. **Frontend**: Vercel (Free)

**Total Cost: $0/month**

---

## Step-by-Step Deployment

### 1. MongoDB Atlas (3 min)

```
1. Sign up: https://www.mongodb.com/cloud/atlas/register
2. Create FREE cluster (M0 Sandbox)
3. Create database user
4. Whitelist IP (0.0.0.0/0 for demo)
5. Get connection string
```

**Connection String Format:**
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/fsdh_custody?retryWrites=true&w=majority
```

### 2. Backend - Render (5 min)

```
1. Sign up: https://render.com (GitHub)
2. New Web Service
3. Connect repository
4. Configure:
   - Root: services/gateway
   - Build: npm install
   - Start: npm start
5. Add environment variables
6. Deploy
```

**Environment Variables:**
```env
MONGO_URI=your-mongodb-connection-string
JWT_SECRET=your-32-char-secret
ENCRYPTION_KEY=your-32-char-key
PORT=10000
NODE_ENV=production
```

### 3. Frontend - Vercel (2 min)

```
1. Sign up: https://vercel.com (GitHub)
2. New Project
3. Import repository
4. Configure:
   - Root: client-portal
   - Framework: Vite
5. Add environment variables
6. Deploy
```

**Environment Variables:**
```env
VITE_CORE_API=https://your-backend.onrender.com
VITE_ENABLE_MOCKS=false
```

---

## Important Notes

### Render Free Tier Limitations

- **Sleeps after 15 min inactivity** - First request after sleep takes ~30 seconds
- **Only 1 web service** on free tier
- **750 hours/month** - Enough for 24/7 for one service

**Solution for Demo:**
- Deploy only the gateway service
- Gateway proxies to other services (if running separately)
- Or combine all services into one for demo

### MongoDB Atlas Free Tier

- **512MB storage** - Enough for demo
- **Shared RAM** - Performance may vary
- **No backups** on free tier

### Vercel Free Tier

- **Unlimited deployments**
- **100GB bandwidth/month**
- **Automatic SSL**
- **Global CDN**

---

## Environment Variables Checklist

### Backend (.env or Render)

- [ ] `MONGO_URI` - MongoDB connection string
- [ ] `JWT_SECRET` - Min 32 characters
- [ ] `ENCRYPTION_KEY` - Exactly 32 characters
- [ ] `PORT` - Port number (Render assigns automatically)
- [ ] `NODE_ENV=production`

### Frontend (Vercel)

- [ ] `VITE_CORE_API` - Backend URL
- [ ] `VITE_ENABLE_MOCKS=false` - Disable mocks in production
- [ ] `VITE_SESSION_TIMEOUT=10` - Optional

---

## Testing Deployment

### 1. Test Backend

```bash
# Health check
curl https://your-backend.onrender.com/health

# Should return:
# {"status":"ok","service":"api-gateway",...}
```

### 2. Test Login

```bash
curl -X POST https://your-backend.onrender.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
```

### 3. Test Frontend

1. Visit: https://your-app.vercel.app
2. Try logging in
3. Check browser console for errors
4. Test API calls in Network tab

---

## Common Issues & Solutions

### Issue: Backend returns 503

**Cause**: Service is sleeping (Render free tier)

**Solution**: 
- Wait 30 seconds for cold start
- Or upgrade to paid plan (no sleep)

### Issue: MongoDB connection error

**Cause**: IP not whitelisted or wrong credentials

**Solution**:
- Check Network Access in MongoDB Atlas
- Verify connection string format
- Check username/password

### Issue: Frontend can't connect to backend

**Cause**: Wrong API URL or CORS

**Solution**:
- Verify `VITE_CORE_API` in Vercel
- Check backend is running
- Verify CORS settings in backend

### Issue: Services not starting

**Cause**: Missing dependencies or env vars

**Solution**:
- Check build logs in Render
- Verify all environment variables set
- Check Node.js version (v20+)

---

## URLs to Save

After deployment, save these:

- **Backend URL**: `https://your-backend.onrender.com`
- **Frontend URL**: `https://your-app.vercel.app`
- **MongoDB Connection**: (save securely)
- **Render Dashboard**: https://dashboard.render.com
- **Vercel Dashboard**: https://vercel.com/dashboard

---

## Next Steps After Deployment

1. ✅ Seed database with sample data
2. ✅ Test all API endpoints
3. ✅ Test frontend login and features
4. ✅ Share URLs with team
5. ✅ Monitor logs for errors
6. ✅ Set up custom domain (optional)

---

## Cost Breakdown

| Service | Plan | Monthly Cost |
|---------|------|--------------|
| MongoDB Atlas | M0 Free | $0 |
| Render | Free | $0 |
| Vercel | Free | $0 |
| **Total** | | **$0** |

**Note**: Free tiers have limitations. For production, consider:
- MongoDB Atlas M10+ ($57/month)
- Render Paid ($7-25/month per service)
- Vercel Pro ($20/month)

---

## Support Resources

- **MongoDB Atlas Docs**: https://docs.atlas.mongodb.com
- **Render Docs**: https://render.com/docs
- **Vercel Docs**: https://vercel.com/docs
- **Project README**: See `README.md`
- **Local Setup**: See `SETUP_LOCAL.md`
- **Full Deployment Guide**: See `DEPLOYMENT_GUIDE.md`

---

## Quick Commands

```bash
# Local development
npm install
npm run install:services
npm run seed
npm run start:all

# Test backend
curl http://localhost:3000/health

# Build frontend
cd client-portal
npm install
npm run build

# Deploy to Vercel (from client-portal)
vercel
```

---

**Ready to deploy?** Start with `QUICK_DEPLOY.md` for fastest setup!

