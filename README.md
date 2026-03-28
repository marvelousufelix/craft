# Subscription Management — Monorepo

## Structure

```
apps/web          Next.js 14 frontend (App Router)
packages/api      Express 4 REST API
```

## Getting Started

```bash
# Install all workspace dependencies
npm install

# Start API (port 4000)
cd packages/api && npm run dev

# Start web (port 3000)
cd apps/web && npm run dev
```

## Running Tests

```bash
# All packages
npm test

# API only
cd packages/api && npm test

# Web only
cd apps/web && npm test
```

## Subscription Page

Route: `/subscription`

### API Endpoints

| Method | Path                              | Description              |
|--------|-----------------------------------|--------------------------|
| GET    | /api/subscription                 | Fetch current subscription |
| POST   | /api/subscription/change-plan     | Upgrade or downgrade plan |
| POST   | /api/subscription/cancel          | Cancel subscription       |

All endpoints require `Authorization: Bearer <jwt>`.

### Example: GET /api/subscription

**Response 200**
```json
{
  "success": true,
  "data": {
    "id": "sub_user_1",
    "userId": "user_1",
    "tier": "pro",
    "status": "active",
    "billingCycle": "monthly",
    "nextPaymentDate": "2025-07-01T00:00:00.000Z",
    "priceUsdCents": 2900,
    "limits": { "apiCalls": 100000, "storageMb": 50000, "seats": 10 },
    "usage": { "apiCalls": 42300, "storageMb": 12800, "seats": 4 }
  }
}
```

### Example: POST /api/subscription/change-plan

**Request**
```json
{ "targetTier": "enterprise", "billingCycle": "yearly" }
```

**Response 200**
```json
{ "success": true, "data": { ... }, "message": "Plan upgraded successfully." }
```

**Response 422 (downgrade blocked)**
```json
{
  "success": false,
  "error": "Current API call usage (42300) exceeds the free tier limit (1000)."
}
```

## Assumptions & Notes

- Auth uses JWT; in production integrate with your existing auth provider.
- The in-memory store in `subscriptionService.ts` should be replaced with a real DB (Postgres, etc.) and a billing provider (Stripe).
- Tier prices are hardcoded constants — move to a config/DB table for production.
- The frontend reads `auth_token` from `localStorage`; adapt to your session strategy.
- `null` limits represent unlimited usage and render with a striped progress bar.
