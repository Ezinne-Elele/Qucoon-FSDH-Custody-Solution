# FSDH Custody Core Solution

A comprehensive backend microservices system for financial custody management, built for FSDH Holding Company Limited in Nigeria. This is a proof-of-concept demo version implementing the core custody platform with secure, compliant features for safekeeping, settlement, administration, and reporting of client financial assets.

## Architecture

The system is built using a **microservices architecture** with the following services:

1. **Trade Service** (Port 3001) - Trade Capture & Settlement, Instrument Coverage, Corporate Actions, Income & Tax Processing
2. **Reconciliation Service** (Port 3002) - Reconciliation and Exception Management
3. **Client Service** (Port 3003) - Client Account Management and Billing & Invoicing
4. **Reporting Service** (Port 3004) - Reports & Analytics
5. **Admin Service** (Port 3005) - Security, Audit, User Management, System Administration
6. **Collateral Service** (Port 3006) - Collateral & Lien Management
7. **API Gateway** (Port 3000) - Unified API entry point

## Features

### High-Priority Features Implemented

- ✅ Trade Capture & Settlement with lifecycle management
- ✅ Instrument Coverage with automatic price fetching
- ✅ Corporate Actions Management with client notifications
- ✅ Income & Tax Processing
- ✅ Reconciliation with break detection
- ✅ Exception Management with SLA tracking
- ✅ Client Account Management with KYC validation
- ✅ Billing & Invoicing with fee templates
- ✅ Reporting & Analytics with multiple formats
- ✅ Security & Access Control with RBAC and MFA
- ✅ Audit Logging (immutable)
- ✅ User Management with maker-checker workflows
- ✅ Collateral & Lien Management

### Security Features

- JWT-based authentication
- Role-based access control (RBAC)
- Multi-factor authentication (MFA) for privileged users
- Encryption at rest for sensitive data
- Immutable audit logs
- Session timeout management

## Technology Stack

- **Runtime**: Node.js v20+
- **Framework**: Express.js
- **Database**: MongoDB Atlas (free tier compatible)
- **Authentication**: JWT
- **Logging**: Winston
- **Data Generation**: Faker.js

## Prerequisites

- Node.js v20 or higher
- MongoDB Atlas account (or local MongoDB instance)
- npm or yarn

## Installation

1. **Clone the repository** (if applicable) or navigate to the project directory

2. **Navigate to backend directory**:
```bash
cd backend
```

3. **Install root dependencies**:
```bash
npm install
```

4. **Install service dependencies**:
```bash
npm run install:services
```

Or manually install in each service:
```bash
cd services/trade-service && npm install && cd ../..
cd services/reconciliation-service && npm install && cd ../..
cd services/client-service && npm install && cd ../..
cd services/reporting-service && npm install && cd ../..
cd services/admin-service && npm install && cd ../..
cd services/collateral-service && npm install && cd ../..
cd services/gateway && npm install && cd ../..
```

4. **Configure environment variables**:
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and set:
- `MONGO_URI`: Your MongoDB connection string
- `JWT_SECRET`: A secure secret key for JWT tokens
- `ENCRYPTION_KEY`: A 32-character encryption key

## Database Seeding

Seed the database with dummy data:

```bash
npm run seed
```

This will create:
- 10 clients with KYC data
- 20 instruments (equities, bonds, commodities, etc.)
- 50 trades with various statuses
- 15 corporate actions
- Sample exceptions, reconciliations, invoices, and liens
- Default users (admin, maker, checker)

## Running the Services

### Start All Services

```bash
npm run start:all
```

This uses `concurrently` to start all services simultaneously.

### Start Individual Services

```bash
# API Gateway
npm run start:gateway

# Trade Service
npm run start:trade

# Reconciliation Service
npm run start:reconciliation

# Client Service
npm run start:client

# Reporting Service
npm run start:reporting

# Admin Service
npm run start:admin

# Collateral Service
npm run start:collateral
```

## API Endpoints

All endpoints are accessible through the API Gateway at `http://localhost:3000`.

### Authentication

- `POST /api/auth/login` - Login and get JWT token
- `POST /api/auth/verify-mfa` - Verify MFA token
- `POST /api/auth/setup-mfa` - Setup MFA for user

### Trades

- `GET /api/trades` - Get all trades (with filters)
- `POST /api/trades` - Create new trade
- `GET /api/trades/:tradeId` - Get trade by ID
- `POST /api/trades/:tradeId/validate` - Validate trade
- `POST /api/trades/:tradeId/settle` - Settle trade

### Instruments

