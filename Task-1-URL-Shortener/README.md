# Task 1 — URL Shortener API

A REST API that converts long URLs into shorter links. The API stores each original URL and its generated short code in MongoDB. When someone visits a short link, the server redirects them to the original address.

Built with Node.js, Express, MongoDB, Mongoose, and JavaScript ES modules.

## Features

- Create a short URL from a valid original URL.
- Generate a unique short code.
- Store the original URL and short code in MongoDB.
- Redirect visitors from a short URL to its original destination.
- Return a not-found response when a short code does not exist.
- Provide a health endpoint to check whether the API is running.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB local instance or MongoDB Atlas
- Postman or another API client for testing

## Setup

1. Open the `Task-1-URL-Shortener` folder in your terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a local `.env` file by copying `.env.example`:

   **Windows Command Prompt:**
   ```cmd
   copy .env.example .env
   ```

   **PowerShell or macOS/Linux:**
   ```bash
   cp .env.example .env
   ```

4. Update `MONGODB_URI` with the connection string for your URL Shortener database. Review the other settings if you need to change the port, public base URL, or short-code length.
5. Start the development server:

   ```bash
   npm run dev
   ```

The API runs on port `4001` by default.

## Environment variables

| Variable | Description | Default |
| --- | --- | --- |
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Port used by the API | `4001` |
| `MONGODB_URI` | MongoDB connection string | Local URL Shortener database |
| `BASE_URL` | Base URL used when generating short links | `http://localhost:4001` |
| `SHORT_CODE_LENGTH` | Length of generated short codes | `7` |

## API endpoints

The API base URL is `http://localhost:4001`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/health` | Check API status |
| POST | `/api/v1/urls` | Create a short URL |
| GET | `/:code` | Redirect to the original URL using its short code |

### Create a short URL

Send a `POST` request to `/api/v1/urls` with a JSON body:

```json
{
  "url": "https://example.com"
}
```

A successful request returns HTTP `201 Created` and includes:

- `shortCode` — the generated code.
- `shortUrl` — the shortened URL.
- `originalUrl` — the submitted destination URL.

### Follow a short URL

Open or send a `GET` request to `/:code`, replacing `:code` with the generated short code. A valid code returns HTTP `302 Found` and redirects to the original URL. An unknown code returns a not-found response.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server with Nodemon |
| `npm start` | Start the server |
| `npm test` | Run the project's Node.js test suite |

## Notes

- The API is intended to be tested with an API client such as Postman.
- Use a separate MongoDB database for this task.
- Keep your actual `.env` file private. Do not commit database credentials or other secrets.
