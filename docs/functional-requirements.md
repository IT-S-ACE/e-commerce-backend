# Functional MVP (Backend)

This phase implements core functional requirements for the e-commerce backend with role-based authorization and core commerce flows.

## Implemented Scope

- Role-based authorization with `USER` and `ADMIN`.
- Product management with validation and admin-only write operations.
- Cart management for current authenticated user.
- Checkout flow with payment simulation.
- Order management for users and admin.
- Basic invoice placeholder generated synchronously after successful checkout.
- Basic notification placeholder after successful checkout.
- Basic inventory admin endpoints.
- Basic daily sales report endpoint.
- Health endpoint.

## Explicitly Deferred (Out of Scope in this phase)

- Redis caching
- Async queues
- Load balancing
- Batch processing
- Stress testing / benchmarking
- Advanced concurrency control (locking, distributed ACID patterns)

## Roles & Permissions

- `USER`
  - Read products
  - Manage own cart
  - Checkout
  - Read own orders
  - Read own invoice
- `ADMIN`
  - Create/update/delete products
  - Manage inventory
  - Read all orders
  - Update order status
  - Read sales report
  - Read any order invoice

## API Endpoints

- Auth (existing): unchanged.
- Products:
  - `GET /products`
  - `GET /products/:id`
  - `POST /products` (ADMIN)
  - `PATCH /products/:id` (ADMIN)
  - `DELETE /products/:id` (ADMIN, soft via `isActive=false`)
- Cart:
  - `GET /cart` (USER)
  - `POST /cart/items` (USER)
  - `PATCH /cart/items/:itemId` (USER)
  - `DELETE /cart/items/:itemId` (USER)
  - `DELETE /cart` (USER)
- Checkout:
  - `POST /checkout` (USER)
- Orders:
  - `GET /orders` (USER)
  - `GET /orders/:id` (USER or ADMIN, ownership enforced)
  - `GET /orders/:id/invoice` (USER or ADMIN, ownership enforced)
- Admin:
  - `GET /admin/orders` (ADMIN)
  - `PATCH /admin/orders/:id/status` (ADMIN)
  - `GET /admin/inventory` (ADMIN)
  - `PATCH /admin/inventory/:productId` (ADMIN)
  - `GET /admin/reports/sales-daily?date=YYYY-MM-DD` (ADMIN)
- Health:
  - `GET /health`

## Run Project

1. Install dependencies: `npm install`
2. Start app: `npm run start:dev`
3. Build app: `npm run build`

## Database / Migration Notes

- Current setup uses TypeORM with `synchronize: true` in development.
- Migrations can be added in the next phase; this phase focuses on functional completeness.

## Seed Data

- Run seed: `npm run seed`
- Seed creates:
  - admin user: `admin@example.com` (`ADMIN`)
  - regular user: `user@example.com` (`USER`)
  - 6 sample products
- Default seed password: `DevPass123!` (override via `SEED_DEFAULT_PASSWORD` env in dev only)

## Request/Response Examples

- `POST /cart/items`
  - Request: `{ "productId": 1, "quantity": 2 }`
- `POST /checkout`
  - Success request: `{ "simulatePaymentFailure": false }`
  - Failure simulation request: `{ "simulatePaymentFailure": true }`
- `PATCH /admin/orders/:id/status`
  - Request: `{ "status": "CANCELLED" }`

## Next Phase Candidates

- Move invoice/notification to async queue workers.
- Add Redis caching and read-optimized query paths.
- Add robust migrations and transaction boundaries.
- Add advanced concurrency protections and performance hardening.