- `GET /api/instruments` - Get all instruments
- `POST /api/instruments` - Create instrument
- `POST /api/instruments/:isin/refresh-price` - Refresh instrument price

### Corporate Actions

- `GET /api/corporate-actions` - Get all corporate actions
- `POST /api/corporate-actions` - Create corporate action
- `POST /api/corporate-actions/:actionId/calculate-entitlements` - Calculate entitlements
- `POST /api/corporate-actions/:actionId/notify-clients` - Notify clients

### Clients

- `GET /api/clients` - Get all clients
- `POST /api/clients` - Create client
- `POST /api/clients/:clientId/validate-kyc` - Validate KYC

### Billing

- `GET /api/billing/invoices` - Get all invoices
- `POST /api/billing/invoices/generate` - Generate invoice
- `POST /api/billing/invoices/:invoiceId/send` - Send invoice

### Reconciliations

- `GET /api/reconciliations` - Get all reconciliations
- `POST /api/reconciliations/import` - Import reconciliation file
- `POST /api/reconciliations/:reconciliationId/process` - Process reconciliation

### Exceptions

- `GET /api/exceptions` - Get all exceptions
- `POST /api/exceptions/:exceptionId/assign` - Assign exception
- `POST /api/exceptions/:exceptionId/resolve` - Resolve exception

### Reports

- `GET /api/reports/types` - Get available report types
- `POST /api/reports/generate` - Generate report
- `GET /api/reports/kpis` - Get KPIs

### Users

- `GET /api/users` - Get all users (admin only)
- `POST /api/users` - Create user (admin only)
- `PUT /api/users/:userId` - Update user (admin only)

### Audit

- `GET /api/audit` - Get audit logs (admin/checker only)
- `POST /api/audit/export` - Export audit logs

### Collateral

- `GET /api/collateral` - Get all liens
- `POST /api/collateral` - Create lien
- `POST /api/collateral/:lienId/approve` - Approve lien

## Default Users

After seeding, you can login with:

- **Admin**: `admin@fsdh.com` / `Admin123!`
- **Maker**: `maker@fsdh.com` / `Maker123!`
- **Checker**: `checker@fsdh.com` / `Checker123!`

## Mock Integrations

All external integrations are mocked:

- **SWIFT**: Settlement messaging and corporate actions
- **CSCS**: Trade validation, positions, prices
- **NGX**: Equities trades and prices
- **FMDQ**: Trade matching and settlements
- **AFEX**: Commodities data
- **Flexcube**: Cash settlements and account sync
- **AML/KYC API**: Client validation
- **Active Directory**: User authentication
- **SMTP**: Email notifications
- **GL**: General ledger postings

## Testing

Run tests (when implemented):

```bash
npm test
```

## Deployment

### Vercel (Serverless)

Each service can be deployed as a serverless function. Create `vercel.json` in each service directory:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "server.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "server.js"
    }
  ]
}
```

### Render

Deploy each service as a web service on Render with:
- Build Command: `npm install`
- Start Command: `npm start`

## Project Structure

```
backend/
├── services/
│   ├── trade-service/
│   ├── reconciliation-service/
│   ├── client-service/
│   ├── reporting-service/
│   ├── admin-service/
│   ├── collateral-service/
│   └── gateway/
├── shared/
│   ├── config/
│   ├── models/
│   ├── middleware/
│   ├── mocks/
│   └── utils/
├── scripts/
│   └── seed.js
├── package.json
├── .env (create from .env.example)
└── README.md
```

## Compliance Features

- **Audit Logging**: All actions are logged with timestamp, user, IP, and before/after states
- **Maker-Checker**: Separate roles for creating and approving transactions
- **Encryption**: Sensitive data encrypted at rest
- **RBAC**: Role-based access control with granular permissions
- **MFA**: Multi-factor authentication for privileged operations
- **Immutable Logs**: Audit logs cannot be modified or deleted

## Limitations (Demo Version)

- All external integrations are mocked
- No real email sending (logs to console)
- No actual file uploads (mock data)
- Simplified fee calculations
- In-memory income records (not persisted)
- Basic report generation (JSON format)

## Future Enhancements

- Client Portal (Version 2) - Frontend application
- Real external API integrations
- Advanced reporting with Excel/PDF generation
- File upload handling for reconciliation imports
- Job scheduling for automated tasks
- Docker containerization
- Kubernetes orchestration
- Enhanced testing coverage

## License

ISC

## Support

For questions or issues, please contact the development team.

---

**Note**: This is a proof-of-concept demo. For production use, implement proper security measures, error handling, and real external integrations.
