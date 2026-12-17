# Task 1 — URL Shortener API

A modular-monolith URL shortener built with Node.js, Express, MongoDB, and JavaScript ES Modules.

## Features
- Create short links with generated or custom codes.
- Validate destination URLs and reject duplicate custom codes.
- Redirect using HTTP 302 and record click counts / last-clicked timestamps.
- Retrieve link statistics.
- Optional expiration date, Helmet security headers, JSON size limit, and creation rate limit.

## Run locally
1. Install Node.js 20+ and MongoDB (local or Atlas).
2. Copy `.env.example` to `.env` and set `MONGODB_URI` and `BASE_URL`.
3. Run `npm install`, then `npm run dev`.

## API
- `GET /health`
- `POST /api/v1/urls` body: `{"url":"https://example.com","customCode":"optional-code","expiresAt":"2027-01-01T00:00:00.000Z"}`
- `GET /:code` redirects to the destination.
- `GET /api/v1/urls/:code/stats`

Responses use a consistent `{ success, data | error }` envelope. The short-code namespace is unique at the database level.
