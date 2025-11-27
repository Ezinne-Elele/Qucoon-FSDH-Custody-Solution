# Gateway Proxy Fix

## Issue
The gateway is experiencing `ECONNRESET` errors when proxying requests to backend services, particularly for POST requests with JSON bodies.

## Root Cause
The `http-proxy-middleware` is having issues forwarding request bodies when `express.json()` is used in the gateway, as it consumes the request stream.

## Solution Applied

1. **Removed body parsing from gateway** - The gateway no longer parses JSON bodies, letting the proxy middleware handle the raw stream
2. **Simplified proxy configuration** - Let http-proxy-middleware handle body forwarding automatically
3. **Increased body limits in services** - Updated admin service to handle larger bodies

## To Apply the Fix

**You need to restart the gateway service:**

1. Stop the gateway (Ctrl+C in the terminal running it)
2. Restart it:
   ```bash
   npm run start:gateway
   ```

Or restart all services:
```bash
# Stop all (Ctrl+C)
npm run start:all
```

## Test After Restart

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fsdh.com","password":"Admin123!"}'
```

Should return a token successfully.

## Alternative: Direct Service Access

If gateway still has issues, you can temporarily access services directly:

- Admin Service: http://localhost:3005/api/auth/login
- Trade Service: http://localhost:3001/api/trades
- etc.

Then update client portal `.env`:
```env
VITE_CORE_API=http://localhost:3005  # Direct to admin service for auth
```

But this is just a workaround - the gateway should work after restart.

