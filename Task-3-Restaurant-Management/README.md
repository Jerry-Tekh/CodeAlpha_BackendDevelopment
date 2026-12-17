# Task 3 — Restaurant Management System

A backend API built with Node.js, Express, MongoDB/Mongoose, and JavaScript ES Modules.

## Run locally

1. Install Node.js 20+ and MongoDB (local MongoDB or MongoDB Atlas).
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` to the connection string for the Restaurant Management database.
4. Run `npm install`.
5. Run `npm run dev`.

The default port is `4002`.

## Models

- Menu items
- Restaurant tables
- Reservations
- Orders
- Inventory items

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Check API status |
| GET, POST | `/api/v1/menu` | View and create menu items |
| PATCH, DELETE | `/api/v1/menu/:id` | Update or delete a menu item |
| GET, POST | `/api/v1/tables` | View and create tables |
| PATCH | `/api/v1/tables/:id/status` | Update table availability |
| GET, POST | `/api/v1/reservations` | View and create reservations |
| PATCH | `/api/v1/reservations/:id/cancel` | Cancel a reservation |
| GET, POST | `/api/v1/orders` | View and place orders |
| PATCH | `/api/v1/orders/:id/status` | Update order status |
| GET, POST | `/api/v1/inventory` | View and create inventory items |
| PATCH | `/api/v1/inventory/:id` | Update inventory quantity |

## Order processing

- The API calculates order and line totals using the stored menu prices.
- A dine-in order must reference a table whose status is `occupied`.
- Menu items must be available before they can be ordered.
- Repeated lines for the same menu item are combined before stock is checked.
- When an order is placed, the API deducts requested quantities from matching inventory records.
- If stock is insufficient, the order is rejected and any quantities already deducted for that request are restored.

Create an inventory record linked to a menu item when that menu item should be stock-controlled. Inventory quantities represent available portions or units.

## Reservation handling

A reservation requires an available table with enough capacity and a future reservation date/time. The current availability check prevents two active reservations for the same table at the exact same date/time; it does not model reservation durations or overlapping time windows. Cancelling a reservation changes its status to `cancelled`.

## Notes

This project implements backend functionality only. It does not include a frontend, authentication system, or reporting dashboard. Keep your actual `.env` file private and do not commit database credentials.
