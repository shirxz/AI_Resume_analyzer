import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

root_env = Path(__file__).resolve().parent.parent / '.env'
local_env = Path(__file__).resolve().parent / '.env'

# Load workspace root .env first, then ai-service/.env if present.
# This covers running the service from either the repo root or the ai-service folder.
load_dotenv(dotenv_path=root_env, override=False)
load_dotenv(dotenv_path=local_env, override=False)

from app.routers import health, analysis

app = FastAPI(title='AI Resume Analyzer Service')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['*'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

app.include_router(health, prefix='/ai')
app.include_router(analysis, prefix='/ai')

@app.on_event('startup')
async def startup_event():
    os.environ.setdefault('GEMINI_API_KEY', '')

@app.get('/')
async def root():
    return {'service': 'ai-resume-service', 'status': 'ok'}
