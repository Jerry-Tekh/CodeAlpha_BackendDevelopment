# Task 1 — URL Shortener API

A simple URL shortener API built with Node.js, Express, MongoDB/Mongoose, and JavaScript ES Modules.

## Functionality

- Accepts a long URL through an API endpoint.
- Generates a unique short code.
- Stores the original URL and short code in MongoDB.
- Redirects requests made with a short code to the original URL.
- Returns a clear not-found response for unknown short codes.

## Run locally

1. Install Node.js 20+ and MongoDB (local MongoDB or MongoDB Atlas).
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI` to the connection string for the URL Shortener database.
4. Run `npm install`.
5. Run `npm run dev`.

The default port is `4001`.

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Check API status |
| POST | `/api/v1/urls` | Create a short URL |
| GET | `/:code` | Redirect to the original URL |

### Create a short URL

Request body:

```json
{
  "url": "https://example.com"
}
```

A successful request returns HTTP `201` with the generated `shortCode`, `shortUrl`, and `originalUrl`.

The redirect endpoint responds with HTTP `302`.

## Environment variables

See `.env.example` for the required configuration. Keep your actual `.env` file private and do not commit database credentials.
