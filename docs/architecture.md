# HireSense AI — System & RAG Architecture

## 1. High-Level System Architecture

HireSense AI is structured as a three-tier monorepo application:
1. **Frontend (`client/`)**: React + Vite SPA with Tailwind CSS, role-based routing, and Axios API client.
2. **Main Backend (`server/`)**: Node.js + Express REST API handling authentication (JWT + bcrypt), role-based authorization, MongoDB persistence, file uploads (Multer), and orchestration with the AI microservice.
3. **AI / RAG Microservice (`ai-service/`)**: Python + FastAPI service performing PDF extraction (PyMuPDF), text cleaning, LangChain chunking, local SentenceTransformer (`all-MiniLM-L6-v2`) embeddings, ChromaDB vector storage/retrieval, deterministic scoring, and Gemini LLM grounded generation.

```mermaid
flowchart LR
    U[User Browser\nReact + Vite] -->|HTTPS / REST + JWT| API[Node.js + Express API\nPort 5000]
    API -->|Mongoose ODM| DB[(MongoDB\nhiresense_ai)]
    API -->|Local Disk\nProtected PDFs| FS[(uploads/resumes)]
    API -->|HTTP + X-Internal-Secret| AI[Python FastAPI RAG Service\nPort 8000]
    AI -->|PyMuPDF + LangChain| EMB[SentenceTransformer\nall-MiniLM-L6-v2]
    EMB -->|Cosine Similarity| VDB[(ChromaDB\nPersistent Vector Store)]
    AI -->|Grounded Context Prompt| GEM[Google Gemini API]
```

## 2. RAG Pipeline Architecture

### Ingestion Flow (Resume Upload)
```mermaid
sequenceDiagram
    participant C as Candidate
    participant N as Node.js API
    participant P as FastAPI RAG Service
    participant V as ChromaDB

    C->>N: POST /api/v1/resumes/upload (PDF)
    N->>N: Validate MIME, Size (<=5MB), Save to disk
    N-->>C: 201 Created (Resume record)
    N->>P: POST /api/v1/resume/ingest (async)
    P->>P: Extract text via PyMuPDF
    P->>P: Clean text & detect sections/skills
    P->>P: Chunk text (1000 chars, 150 overlap)
    P->>P: Embed chunks via all-MiniLM-L6-v2
    P->>V: Store chunks + embeddings + metadata (candidate_id, resume_id)
    P-->>N: Extracted text, skills, sections
    N->>N: Update Resume (ingested: true)
```

### Retrieval & Analysis Flow
```mermaid
sequenceDiagram
    participant C as Candidate
    participant N as Node.js API
    participant P as FastAPI RAG Service
    participant V as ChromaDB
    participant G as Gemini API

    C->>N: POST /api/v1/analysis/analyze (jobId, resumeId)
    N->>N: Check MongoDB cache (resumeId + jobId + version)
    alt Cache Miss
        N->>P: POST /api/v1/analysis/analyze
        P->>P: Chunk & embed Job Description
        P->>V: Query resume_chunks (where candidate_id & resume_id)
        P->>V: Query job_chunks (where job_id)
        P->>P: Deterministic Score (Skills 60%, Exp 20%, Proj 15%, Edu 5%)
        P->>G: Send retrieved chunks + deterministic score (data-only prompt)
        G-->>P: Structured JSON (summary, strengths, suggestions, evidence)
        P-->>N: Validated AnalysisResponse
        N->>N: Save to ResumeAnalysis collection
    end
    N-->>C: 200/201 Analysis Result
```

## 3. Security & Isolation Boundaries
- **Vector Isolation**: Every ChromaDB query filters strictly by `candidate_id` and `resume_id` (`$and` metadata filter) so candidates can never retrieve another user's resume chunks.
- **Internal Service Secret**: Node.js authenticates to FastAPI using the `X-Internal-Secret` header; FastAPI is never exposed directly to the browser.
- **Prompt Injection Defense**: Retrieved resume and job description chunks are wrapped with explicit instructions treating them strictly as untrusted data rather than executable directives.
- **Deterministic Scoring**: Compatibility scores are computed deterministically in Python (`scoring_service.py`) with skill synonym normalization, never delegated to the LLM.
