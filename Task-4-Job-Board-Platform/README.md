# Task 4 — Job Board Platform

A REST API for a simple job board built with **Node.js, Express, MongoDB, Mongoose and JavaScript (ES Modules)**.

This project implements the CodeAlpha Task 4 requirements and its optional admin/reporting features. It deliberately does **not** implement authentication, login, JWTs or protected roles.

## Features

- Employer and candidate records.
- Create, view, update and manage job listings.
- Search published jobs by keyword, location, employment type and workplace type.
- Upload, replace, download and delete PDF, DOC and DOCX resumes.
- Submit applications, prevent duplicate applications and track application status.
- Employer notifications for new applications and candidate notifications when statuses change.
- Optional admin endpoints for managing listings and reviewing records.
- Reports for platform totals, job status, application status and job application counts.

## Requirements

- Node.js 20 or newer.
- MongoDB local instance or MongoDB Atlas.

## Setup

1. Open this directory in your terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI` to a dedicated Job Board database connection string.
5. Start the development server:

   ```bash
   npm run dev
   ```

The default API port is **4003**. Base URL: `http://localhost:4003/api/v1`.

## Environment variables

| Variable | Description | Default |
| --- | --- | --- |
| `NODE_ENV` | Runtime environment | `development` |
| `PORT` | HTTP port | `4003` |
| `MONGODB_URI` | MongoDB connection string | Required |
| `MAX_RESUME_SIZE_MB` | Maximum uploaded resume size | `5` |

Never commit your real `.env` file or database credentials.

## API reference

### Health

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/health` | API health check |

### Employers

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/employers` | Create an employer |
| GET | `/employers` | List employers; supports `page` and `limit` |
| GET | `/employers/:id` | Get employer details |
| PATCH | `/employers/:id` | Update employer details |
| DELETE | `/employers/:id` | Delete employer if it has no linked jobs |

Required creation fields: `companyName`, `contactName`, `email`.

### Candidates

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/candidates` | Create a candidate profile |
| GET | `/candidates` | List candidates |
| GET | `/candidates/:id` | Get candidate details |
| PATCH | `/candidates/:id` | Update candidate profile |
| DELETE | `/candidates/:id` | Delete candidate when no applications are linked |
| GET | `/candidates/:id/applications` | List a candidate's applications |

Required creation fields: `fullName`, `email`. Optional fields include `phone`, `location`, `headline`, and `skills`.

### Jobs

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/jobs` | Create a job listing |
| GET | `/jobs` | List/search jobs |
| GET | `/jobs/:id` | Get job details |
| PATCH | `/jobs/:id` | Update a job listing |
| DELETE | `/jobs/:id` | Delete a job only when it has no applications |

Job creation requires `employer` (an existing employer ID), `title`, `description`, `location`, and `employmentType`. The default status is `published` when no status is supplied; you can explicitly create a `draft` or `closed` listing using the supported `status` field.

Supported employment types: `full-time`, `part-time`, `contract`, `internship`, `temporary`.

Supported workplace types: `onsite`, `remote`, `hybrid`.

Public job search only returns published, non-expired listings. Draft, closed and expired jobs are excluded from the public list and public job-detail endpoint; the optional admin endpoints can review all listings.

Search query examples:

- `GET /jobs?q=backend`
- `GET /jobs?location=Abuja`
- `GET /jobs?employmentType=full-time`
- `GET /jobs?workplaceType=remote`
- `GET /jobs?location=Lagos&employmentType=contract&page=1&limit=10`


### Resumes

Resume uploads use `multipart/form-data` with the file field named `resume`.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/resumes/:candidateId` | Upload or replace candidate resume |
| GET | `/resumes/:resumeId/download` | Download resume |
| DELETE | `/resumes/:resumeId` | Delete resume |

Allowed extensions/MIME types: PDF, DOC and DOCX. Default maximum size is 5 MB. Files are stored locally in the `uploads/` directory, which is ignored by Git.

### Applications

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/applications` | Apply for a job |
| GET | `/applications` | List applications; supports `job`, `candidate`, `status`, `page`, `limit` |
| GET | `/applications/:id` | Get application details |
| PATCH | `/applications/:id/status` | Update application status |
| PATCH | `/applications/:id/withdraw` | Withdraw an application |

Application creation requires existing `job` and `candidate` IDs. A candidate's current resume is attached automatically when available. A candidate can apply only once to the same job.

Statuses: `submitted`, `reviewing`, `shortlisted`, `rejected`, `hired`, `withdrawn`. Employer status updates accept `reviewing`, `shortlisted`, `rejected` or `hired`.

### Notifications

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/notifications?recipientType=employer&recipient=ID` | List notifications for an employer |
| GET | `/notifications?recipientType=candidate&recipient=ID&unread=true` | List unread candidate notifications |
| PATCH | `/notifications/:id/read` | Mark one notification as read |
| PATCH | `/notifications/read-all` | Mark all notifications for the supplied recipient as read |

For the read-all endpoint, send a JSON body containing `recipientType` (`employer` or `candidate`) and `recipient` (the corresponding MongoDB ID).

### Optional admin and reporting

These endpoints implement the optional admin panel/reporting requirement as administrative APIs. They are not protected by authentication because authentication is intentionally outside this task's agreed scope.

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/admin/reports/overview` | Platform totals and status summaries |
| GET | `/admin/reports/jobs` | Job listings with application counts |
| GET | `/admin/employers` | Review employer records |
| GET | `/admin/candidates` | Review candidate records |
| GET | `/admin/jobs` | Review all job listings |
| PATCH | `/admin/jobs/:id/status` | Change job listing status |
| GET | `/admin/applications` | Review all applications |
| DELETE | `/admin/applications/:id` | Remove an application and its notifications |

## Example request bodies

Create employer:

```json
{
  "companyName": "Acme Technologies",
  "contactName": "Ada Okafor",
  "email": "careers@acme.example",
  "location": "Lagos, Nigeria"
}
```

Create candidate:

```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "location": "Abuja, Nigeria",
  "skills": ["JavaScript", "Node.js", "MongoDB"]
}
```

Create job (replace the employer ID):

```json
{
  "employer": "REPLACE_WITH_EMPLOYER_OBJECT_ID",
  "title": "Backend Developer",
  "description": "Build and maintain REST APIs and database-backed services for our product.",
  "location": "Remote",
  "employmentType": "full-time",
  "workplaceType": "remote",
  "salaryMin": 300000,
  "salaryMax": 500000,
  "currency": "NGN",
  "requirements": ["Node.js", "Express", "MongoDB"]
}
```

Apply for job (replace both IDs):

```json
{
  "job": "REPLACE_WITH_JOB_OBJECT_ID",
  "candidate": "REPLACE_WITH_CANDIDATE_OBJECT_ID",
  "coverLetter": "I am interested in this role because..."
}
```

Update application status:

```json
{
  "status": "shortlisted",
  "employerNote": "Invite candidate for an interview."
}
```

## Important scope and deployment notes

- There is no authentication or authorization in this assignment version. Anyone who can reach the API can call its endpoints, including the admin endpoints. Do not deploy this version with public write access to real candidate data.
- Resume files are stored on the local filesystem. For deployment on platforms with ephemeral filesystems, use persistent storage or a file-storage service before relying on uploaded files in production.
- The API validates request bodies and uploaded file size/type, uses pagination on supported collection endpoints, and applies HTTP security headers and rate limiting.
- Admin list endpoints return up to 200 records; reporting endpoints have their own result limits. Public job search and application listing support pagination as documented above.
- This is a backend API; no frontend UI is included.
