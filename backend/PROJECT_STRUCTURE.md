# Project Structure

## Overview

This is a monorepo structure for the FSDH Custody Core Solution, organized as microservices with shared utilities.

## Directory Structure

```
.
├── services/                    # Microservices
│   ├── trade-service/          # Trade Capture, Instruments, Corporate Actions, Income & Tax
│   │   ├── routes/
│   │   │   ├── trades.js
│   │   │   ├── instruments.js
│   │   │   ├── corporateActions.js
│   │   │   └── income.js
│   │   ├── services/
│   │   │   ├── tradeService.js
│   │   │   ├── instrumentService.js
│   │   │   ├── corporateActionService.js
│   │   │   └── incomeService.js
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── reconciliation-service/ # Reconciliation and Exception Management
│   │   ├── routes/
│   │   │   ├── reconciliations.js
│   │   │   └── exceptions.js
│   │   ├── services/
│   │   │   ├── reconciliationService.js
│   │   │   └── exceptionService.js
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── client-service/         # Client Management and Billing
│   │   ├── routes/
│   │   │   ├── clients.js
│   │   │   └── billing.js
│   │   ├── services/
│   │   │   ├── clientService.js
│   │   │   └── billingService.js
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── reporting-service/      # Reports and Analytics
│   │   ├── routes/
│   │   │   └── reports.js
│   │   ├── services/
│   │   │   └── reportService.js
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── admin-service/          # Security, Audit, User Management
│   │   ├── routes/
│   │   │   ├── auth.js
│   │   │   ├── users.js
│   │   │   └── audit.js
│   │   ├── services/
│   │   │   ├── authService.js
│   │   │   ├── userService.js
│   │   │   └── auditService.js
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── collateral-service/     # Collateral and Lien Management
│   │   ├── routes/
│   │   │   └── collateral.js
│   │   ├── services/
│   │   │   └── collateralService.js
│   │   ├── server.js
│   │   └── package.json
│   │
│   └── gateway/                # API Gateway
│       ├── server.js
│       └── package.json
│
├── shared/                      # Shared utilities and models
│   ├── config/
│   │   ├── database.js        # MongoDB connection
│   │   └── logger.js          # Winston logger
│   │
│   ├── models/                 # Mongoose models
│   │   ├── User.js
│   │   ├── Client.js
│   │   ├── Trade.js
│   │   ├── Instrument.js
│   │   ├── CorporateAction.js
│   │   ├── Exception.js
│   │   ├── Reconciliation.js
│   │   ├── Billing.js
│   │   ├── Collateral.js
│   │   └── AuditLog.js
│   │
│   ├── middleware/
│   │   ├── auth.js            # JWT authentication & authorization
│   │   └── audit.js           # Audit logging middleware
│   │
│   ├── mocks/                  # Mock external integrations
│   │   ├── swift.js
│   │   ├── cscs.js
│   │   ├── ngx.js
│   │   ├── fmdq.js
│   │   ├── flexcube.js
│   │   ├── aml.js
│   │   ├── ad.js
│   │   ├── smtp.js
│   │   ├── gl.js
│   │   ├── afex.js
│   │   └── lcsf.js
│   │
│   └── utils/
│       └── encryption.js       # Encryption utilities
│
├── scripts/
│   └── seed.js                # Database seeding script
│
├── logs/                       # Log files (created at runtime)
│   ├── error.log
│   └── combined.log
│
├── package.json               # Root package.json
├── .env.example              # Environment variables template
├── .gitignore
├── README.md                  # Main documentation
├── QUICKSTART.md             # Quick start guide
└── PROJECT_STRUCTURE.md      # This file
```

## Service Responsibilities

### Trade Service (Port 3001)
- Trade capture and lifecycle management
- Instrument management and price updates
- Corporate actions processing
- Income and tax calculations

### Reconciliation Service (Port 3002)
- Position and cash reconciliations
- Exception management and SLA tracking
- Break detection and reporting

### Client Service (Port 3003)
- Client account management
- KYC validation
- Billing and invoicing
- Fee calculations

### Reporting Service (Port 3004)
- Report generation (multiple formats)
- KPI dashboards
- Scheduled reporting

### Admin Service (Port 3005)
- User authentication and authorization
- User management
- Audit log access
- MFA management

### Collateral Service (Port 3006)
- Lien management
- Collateral valuation
- Movement restrictions

### API Gateway (Port 3000)
- Unified API entry point
- Request routing to services
- Health checks

## Shared Components

### Models
All Mongoose schemas are defined in `shared/models/` and can be imported by any service.

### Middleware
- `auth.js`: JWT authentication and role-based authorization
- `audit.js`: Automatic audit logging for all requests

### Mocks
All external integrations are mocked in `shared/mocks/` to simulate:
- SWIFT messaging
- CSCS/NGX/FMDQ data
- AML/KYC validation
- Email sending
- GL postings

## Data Flow

1. **Request** → API Gateway → Service
2. **Authentication** → JWT validation
3. **Authorization** → Role check
4. **Business Logic** → Service layer
5. **Database** → MongoDB via Mongoose
6. **Audit** → Automatic logging
7. **Response** → JSON response

## Database Collections

- `users` - System users
- `clients` - Client accounts
- `trades` - Trade transactions
- `instruments` - Financial instruments
- `corporateactions` - Corporate action events
- `exceptions` - Exception records
- `reconciliations` - Reconciliation runs
- `billings` - Invoices
- `collaterals` - Lien records
- `auditlogs` - Audit trail

## Environment Variables

See `.env.example` for all required environment variables:
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `ENCRYPTION_KEY` - Data encryption key
- Service ports (optional, defaults provided)

## Development Workflow

1. Make changes to service code
2. Test locally with `npm run start:all`
3. Run seed script to populate test data
4. Test API endpoints
5. Deploy to staging/production

## Deployment Considerations

- Each service can be deployed independently
- Shared code should be bundled or copied to each service
- Environment variables must be configured per service
- MongoDB connection should use connection pooling
- Consider using a service mesh for production

