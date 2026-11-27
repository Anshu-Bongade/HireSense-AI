# HireSense AI — REST API Documentation

Base URL (Main Backend): `http://localhost:5000/api/v1`  
Authentication: Bearer JWT in `Authorization: Bearer <token>` header.

All responses follow a consistent envelope:
```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

---

## 1. Authentication (`/auth`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Register a new `candidate` or `hr` user |
| `POST` | `/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/auth/me` | Protected | Get current authenticated user profile |
| `POST` | `/auth/logout` | Protected | Logout acknowledgement |

**Register Request (`POST /auth/register`)**:
```json
{
  "name": "Alex Kumar",
  "email": "alex@example.com",
  "password": "Password123",
  "role": "candidate"
}
```

---

## 2. Jobs (`/jobs`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/jobs` | Public | List active jobs (`?search=&location=&experience=&skills=&page=1&limit=10`) |
| `GET` | `/jobs/:id` | Public | Get single job details |
| `POST` | `/jobs` | HR | Create a new job posting |
| `PUT` | `/jobs/:id` | HR (owner) | Update job posting |
| `PATCH` | `/jobs/:id/status` | HR (owner) | Activate or deactivate job (`{ "isActive": false }`) |
| `DELETE` | `/jobs/:id` | HR (owner) | Delete job (deactivates instead if applications exist) |

---

## 3. Resumes (`/resumes`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `POST` | `/resumes/upload` | Candidate | Upload PDF resume (`multipart/form-data`, field `resume`, max 5MB) |
| `GET` | `/resumes/me` | Candidate | Get current candidate's uploaded resume & extracted metadata |
| `GET` | `/resumes/:id` | Protected | Get resume metadata |
| `GET` | `/resumes/:id/file` | Protected | Stream PDF file (candidates restricted to own resume) |
| `DELETE` | `/resumes/:id` | Candidate (owner) | Delete resume file and database record |

---

## 4. Resume Analysis (`/analysis`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `POST` | `/analysis/analyze` | Candidate | Run RAG analysis (`{ "jobId": "...", "resumeId": "..." }`) |
| `GET` | `/analysis/job/:jobId` | Candidate | Get latest analysis for a specific job |
| `GET` | `/analysis/:id` | Candidate (owner) | Get analysis by ID |

---

## 5. Applications (`/applications`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `POST` | `/applications` | Candidate | Apply to an active job (`{ "jobId": "...", "resumeId": "..." }`) |
| `GET` | `/applications/me` | Candidate | List candidate's applications & status history |
| `GET` | `/applications/:id` | Candidate (owner) | Get single application detail |
| `PATCH` | `/applications/:id/status` | HR (job owner) | Update application status (`Applied`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`) |

---

## 6. HR Dashboard & AI Assistant (`/hr`)

| Method | Endpoint | Auth / Role | Description |
|---|---|---|---|
| `GET` | `/hr/dashboard/stats` | HR | Get HR overview metrics & status breakdown chart data |
| `GET` | `/hr/candidate/stats` | Candidate | Get candidate overview metrics & recent jobs |
| `GET` | `/hr/jobs` | HR | List all jobs created by the authenticated HR user |
| `GET` | `/hr/jobs/:jobId/applicants` | HR (job owner) | List applicants for a job sorted by compatibility score |
| `GET` | `/hr/jobs/:jobId/ranking` | HR (job owner) | Get ranked applicants with matching/missing skills & summary |
| `POST` | `/hr/ai/resume-chat` | Candidate | Chat with AI Resume Assistant (`{ "resumeId": "...", "message": "...", "history": [] }`) |

---

## 7. Python AI / RAG Microservice (`http://localhost:8000`)

All `/api/v1/*` endpoints require `X-Internal-Secret` header matching `AI_SERVICE_SECRET`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Service health and Gemini configuration status |
| `POST` | `/api/v1/resume/ingest` | Extract PDF text, chunk, embed (`all-MiniLM-L6-v2`), store in ChromaDB |
| `POST` | `/api/v1/analysis/analyze` | Retrieve chunks from ChromaDB, compute deterministic score, generate Gemini JSON analysis |
| `POST` | `/api/v1/resume/chat` | Retrieve relevant resume chunks and answer candidate question |
