# Task 3 — Restaurant Management System
Express.js, MongoDB/Mongoose and JavaScript ES Modules.

## Setup
Install Node.js 20+ and MongoDB. Copy `.env.example` to `.env`, set `MONGODB_URI`, run `npm install`, then `npm run dev` (port 4002). Run `npm test`.

## Assignment models and APIs
Models: menu items, orders, tables, reservations and inventory.
- `GET /api/v1/menu` and `POST /api/v1/menu` — view/create menu items.
- `GET /api/v1/tables`, `POST /api/v1/tables`, `PATCH /api/v1/tables/:id/status` — manage table availability.
- `GET /api/v1/reservations`, `POST /api/v1/reservations`, `PATCH /api/v1/reservations/:id/cancel` — reserve/cancel tables. Reservations check capacity, current availability and an existing booking close to the requested time.
- `GET /api/v1/inventory`, `POST /api/v1/inventory`, `PATCH /api/v1/inventory/:id` — view/add/update inventory.
- `GET /api/v1/orders`, `POST /api/v1/orders`, `PATCH /api/v1/orders/:id/status` — place and process orders. Orders check table state and menu availability, calculate totals on the server, and automatically deduct matching inventory quantity. If stock is insufficient, deducted quantities for that order are restored and the order is not created.

For a dine-in order, create a table and mark it occupied first. Create an inventory record for each menu item that should be stock-controlled; quantities represent sellable portions/items. No frontend or optional reporting/admin features are included.