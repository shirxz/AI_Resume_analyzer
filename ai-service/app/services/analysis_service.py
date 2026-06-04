from typing import Any, Dict, List
from app.langchain.client import LangChainClient
from app.langchain.prompts import ATS_EVALUATION_PROMPT
from app.langgraph.workflow import ATSWorkflow
from app.services.chroma_service import ChromaService
from app.services.pdf_service import extract_text_from_pdf


class AnalysisService:
    def __init__(self) -> None:
        self.langchain = LangChainClient()
        self.chroma = ChromaService()
        self.workflow = ATSWorkflow()

    async def analyze(
        self,
        resume_id: str,
        resume_path: str,
        job_description_id: str,
        job_description: str,
    ) -> Dict[str, Any]:
        resume_text = extract_text_from_pdf(resume_path)
        chunks = self._chunk_text(resume_text)
        embeddings = [await self.langchain.create_embedding(chunk) for chunk in chunks]

        self.chroma.persist_chunks(
            collection_name=resume_id,
            ids=[f'{resume_id}-{index}' for index in range(len(chunks))],
            documents=chunks,
            embeddings=embeddings,
            metadatas=[{'chunk_index': index, 'source': resume_path} for index in range(len(chunks))],
        )

        query_embedding = await self.langchain.create_embedding(job_description)
        retrieval = self.chroma.query(resume_id, query_embedding)
        retrieved_chunks = self._extract_retrieved_chunks(retrieval)

        ai_analysis = await self.langchain.run_prompt(ATS_EVALUATION_PROMPT, {
            'resume_text': resume_text,
            'job_description': job_description,
            'retrieved_chunks': retrieved_chunks,
        })

        workflow_evaluation = await self.workflow.evaluate(
            resume_text,
            job_description,
            retrieved_chunks,
            ai_feedback=ai_analysis,
        )

        merged_result = self._merge_evaluation(ai_analysis, workflow_evaluation)

        return {
            'resume_id': resume_id,
            'job_description_id': job_description_id,
            'resume_text': resume_text,
            'job_description': job_description,
            'retrieved_chunks': retrieved_chunks,
            'ai_output': ai_analysis,
            **merged_result,
        }

    def _merge_evaluation(self, ai_analysis: Dict[str, Any], workflow_evaluation: Dict[str, Any]) -> Dict[str, Any]:
        return {
            'ats_score': ai_analysis.get('ats_score') if ai_analysis.get('ats_score') is not None else workflow_evaluation.get('ats_score'),
            'missing_skills': ai_analysis.get('missing_skills') or workflow_evaluation.get('missing_skills') or [],
            'strengths': ai_analysis.get('strengths') or workflow_evaluation.get('strengths') or [],
            'suggestions': ai_analysis.get('suggestions') or workflow_evaluation.get('suggestions') or [],
            'analysis_notes': ai_analysis.get('analysis_notes') or workflow_evaluation.get('analysis_notes') or '',
            'workflow_summary': workflow_evaluation,
        }

    def _chunk_text(self, text: str, chunk_size: int = 1200) -> List[str]:
        if not text:
            return []

        return [text[i:i + chunk_size] for i in range(0, len(text), chunk_size)]

    def _extract_retrieved_chunks(self, query_response: Dict[str, Any]) -> List[Dict[str, Any]]:
        documents = query_response.get('documents', [])
        metadatas = query_response.get('metadatas', [])
        distances = query_response.get('distances', [])

        results: List[Dict[str, Any]] = []
        for index, doc_list in enumerate(documents):
            for item_index, document in enumerate(doc_list):
                results.append({
                    'document': document,
                    'metadata': metadatas[index][item_index] if metadatas and metadatas[index] else {},
                    'distance': distances[index][item_index] if distances and distances[index] else None,
                })
        return results
