# 🚀 Quick Deployment Guide

## Fastest Way to Deploy (5 minutes)

Since both portals use mock data, you can deploy them without any backend!

### Prerequisites
- GitHub account
- Vercel account (free)

---

## Step 1: Push to GitHub

```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

---

## Step 2: Deploy Staff Portal

1. Go to [vercel.com](https://vercel.com) → Sign up with GitHub
2. Click **"Add New Project"**
3. Import your repository
4. **Configure:**
   - Root Directory: `staff-portal`
   - Framework: Vite (auto-detected)
5. Click **"Deploy"**
6. Get URL: `https://your-staff-portal.vercel.app`

**Login Credentials:**
- Email: `admin@fsdh.com`
- Password: `admin123`

---

## Step 3: Deploy Client Portal

1. In Vercel, click **"Add New Project"** again
2. Import the **same repository**
3. **Configure:**
   - Root Directory: `client-portal`
   - Framework: Vite (auto-detected)
4. Click **"Deploy"**
5. Get URL: `https://your-client-portal.vercel.app`

**Login Credentials:**
- Email: `client@example.com`
- Password: `client123`

---

## ✅ Done!

You now have two live URLs to share:
- Staff Portal: `https://your-staff-portal.vercel.app`
- Client Portal: `https://your-client-portal.vercel.app`

**Total Cost: $0/month** 🎉

---

## Need Full Stack?

See `DEPLOYMENT_STEP_BY_STEP.md` for backend deployment instructions.
