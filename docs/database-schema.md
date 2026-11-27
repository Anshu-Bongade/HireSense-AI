# HireSense AI — Database Schema

MongoDB database (`hiresense_ai`) managed via Mongoose ODM (`server/src/models/`).

## Collections

### 1. `users` (`User`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `name` | String | Required, trimmed |
| `email` | String | Required, unique, lowercase, trimmed |
| `password` | String | Required, min 6 chars, hashed with `bcryptjs` (cost 12); stripped in `toJSON()` |
| `role` | String | Enum: `['candidate', 'hr']`, required |
| `createdAt` | Date | Auto-generated |
| `updatedAt` | Date | Auto-generated |

### 2. `jobs` (`Job`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `title` | String | Required, text-indexed |
| `company` | String | Required, text-indexed |
| `location` | String | Required |
| `employmentType` | String | Enum: `['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']` |
| `experience` | String | Required (e.g. `"2-4 years"`) |
| `salaryRange` | String | Optional |
| `requiredSkills` | `[String]` | Array of required skills |
| `preferredSkills` | `[String]` | Array of preferred skills |
| `description` | String | Required, text-indexed |
| `responsibilities` | String | Optional |
| `qualifications` | String | Optional |
| `deadline` | Date | Optional |
| `isActive` | Boolean | Default `true` |
| `createdBy` | ObjectId | Ref `User` (HR owner), required |
| `createdAt`, `updatedAt` | Date | Auto-generated |

**Indexes**:
- Text index on `{ title: 'text', company: 'text', description: 'text' }`
- Compound index `{ createdBy: 1, isActive: 1 }`

### 3. `resumes` (`Resume`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `candidateId` | ObjectId | Ref `User`, required, indexed |
| `originalFileName` | String | Required |
| `secureFilePath` | String | Local path inside `server/uploads/resumes/` |
| `extractedText` | String | Extracted text from PyMuPDF |
| `extractedSkills` | `[String]` | Skills detected during ingestion |
| `education` | String | Extracted education section |
| `experience` | String | Extracted experience section |
| `projects` | String | Extracted projects section |
| `documentVersion` | Number | Incremented on resume replacement |
| `ingested` | Boolean | `true` once vector indexing completes |
| `uploadedAt` | Date | Default `Date.now` |

### 4. `applications` (`Application`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `candidateId` | ObjectId | Ref `User`, required |
| `jobId` | ObjectId | Ref `Job`, required, indexed |
| `resumeId` | ObjectId | Ref `Resume`, required |
| `resumeVersion` | Number | Snapshot of `documentVersion` at apply time |
| `compatibilityScore` | Number | Cached score (0–100) or `null` |
| `analysisId` | ObjectId | Ref `ResumeAnalysis` |
| `status` | String | Enum: `['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected']` |
| `statusHistory` | `[{ status, changedAt, note }]` | Audit trail of status updates |
| `appliedAt` | Date | Default `Date.now` |

**Indexes**:
- **Unique compound index**: `{ candidateId: 1, jobId: 1 }` (enforces one application per candidate per job)
- Index on `{ jobId: 1 }`

### 5. `resumeanalyses` (`ResumeAnalysis`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `candidateId` | ObjectId | Ref `User`, required |
| `resumeId` | ObjectId | Ref `Resume`, required |
| `jobId` | ObjectId | Ref `Job`, required |
| `compatibilityScore` | Number | 0–100 |
| `scoreBreakdown` | Object | `{ skillsScore, experienceScore, projectsScore, educationScore }` |
| `matchingSkills` | `[String]` | Skills matched |
| `missingSkills` | `[String]` | Required skills not found |
| `relevantExperience` | `[String]` | AI-extracted experience points |
| `relevantProjects` | `[String]` | AI-extracted project points |
| `strengths` | `[String]` | Evidence-backed strengths |
| `improvementSuggestions` | `[String]` | Actionable suggestions |
| `summary` | String | Short comparison summary |
| `evidence` | `[{ claim, source, supporting_text }]` | Supporting resume quotes |
| `analysisVersion` | Number | Matches `resume.documentVersion` for caching |
| `aiAvailable` | Boolean | `false` if fallback deterministic mode was used |

**Indexes**:
- Compound index `{ candidateId: 1, resumeId: 1, jobId: 1 }`

### 6. `chathistories` (`ChatHistory`)
Stores optional candidate chat sessions (`candidateId`, `resumeId`, `messages: [{ role, content, timestamp }]`).
