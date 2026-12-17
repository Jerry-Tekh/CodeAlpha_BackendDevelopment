# Task 1 — Simple URL Shortener
Node.js, Express, MongoDB/Mongoose and JavaScript ES Modules.

## Setup
Install Node.js 20+ and MongoDB. Copy `.env.example` to `.env`, configure `MONGODB_URI` and `BASE_URL`, then run `npm install` and `npm run dev`. Run tests with `npm test`.

## Required endpoints
- `POST /api/v1/urls` — JSON body: `{"url":"https://example.com/long/path"}`. Creates a unique short code and stores its mapping in MongoDB.
- `GET /:code` — redirects to the original URL.

No frontend or additional optional functionality is included.