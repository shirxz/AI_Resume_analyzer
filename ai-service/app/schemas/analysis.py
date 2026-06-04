from pydantic import BaseModel
from typing import List, Any

class AnalysisResponse(BaseModel):
    resume_id: str
    job_description_id: str
    ats_score: float
    missing_skills: List[str]
    suggestions: List[str]
    raw_output: Any
