# AI Resume Service Setup Guide

## Overview

The AI service now includes **real LLM provider integration** for Gemini (Google) and OpenAI. The service:

1. **Extracts resume text** from PDF files
2. **Creates embeddings** using embedding models
3. **Stores and retrieves** relevant resume chunks with ChromaDB
4. **Runs LLM analysis** with structured ATS scoring
5. **Merges AI feedback** with LangGraph workflow evaluation
6. **Returns structured JSON** with scores, skills, and suggestions

## Environment Variables

Create a `.env` file in the root directory or set these environment variables:

### AI Provider Selection

```env
# Choose 'gemini' or 'openai'
LLM_PROVIDER=gemini

# Gemini Configuration (Google)
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-1.0
GEMINI_EMBEDDING_MODEL=textembedding-gecko-001

# OpenAI Configuration (Optional)
OPENAI_API_KEY=your-openai-api-key
OPENAI_MODEL=gpt-3.5-turbo-0613
OPENAI_EMBEDDING_MODEL=text-embedding-3-small

# ChromaDB Vector Store
CHROMA_DB_PATH=/data/chroma
```

## Getting API Keys

### Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikeys)
2. Click "Create API Key"
3. Copy your API key to `GEMINI_API_KEY`
4. **Note:** Gemini API is free tier with rate limits; for production, enable billing

### OpenAI API Key

1. Go to [OpenAI Platform](https://platform.openai.com/account/api-keys)
2. Click "Create new secret key"
3. Copy your API key to `OPENAI_API_KEY`
4. **Note:** OpenAI API is paid; you'll need billing enabled

## Architecture

### LangChain Client (`app/langchain/client.py`)

**Responsibilities:**
- **Embeddings**: Creates vector representations of resume/job text
  - Gemini: `embed_content` with `textembedding-gecko-001`
  - OpenAI: `Embedding.acreate` with `text-embedding-3-small`
  - Fallback: SHA256 hash-based pseudo-embeddings
- **LLM Prompting**: Sends structured prompts to the model
  - Gemini: `generate_content` with JSON output parsing
  - OpenAI: `ChatCompletion.acreate` with structured message format
  - JSON parsing: Extracts `ats_score`, `missing_skills`, `strengths`, `suggestions`, `analysis_notes`

**Key Methods:**
- `create_embedding(text: str) -> List[float]`: Generates a 1536-dim vector
- `run_prompt(prompt: str, variables: Dict) -> Dict`: Runs ATS analysis and returns structured result

### Analysis Service (`app/services/analysis_service.py`)

**Workflow:**
1. Extract resume text from PDF
2. Chunk resume into overlapping segments (1200 chars each)
3. Create embeddings for all chunks
4. Persist chunks and embeddings to ChromaDB
5. Query ChromaDB for job-description-relevant resume sections
6. **Run LangChain client** → AI model analysis (with retrieved context)
7. **Run LangGraph workflow** → Receives AI feedback and computes fit_level
8. **Merge results** → Combine AI scores with workflow evaluation

### LangGraph Workflow (`app/langgraph/workflow.py`)

**Responsibilities:**
- Receives AI feedback from LangChain client
- Computes `fit_level`: `high_match` (85+), `good_match` (65-84), `needs_improvement` (<65)
- If no AI feedback: Falls back to local heuristics (optional)
- Returns enriched evaluation with workflow summary

### ChromaDB Service (`app/services/chroma_service.py`)

- Stores resume chunks with embeddings
- Performs semantic retrieval (vector similarity search)
- Returns top 5 most relevant resume segments matching job description

## Analysis Output

### API Response

```json
{
  "resume_id": "uuid",
  "job_description_id": "uuid",
  "resume_text": "...",
  "job_description": "...",
  "retrieved_chunks": [
    {
      "document": "relevant resume excerpt",
      "metadata": {"chunk_index": 0, "source": "/uploads/resume.pdf"},
      "distance": 0.45
    }
  ],
  "ai_output": {
    "provider": "gemini",
    "raw_output": "...",
    "ats_score": 82,
    "missing_skills": ["Leadership", "Kubernetes"],
    "strengths": ["Strong Python", "Project delivery"],
    "suggestions": ["Add cloud certifications"],
    "analysis_notes": "Resume matches core skills...",
    "parsed_output": { ... }
  },
  "ats_score": 82,
  "missing_skills": ["Leadership", "Kubernetes"],
  "strengths": ["Strong Python", "Project delivery"],
  "suggestions": ["Add cloud certifications"],
  "analysis_notes": "Resume matches core skills...",
  "fit_level": "good_match",
  "workflow_summary": { ... }
}
```

## Prompt Structure

The ATS evaluation prompt sent to the LLM:

```
You are an ATS-aware resume scoring assistant.

Input:
- resume_text: extracted text from the resume PDF
- job_description: job description text
- retrieved_chunks: [
    {
      "document": "relevant resume sections from ChromaDB",
      "metadata": {...},
      "distance": 0.45
    }
  ]

Produce valid JSON output only with:
- ats_score: integer 0-100
- missing_skills: list of keywords
- strengths: list of strong elements
- suggestions: list of improvements
- analysis_notes: short summary
```

## Error Handling

- **Missing API Key**: Raises `ValueError` during initialization
- **LLM API Failure**: Falls back to mock scoring with reasonable defaults
- **JSON Parse Error**: Returns fallback output with default scores
- **PDF Extract Error**: Returns empty string; analysis continues with truncated text

## Performance Considerations

- **Embeddings**: Gemini ~200ms, OpenAI ~100ms per call
- **LLM Prompting**: Gemini ~3-5s, OpenAI ~2-4s per call
- **ChromaDB Retrieval**: ~50ms for similarity search
- **Total Analysis**: ~5-10 seconds per resume

## Testing

### Test with Gemini (No API key needed for imports)

```python
import os
os.environ['GEMINI_API_KEY'] = 'test-key'

from app.langchain.client import LangChainClient
from app.services.analysis_service import AnalysisService

client = LangChainClient()
print(f"Provider: {client.provider}")  # Should print 'gemini'

service = AnalysisService()
# Then run with real PDFs and job descriptions
```

### Test with OpenAI

```bash
export LLM_PROVIDER=openai
export OPENAI_API_KEY=sk-...
python -m uvicorn app.main:app --reload
```

## Running the Service

```bash
# Install dependencies
poetry install

# Run AI service
uvicorn app.main:app --host 0.0.0.0 --port 8000

# Or with Docker
docker-compose up ai-service
```

## Backend Integration

The Node.js backend calls the AI service:

```typescript
const response = await fetch('http://localhost:8000/ai/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    resume_id: 'uuid',
    resume_path: '/uploads/resume.pdf',
    job_description_id: 'uuid',
    job_description: 'Job title: Senior Engineer...'
  })
});

const result = await response.json();
// result.ats_score, result.missing_skills, etc.
```

## Next Steps

1. **Add custom prompts** in `app/langchain/prompts.py` for specific industries
2. **Implement caching** for repeated job descriptions
3. **Add confidence scores** alongside ATS score
4. **Support batch analysis** for multiple resumes at once
5. **Add fine-tuning** for domain-specific terminology

---

For issues, check logs in the Docker container or terminal output.
