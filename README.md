# AI Resume Analyzer & Job Matcher

A production-ready AI Resume Analyzer and Job Matcher platform.

## Architecture

- `frontend/` — Next.js 15 application with TypeScript, TailwindCSS, and Shadcn UI.
- `backend/` — Express.js REST API with TypeScript, JWT auth, PostgreSQL, and ChromaDB integration.
- `ai-service/` — Python FastAPI service for LangChain and LangGraph AI workflows.
- `infra/` — Docker and compose configuration.

## Next Steps

1. Install dependencies in each package.
2. Configure environment variables from `.env.example`.
3. Start services using `docker-compose`.
