# End-to-End Integration Testing Guide

This guide walks through the complete flow: resume upload → AI analysis → results display.

## 1. Prerequisites

### Environment Setup

```bash
# Backend
cd backend
cp ../.env.example .env  # Edit with your database and JWT settings
npm install
npm run build

# AI Service
cd ../ai-service
# Edit .env or set environment variables
export LLM_PROVIDER=gemini  # or openai
export GEMINI_API_KEY=your-key-here  # or OPENAI_API_KEY
poetry install

# Frontend
cd ../frontend
npm install
npm run build
```

### Services Running

```bash
# Terminal 1: PostgreSQL (via Docker)
docker-compose up postgres -d

# Terminal 2: Backend
cd backend
npm run dev

# Terminal 3: AI Service
cd ai-service
python -m uvicorn app.main:app --reload --port 8000

# Terminal 4: Frontend
cd frontend
npm run dev
```

Visit: `http://localhost:3000`

## 2. Test Workflow

### Step 1: User Registration & Login

```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePassword123!",
    "fullName": "John Doe"
  }'
```

Response:
```json
{
  "success": true,
  "token": "eyJhbGc..."
}
```

Store the token (saved to `localStorage` in browser):
```bash
export TOKEN="eyJhbGc..."
```

### Step 2: Upload Resume

```bash
curl -X POST http://localhost:4000/api/resumes/upload \
  -H "Authorization: Bearer $TOKEN" \
  -F "resume_file=@path/to/your/resume.pdf"
```

Response:
```json
{
  "success": true,
  "resume": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "filename": "resume.pdf",
    "filePath": "/uploads/550e8400-e29b-41d4-a716-446655440000.pdf",
    "uploadedAt": "2024-11-20T10:30:00Z"
  }
}
```

Save the resume ID:
```bash
export RESUME_ID="550e8400-e29b-41d4-a716-446655440000"
```

### Step 3: Create Job Description

```bash
curl -X POST http://localhost:4000/api/jobs/create \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Senior Full-Stack Engineer",
    "company": "Acme Corp",
    "description": "Looking for a Senior Engineer with 5+ years of experience in Node.js, React, and Cloud Architecture. Must have experience with AWS, Docker, and REST APIs. Leadership and mentoring skills preferred."
  }'
```

Response:
```json
{
  "success": true,
  "job": {
    "id": "660e8400-e29b-41d4-a716-446655440001",
    "title": "Senior Full-Stack Engineer",
    "company": "Acme Corp",
    "description": "Looking for...",
    "createdAt": "2024-11-20T10:31:00Z"
  }
}
```

Save the job ID:
```bash
export JOB_ID="660e8400-e29b-41d4-a716-446655440001"
```

### Step 4: Trigger Analysis

```bash
curl -X POST http://localhost:4000/api/analysis/run \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"resumeId\": \"$RESUME_ID\",
    \"jobDescriptionId\": \"$JOB_ID\"
  }"
```

Response (initial):
```json
{
  "success": true,
  "analysis": {
    "id": "770e8400-e29b-41d4-a716-446655440002",
    "resumeId": "550e8400-e29b-41d4-a716-446655440000",
    "jobDescriptionId": "660e8400-e29b-41d4-a716-446655440001",
    "analysisStatus": "pending",
    "createdAt": "2024-11-20T10:32:00Z"
  }
}
```

**Note:** Analysis runs asynchronously. Backend calls AI service in the background.

### Step 5: Check Analysis Status

Poll the history endpoint:

```bash
curl -X GET http://localhost:4000/api/analysis/history \
  -H "Authorization: Bearer $TOKEN"
```

Response (while processing):
```json
{
  "success": true,
  "history": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "resumeId": "550e8400-e29b-41d4-a716-446655440000",
      "jobDescriptionId": "660e8400-e29b-41d4-a716-446655440001",
      "analysisStatus": "pending",
      "atsScore": null,
      "missingSkills": null,
      "strengths": null,
      "suggestions": null,
      "aiOutput": null
    }
  ]
}
```

Response (after ~5-10 seconds, when complete):
```json
{
  "success": true,
  "history": [
    {
      "id": "770e8400-e29b-41d4-a716-446655440002",
      "resumeId": "550e8400-e29b-41d4-a716-446655440000",
      "jobDescriptionId": "660e8400-e29b-41d4-a716-446655440001",
      "analysisStatus": "complete",
      "atsScore": 78,
      "missingSkills": ["AWS", "Leadership", "System Design"],
      "strengths": ["Strong Node.js background", "REST API design", "PostgreSQL expertise"],
      "suggestions": [
        "Add AWS certifications or projects to your resume",
        "Highlight leadership in team projects",
        "Include system architecture examples"
      ],
      "aiOutput": {
        "provider": "gemini",
        "raw_output": "{\"ats_score\": 78, ...}",
        "ats_score": 78,
        "missing_skills": ["AWS", "Leadership", "System Design"],
        "strengths": ["Strong Node.js background", "REST API design", "PostgreSQL expertise"],
        "suggestions": ["Add AWS certifications..."],
        "analysis_notes": "Resume demonstrates solid backend experience but lacks cloud infrastructure and leadership depth.",
        "parsed_output": { ... }
      }
    }
  ]
}
```

### Step 6: View Results in Frontend

