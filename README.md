# HireSense AI – AI-Powered Job Management & Resume Intelligence Platform

## 1. Project Overview
**HireSense AI** is a full-stack recruitment platform with a real Retrieval-Augmented Generation (RAG) pipeline. Candidates can upload PDF resumes, analyze them against job descriptions using semantic vector retrieval and grounded AI insights, apply to jobs, track application timelines, and chat with an AI Resume Assistant. HR/Recruiters can post, edit, and deactivate jobs, review applicants, update statuses, and view deterministic + AI-ranked candidate leaderboards.

## 2. Problem Statement
Traditional job portals rely on brittle keyword matching or opaque LLM prompts that hallucinate candidate qualifications. HireSense AI solves this by combining:
- **Local semantic embeddings (`all-MiniLM-L6-v2`) + ChromaDB** for true vector retrieval.
- **Deterministic compatibility scoring** (Skills 60%, Experience 20%, Projects 15%, Education 5%) with skill synonym normalization.
- **Evidence-grounded Gemini LLM generation** that cites actual extracted resume chunks and never invents skills or experience.

## 3. Features
- **Authentication & RBAC**: JWT + `bcryptjs` registration/login with strict `candidate` and `hr` role separation and resource ownership checks.
- **Candidate Dashboard**: Overview metrics, job search with filters & pagination, PDF resume upload/preview/replace/delete (<=5MB), RAG-based resume analysis with score breakdown & evidence, application tracking with status timeline, and AI Resume Assistant chatbot.
- **HR Dashboard**: Overview metrics & Recharts status distribution chart, full Job CRUD (create, edit, activate/deactivate, safe delete), applicant table with status updates, and AI Candidate Ranking view.
- **Graceful Degradation**: If `GEMINI_API_KEY` is missing or the Gemini API is unavailable, the platform automatically falls back to deterministic skill-matching scoring without crashing.

## 4. Technology Stack
- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React, Recharts, React Hot Toast
- **Main Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Multer, Express Validator, Helmet, CORS, Express Rate Limit
- **AI / RAG Microservice**: Python 3.12, FastAPI, PyMuPDF (`fitz`), LangChain Text Splitters, Sentence Transformers (`all-MiniLM-L6-v2`), ChromaDB (persistent local store), Google Gemini API (`google-generativeai`), Pydantic

## 5. System & RAG Architecture
See [docs/architecture.md](docs/architecture.md) for full Mermaid system and RAG sequence diagrams.

### RAG Pipeline Summary
1. **Ingestion**: Uploaded PDF -> PyMuPDF text extraction -> regex cleaning & section/skill extraction -> `RecursiveCharacterTextSplitter` (1000 chars, 150 overlap) -> `all-MiniLM-L6-v2` embeddings -> persistent ChromaDB (`resume_chunks` collection) with `candidate_id` + `resume_id` metadata.
2. **Retrieval**: Job description is chunked & embedded into `job_chunks`. Query embedding retrieves top-k `resume_chunks` (strictly filtered by `$and: [candidate_id, resume_id]`) and `job_chunks`.
3. **Scoring & Generation**: Deterministic scoring runs in `scoring_service.py`; retrieved chunks + score are sent to Gemini with anti-prompt-injection framing to produce structured JSON with supporting evidence. Results are cached in MongoDB (`ResumeAnalysis`) by `resumeId + jobId + documentVersion`.

## 6. Database Schema & API Documentation
- **Database Schema**: [docs/database-schema.md](docs/database-schema.md)
- **API Documentation**: [docs/api-documentation.md](docs/api-documentation.md)

