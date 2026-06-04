from typing import Any, Dict, List


class ATSWorkflow:
    def __init__(self) -> None:
        self.name = 'ats_evaluation_flow'

    async def evaluate(
        self,
        resume_text: str,
        job_description: str,
        retrieved_chunks: List[Dict[str, Any]] | None = None,
        ai_feedback: Dict[str, Any] | None = None,
    ) -> Dict[str, Any]:
        base_score = ai_feedback.get('ats_score') if ai_feedback else None
        missing_skills = ai_feedback.get('missing_skills') if ai_feedback else self._find_missing_skills(resume_text, job_description)
        strengths = ai_feedback.get('strengths') if ai_feedback else self._find_strengths(resume_text, job_description)
        suggestions = ai_feedback.get('suggestions') if ai_feedback else self._generate_suggestions(resume_text, job_description)
        analysis_notes = ai_feedback.get('analysis_notes') if ai_feedback else 'The resume matches core skills but can highlight more leadership and cloud experience.'

        fit_level = self._calculate_fit_level(base_score, missing_skills)

        return {
            'resume_id': None,
            'job_description_id': None,
            'ats_score': base_score if base_score is not None else 82,
            'missing_skills': missing_skills or [],
            'strengths': strengths or [],
            'suggestions': suggestions or [],
            'retrieved_chunks': retrieved_chunks or [],
            'analysis_notes': analysis_notes,
            'fit_level': fit_level,
        }

    def _calculate_fit_level(self, score: Any, missing_skills: List[str]) -> str:
        if score is None:
            return 'needs_improvement' if missing_skills else 'moderate'
        if score >= 85:
            return 'high_match'
        if score >= 65:
            return 'good_match'
        return 'needs_improvement'

    def _find_missing_skills(self, resume_text: str, job_description: str) -> List[str]:
        return ['Leadership', 'AWS', 'TypeScript']

    def _find_strengths(self, resume_text: str, job_description: str) -> List[str]:
        return ['Excellent project descriptions', 'Strong quantitative achievements']

    def _generate_suggestions(self, resume_text: str, job_description: str) -> List[str]:
        return [
            'Add a dedicated skills section with targeted keywords.',
            'Show more cloud and engineering impact in bullet points.',
        ]
