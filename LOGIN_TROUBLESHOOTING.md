# Login Troubleshooting Guide

## Issue: Login Not Working in Client Portal

### Problem
When trying to login with:
- Email: `admin@fsdh.com`
- Password: `Admin123!`

The login fails or hangs.

### Solutions

#### 1. Disable MSW Mocks (Most Common Issue)

The client portal has MSW (Mock Service Worker) enabled by default, which intercepts API calls. 

**Fix:**
1. Create/Edit `client-portal/.env`:
```env
VITE_CORE_API=http://localhost:3000
VITE_ENABLE_MOCKS=false
```

2. Restart the client portal dev server:
```bash
cd client-portal
npm run dev
```

#### 2. Verify Backend Services Are Running

Check all services are running:
```bash
# Check ports
lsof -i :3000 -i :3001 -i :3002 -i :3003 -i :3004 -i :3005 -i :3006
```

All 7 services should be running:
- Port 3000: Gateway
- Port 3001: Trade Service
- Port 3002: Reconciliation Service
- Port 3003: Client Service
- Port 3004: Reporting Service
- Port 3005: Admin Service (handles login)
- Port 3006: Collateral Service

#### 3. Test Login Directly

Test the login endpoint directly:

```bash
# Test admin service directly
curl -X POST http://localhost:3005/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fsdh.com","password":"Admin123!"}'

# Test through gateway
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
```

Both should return a token.

#### 4. Check Browser Console

1. Open browser DevTools (F12)
2. Go to Console tab
3. Try logging in
4. Check for errors:
   - CORS errors
   - Network errors
   - API connection errors

#### 5. Verify Database Connection

Ensure MongoDB is connected and users are seeded:

```bash
npm run seed
```

This should create the admin user.

#### 6. Check Environment Variables

Verify `.env` file in root directory has:
```env
MONGO_URI=mongodb+srv://...your-connection-string...
JWT_SECRET=your-secret-key
```

### Expected Behavior

**Successful Login Response:**
```json
{
  "token": "eyJhbGci...",
  "user": {
    "userId": "ADMIN-001",
    "email": "admin@fsdh.com",
    "firstName": "System",
    "lastName": "Administrator",
    "role": "admin"
  },
  "requiresMFA": true
}
```

**If MFA is required:**
1. You'll be redirected to MFA verification page
2. Enter any 6-digit code (e.g., `123456`)
3. You'll be logged in

### Default Users

After seeding, these users exist:

| Email | Password | Role | MFA Required |
|-------|----------|------|--------------|
| admin@fsdh.com | Admin123! | admin | Yes |
| maker@fsdh.com | Maker123! | maker | No |
| checker@fsdh.com | Checker123! | checker | Yes |

### Quick Fix Checklist

- [ ] MSW mocks disabled (`VITE_ENABLE_MOCKS=false`)
- [ ] All backend services running
- [ ] Database seeded (`npm run seed`)
- [ ] `.env` file configured correctly
- [ ] Client portal restarted after `.env` changes
- [ ] Browser console shows no errors
- [ ] Network tab shows API calls to `http://localhost:3000`

### Still Not Working?

1. **Clear browser cache and localStorage:**
   ```javascript
   // In browser console
   localStorage.clear();
   location.reload();
   ```

2. **Check gateway logs:**
   - Look at terminal where gateway is running
   - Check for proxy errors

3. **Test with curl:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
   ```

4. **Restart all services:**
   ```bash
   # Stop all services (Ctrl+C)
   # Then restart
   npm run start:all
   ```

### Common Errors

**Error: "Invalid credentials"**
- Password is wrong
- User doesn't exist in database
- Run `npm run seed` again

**Error: "Service unavailable"**
- Backend service not running
- Gateway can't reach service
- Check service health: `curl http://localhost:3005/health`

**Error: CORS error**
- Backend CORS not configured
- Check gateway has `cors()` middleware

**Login hangs/timeout**
- MSW mocks still enabled
- Backend service not responding
- Network connectivity issue

