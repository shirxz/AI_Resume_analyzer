from fastapi import APIRouter
from pydantic import BaseModel
from app.services.analysis_service import AnalysisService

class AnalysisRequest(BaseModel):
    resume_id: str
    resume_path: str
    job_description_id: str
    job_description: str

router = APIRouter()
service = AnalysisService()

@router.post('/analyze')
async def analyze_resume(payload: AnalysisRequest):
    return await service.analyze(payload.resume_id, payload.resume_path, payload.job_description_id, payload.job_description)