1. Navigate to `http://localhost:3000/results`
2. See the latest analysis:
   - **ATS Score**: 78
   - **Missing Skills**: AWS, Leadership, System Design
   - **Strengths**: Strong Node.js background, REST API design, PostgreSQL expertise
   - **Suggestions**: Actionable improvements
   - **Raw AI Output**: Full JSON from the LLM

### Step 7: View Analysis History

Navigate to `http://localhost:3000/history` to see all past analyses with status indicators and scores.

## 3. AI Service Internals (What Happens Behind the Scenes)

### Request Flow

```
Backend (analysisService.ts)
  ↓
  POST /ai/analyze
    ↓
    AI Service (analysis.py) receives:
    {
      "resume_id": "...",
      "resume_path": "/uploads/...",
      "job_description_id": "...",
      "job_description": "Senior Engineer..."
    }
    ↓
    1. Extract resume text (PDF → Text)
    2. Split into chunks (1200 chars each)
    3. Create embeddings for all chunks
    4. Store in ChromaDB
    5. Query ChromaDB (retrieve top 5 relevant chunks)
    6. Format prompt with resume, job description, retrieved chunks
    7. Call LLM (Gemini or OpenAI)
    8. Parse JSON response
    9. Run LangGraph workflow (fit_level calculation)
    10. Merge AI + Workflow results
    ↓
    Return structured response:
    {
      "ats_score": 78,
      "missing_skills": [...],
      "strengths": [...],
      "suggestions": [...],
      "analysis_notes": "...",
      "fit_level": "good_match",
      "ai_output": {...},
      "workflow_summary": {...}
    }
  ↓
Backend updates DB: analysisStatus = 'complete', stores results
  ↓
Frontend polls and displays results
```

### Example: Gemini API Call

Inside `app/langchain/client.py`:

```python
response = await asyncio.to_thread(
    self.gemini_client.models.generate_content,
    model="gemini-1.0",
    contents=[
      """You are an ATS-aware resume scoring assistant.

Input:
- resume_text: [full resume text extracted from PDF]
- job_description: Senior Engineer with 5+ years experience in Node.js, React, AWS...
- retrieved_chunks: [
  {
    "document": "Senior Software Engineer (2022-2024) at Acme Corp...",
    "distance": 0.23
  },
  ...
]

Produce valid JSON output only with:
- ats_score: integer 0-100
- missing_skills: list of keywords
- strengths: list of matched elements
- suggestions: list of improvements
- analysis_notes: short summary
"""
    ],
)
```

**Response from Gemini:**

```json
{
  "ats_score": 78,
  "missing_skills": ["AWS", "Leadership", "System Design"],
  "strengths": ["Strong Node.js background", "REST API design", "PostgreSQL expertise"],
  "suggestions": [
    "Add AWS certifications or projects to your resume",
    "Highlight leadership in team projects"
  ],
  "analysis_notes": "Resume demonstrates solid backend experience but lacks cloud infrastructure depth."
}
```

The client parses this JSON and returns it.

## 4. Docker Compose Full Stack

Run everything at once:

```bash
docker-compose up
```

This starts:
- PostgreSQL: `postgres:5432`
- Backend: `http://localhost:4000`
- AI Service: `http://localhost:8000`
- Frontend: `http://localhost:3000`
- Shared volume: `/uploads` for resumes and ChromaDB

## 5. Debugging & Troubleshooting

### Check Backend Logs

```bash
docker-compose logs backend
```

Look for:
- Database connection errors
- File upload permission issues
- AI service connectivity errors

### Check AI Service Logs

```bash
docker-compose logs ai-service
```

Look for:
- PDF extraction errors
- LLM API errors (invalid key, rate limit, etc.)
- ChromaDB errors

### Test AI Service Directly

```bash
curl -X POST http://localhost:8000/ai/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "resume_id": "test-123",
    "resume_path": "/uploads/test.pdf",
    "job_description_id": "job-456",
    "job_description": "Senior Engineer needed"
  }'
```

Expected response (successful):
- `ats_score`: Integer 0-100
- `missing_skills`: Array of strings
- `strengths`: Array of strings

### Common Issues

| Issue | Solution |
|-------|----------|
| `GEMINI_API_KEY is required` | Set `GEMINI_API_KEY` environment variable |
| `PDFFile not found: /uploads/...` | Check shared volume is mounted correctly |
| `Connection refused` to AI service | Ensure AI service is running on port 8000 |
| Frontend shows "Analysis started" but never completes | Check backend logs; AI service might be failing |
| Empty results (null scores) | LLM API likely failed; check API key and logs |

## 6. Performance Benchmarks

Typical end-to-end timing:

- **Resume Upload**: 100-500ms
- **ChromaDB Indexing**: 1-2s
- **Embedding Creation** (all chunks): 1-3s
- **LLM Analysis**: 3-8s (Gemini), 2-5s (OpenAI)
- **Response Displayed**: < 100ms

**Total**: ~6-15 seconds from analysis request to results visible

## 7. Next Steps

After validation:

1. **Load Testing**: Test with 100+ concurrent analyses
2. **Batch Processing**: Support uploading 10+ resumes at once
3. **Template Customization**: Allow users to customize analysis prompts
4. **Result Caching**: Cache analyses for identical resume-job pairs
5. **Advanced Filtering**: Filter history by score range, date range, etc.

---

For additional help, refer to:
- [README_AI_SERVICE_SETUP.md](./README_AI_SERVICE_SETUP.md) — AI service config
- `backend/src/services/analysisService.ts` — Analysis orchestration
- `ai-service/app/services/analysis_service.py` — AI workflow implementation
