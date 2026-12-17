# CodeAlpha Backend Development

This repository contains my backend development assignments for the CodeAlpha internship. Each task is a separate REST API built with Node.js, Express, MongoDB, and JavaScript ES modules.

The projects are kept in separate folders so each API can be installed, configured, and run independently.

## Projects

| Task | Project | Description | Default port |
| --- | --- | --- | ---: |
| [Task 1](./Task-1-URL-Shortener) | URL Shortener | Creates short links and redirects visitors to their original URLs. | 4001 |
| [Task 3](./Task-3-Restaurant-Management) | Restaurant Management System | Manages menu items, tables, reservations, orders, and inventory. | 4002 |
| [Task 4](./Task-4-Job-Board-Platform) | Job Board Platform | Manages employers, candidates, job listings, resumes, applications, and notifications. | 4003 |

Each project folder contains its own `package.json`, `.env.example`, source code, and README with project-specific instructions.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB, either a local installation or MongoDB Atlas
- A tool such as Postman for sending API requests

## Getting started

Choose the task you want to run and open its folder in your terminal.

For example, to run Task 4:

```bash
cd Task-4-Job-Board-Platform
npm install
```

Create a local `.env` file by copying the example configuration:

**Windows Command Prompt:**
```cmd
copy .env.example .env
```

**PowerShell or macOS/Linux:**
```bash
cp .env.example .env
```

Open `.env` and set `MONGODB_URI` to your MongoDB connection string. Then start the development server:

```bash
npm run dev
```

Use the README inside the selected task folder for its exact environment variables, API endpoints, request examples, and other setup details.

## Running the other projects

Use the same steps from the relevant folder:

| Project folder | Development command |
| --- | --- |
| `Task-1-URL-Shortener` | `npm run dev` |
| `Task-3-Restaurant-Management` | `npm run dev` |
| `Task-4-Job-Board-Platform` | `npm run dev` |

The projects use different default ports and should have separate MongoDB database names. You can use the same MongoDB Atlas cluster while keeping each task's data in its own database.

## Repository structure

```text
CodeAlpha_BackendDevelopment/
├── Task-1-URL-Shortener/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── Task-3-Restaurant-Management/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── README.md
├── Task-4-Job-Board-Platform/
│   ├── src/
│   ├── .env.example
│   ├── package.json
│   └── README.md
└── README.md
```

## Configuration and security

- Each project has its own environment configuration. Create a local `.env` file from its `.env.example`.
- Do not commit real database connection strings, passwords, API keys, or other secrets.
- Keep each task's database separate to avoid mixing assignment data.
- These projects are backend APIs. Use Postman or another API client to interact with their endpoints unless a task folder states otherwise.

For endpoint details and project-specific behaviour, see the README in each task folder.
