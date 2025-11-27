# Quick Start Guide

## Prerequisites

- Node.js v20+ installed
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

## Setup Steps

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all service dependencies
npm run install:services
```

### 2. Configure Environment

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` and set your MongoDB connection string:

```
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/fsdh_custody
JWT_SECRET=your-super-secret-jwt-key-change-in-production
ENCRYPTION_KEY=your-32-character-encryption-key-here
```

### 3. Seed Database

```bash
npm run seed
```

This creates:
- Default users (admin, maker, checker)
- 10 clients
- 20 instruments
- 50 trades
- Sample corporate actions, exceptions, reconciliations, invoices, and liens

### 4. Start Services

**Option 1: Start all services at once**
```bash
npm run start:all
```

**Option 2: Start services individually** (in separate terminals)

Terminal 1:
```bash
npm run start:gateway
```

Terminal 2:
```bash
npm run start:trade
```

Terminal 3:
```bash
npm run start:reconciliation
```

Terminal 4:
```bash
npm run start:client
```

Terminal 5:
```bash
npm run start:reporting
```

Terminal 6:
```bash
npm run start:admin
```

Terminal 7:
```bash
npm run start:collateral
```

### 5. Test the API

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@fsdh.com",
    "password": "Admin123!"
  }'
```

**Get Trades:**
```bash
curl -X GET http://localhost:3000/api/trades \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

**Get Clients:**
```bash
curl -X GET http://localhost:3000/api/clients \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Service Ports

- Gateway: 3000
- Trade Service: 3001
- Reconciliation Service: 3002
- Client Service: 3003
- Reporting Service: 3004
- Admin Service: 3005
- Collateral Service: 3006

## Health Checks

Check service health:
```bash
curl http://localhost:3000/health
curl http://localhost:3001/health
curl http://localhost:3002/health
# ... etc
```

## Default Users

After seeding:

| Email | Password | Role |
|-------|----------|------|
| admin@fsdh.com | Admin123! | admin |
| maker@fsdh.com | Maker123! | maker |
| checker@fsdh.com | Checker123! | checker |

## Troubleshooting

### MongoDB Connection Error
- Verify your `MONGO_URI` in `.env`
- Check MongoDB Atlas network access settings
- Ensure IP whitelist includes your IP

### Port Already in Use
- Change port in `.env` file
- Or stop the service using that port

### Module Not Found
- Run `npm install` in the specific service directory
- Or run `npm run install:services` from root

### Services Not Starting
- Check logs in `logs/` directory
- Verify all dependencies are installed
- Ensure MongoDB is accessible

## Next Steps

1. Explore the API endpoints using Postman or curl
2. Review the README.md for detailed API documentation
3. Customize the mock integrations for your needs
4. Add real external API integrations
5. Implement the Client Portal (Version 2)