## 7. Folder Structure
```
hiresense-ai/
├── client/                  # React + Vite + Tailwind frontend
│   └── src/
│       ├── components/      # Layout sidebars & UI components
│       ├── context/         # AuthContext
│       ├── pages/           # public, auth, candidate, hr pages
│       ├── routes/          # ProtectedRoute
│       └── services/        # Axios API client
├── server/                  # Node.js + Express + MongoDB backend
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Auth, Job, Resume, Analysis, Application, HR
│   │   ├── middleware/      # JWT protect/authorize, Multer PDF upload
│   │   ├── models/          # Mongoose schemas & indexes
│   │   ├── routes/          # Versioned /api/v1/ routes
│   │   └── validators/      # express-validator rules
│   └── uploads/resumes/     # Protected local PDF storage
├── ai-service/              # Python FastAPI RAG microservice
│   ├── app/
│   │   ├── api/             # resume_routes.py, analysis_routes.py
│   │   ├── schemas/         # Pydantic request/response models
│   │   ├── services/        # pdf_extractor, text_cleaner, chunker, embedding, vector_store, scoring, gemini, rag_pipeline
│   │   └── utils/           # security, exceptions
│   └── chroma_db/           # Persistent ChromaDB storage
├── docs/                    # architecture.md, database-schema.md, api-documentation.md
├── scripts/seed.js          # Demo users & 5 sample jobs
├── .env.example
└── .gitignore
```

## 8. Installation & Setup

### Prerequisites
- Node.js v18+ (tested on v22.17.0)
- Python 3.10+ (tested on 3.12.1)
- MongoDB running locally on `127.0.0.1:27017`

### 1. Environment Variables
Copy `.env.example` files in `server/`, `ai-service/`, and `client/` to `.env`:
- **`server/.env`**: `PORT=5000`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL=http://localhost:5173`, `AI_SERVICE_URL=http://localhost:8000`, `AI_SERVICE_SECRET`
- **`ai-service/.env`**: `AI_SERVICE_SECRET`, `GEMINI_API_KEY` (optional — deterministic fallback works without it), `GEMINI_MODEL=gemini-1.5-flash`, `CHROMA_DB_PATH=./chroma_db`, `EMBEDDING_MODEL=all-MiniLM-L6-v2`
- **`client/.env`**: `VITE_API_URL=http://localhost:5000/api/v1`

### 2. Install Dependencies
```bash
# Backend
cd server && npm install

# Frontend
cd ../client && npm install

# AI Microservice
cd ../ai-service && pip install -r requirements.txt
```

### 3. Initialize & Seed Database
Ensure MongoDB is running, then run:
```bash
cd server && npm run seed
```
This creates:
- **HR Demo Account**: `hr@hiresense.ai` / `Demo@1234`
- **Candidate Demo Account**: `candidate@hiresense.ai` / `Demo@1234`
- **5 Sample Jobs** across Full-Stack, ML, DevOps, UI/UX, and Data Analytics.

### 4. Run All Three Services
Open three terminals:
```bash
# Terminal 1: Node.js Backend (Port 5000)
cd server && npm run dev

# Terminal 2: Python AI/RAG Microservice (Port 8000)
cd ai-service && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 3: React Frontend (Port 5173)
cd client && npm run dev
```

## 9. AI Models & Estimated Running Cost
- **Embedding Model**: `sentence-transformers/all-MiniLM-L6-v2` — runs 100% locally on CPU (**$0/month**).
- **Vector Database**: ChromaDB `PersistentClient` — runs locally on disk (**$0/month**).
- **LLM**: Google Gemini (`gemini-1.5-flash`) — used only for final analysis synthesis and resume Q&A (never for PDF extraction, embeddings, or scoring). MongoDB caching (`resumeId + jobId + documentVersion`) prevents duplicate LLM calls. Eligible for Gemini API free tier; paid usage is ~$0.075 / 1M input tokens.

## 10. Assumptions & Security Considerations
- **Assumptions**: Local MongoDB and local disk storage (`uploads/resumes/`) are used for zero-cost local demonstration. Scanned image-only PDFs without embedded text are rejected with a 422 error rather than running OCR.
- **Security**: Passwords hashed with `bcryptjs` (12 rounds), Helmet headers, CORS restricted to `CLIENT_URL`, rate limiting (100 req/15m), PDF MIME/size validation, authenticated PDF streaming (no public static URLs), internal secret header between Node.js and FastAPI, and prompt-injection defense.

## 11. Known Limitations & Future Improvements
- **Limitations**: First-time startup of the AI service downloads `all-MiniLM-L6-v2` (~90MB) from Hugging Face if not cached. Resume PDFs are stored on local disk rather than S3/Cloud Storage.
- **Future Improvements**: Add OCR fallback (Tesseract) for scanned resumes, WebSocket/SSE real-time ingestion notifications, automated Jest/Pytest CI suite, and multi-resume profiles per candidate.
