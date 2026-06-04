import asyncio
import hashlib
import json
import os
import re
from datetime import date
from typing import Any, Dict, List, Optional, Set

import google.genai as genai
import openai
from openai import AsyncOpenAI
from langchain_core.prompts import PromptTemplate


class LangChainClient:
    def __init__(self) -> None:
        self.provider = os.getenv('LLM_PROVIDER', 'gemini').lower()
        self.openai_api_key = os.getenv('OPENAI_API_KEY')
        self.gemini_api_key = os.getenv('GEMINI_API_KEY')
        self.openai_model = os.getenv('OPENAI_MODEL', 'gpt-3.5-turbo-0613')
        self.openai_embedding_model = os.getenv('OPENAI_EMBEDDING_MODEL', 'text-embedding-3-small')
        self.gemini_model = os.getenv('GEMINI_MODEL', 'gemini-1.0')
        self.gemini_embedding_model = os.getenv('GEMINI_EMBEDDING_MODEL', 'textembedding-gecko-001')
        self.gemini_fallback_models = [
            model.strip()
            for model in os.getenv('GEMINI_FALLBACK_MODELS', 'gemini-2.0-flash,gemini-2.5-flash-lite').split(',')
            if model.strip()
        ]
        self.gemini_embedding_fallback_models = [
            model.strip()
            for model in os.getenv('GEMINI_EMBEDDING_FALLBACK_MODELS', 'text-embedding-004').split(',')
            if model.strip()
        ]

        if self.provider == 'openai':
            if not self.openai_api_key:
                raise ValueError('OPENAI_API_KEY is required for OpenAI provider')
            openai.api_key = self.openai_api_key
            self.openai_client = AsyncOpenAI(api_key=self.openai_api_key)
        elif self.provider == 'gemini':
            if not self.gemini_api_key:
                raise ValueError('GEMINI_API_KEY is required for Gemini provider')
            self.gemini_client = genai.Client(api_key=self.gemini_api_key)
        else:
            raise ValueError(
                'Unsupported LLM_PROVIDER value. Set LLM_PROVIDER=openai or LLM_PROVIDER=gemini in ai-service/.env.'
            )

    async def create_embedding(self, text: str) -> List[float]:
        if self.provider == 'openai':
            try:
                response = await self.openai_client.embeddings.create(
                    input=text,
                    model=self.openai_embedding_model,
                )
                return response.data[0].embedding
            except Exception as error:
                print(f'OpenAI embedding failed; using local embedding fallback: {error}')
                return self._hash_embedding(text)

        if self.provider == 'gemini':
            for model in [self.gemini_embedding_model, *self.gemini_embedding_fallback_models]:
                try:
                    response = await asyncio.to_thread(
                        self.gemini_client.models.embed_content,
                        model=model,
                        contents=[text],
                    )
                    embeddings = response.embeddings or []
                    if not embeddings or not embeddings[0].values:
                        raise ValueError('Gemini embedding response did not contain vector values')
                    return embeddings[0].values
                except Exception as error:
                    print(f'Gemini embedding failed with {model}: {error}')

            print('All Gemini embedding models failed; using local embedding fallback.')
            return self._hash_embedding(text)

        return self._hash_embedding(text)

    async def run_prompt(self, prompt: str, variables: Dict[str, Any]) -> Dict[str, Any]:
        template = PromptTemplate(
            input_variables=['resume_text', 'job_description', 'retrieved_chunks'],
            template=prompt,
        )
        rendered_prompt = template.format(
            resume_text=variables.get('resume_text', ''),
            job_description=variables.get('job_description', ''),
            retrieved_chunks=json.dumps(variables.get('retrieved_chunks', []), ensure_ascii=False, indent=2),
        )
        rendered_prompt = (
            f'Current date: {date.today().isoformat()}. '
            'Treat dates before the current date as past dates, not future dates.\n\n'
            f'{rendered_prompt}'
        )
        resume_text = variables.get('resume_text', '') or ''

        if self.provider == 'openai':
            function_schema = {
                'name': 'ats_evaluation',
                'description': 'Return a structured ATS analysis in JSON format.',
                'parameters': {
                    'type': 'object',
                    'properties': {
                        'ats_score': {'type': 'integer'},
                        'missing_skills': {'type': 'array', 'items': {'type': 'string'}},
                        'strengths': {'type': 'array', 'items': {'type': 'string'}},
                        'suggestions': {'type': 'array', 'items': {'type': 'string'}},
                        'analysis_notes': {'type': 'string'},
                    },
                    'required': ['ats_score', 'missing_skills', 'strengths', 'suggestions', 'analysis_notes'],
                },
            }
            try:
                response = await self.openai_client.chat.completions.create(
                    model=self.openai_model,
                    messages=[
                        {'role': 'system', 'content': 'You are an ATS-aware resume scoring assistant.'},
                        {'role': 'user', 'content': rendered_prompt},
                    ],
                    response_format={'type': 'json_object'},
                    temperature=0.0,
                )
            except Exception as error:
                print(f'OpenAI prompt failed; using local ATS fallback: {error}')
                return {'provider': self.provider, 'raw_output': None, **self._fallback_output(variables)}
            message = response.choices[0].message
            raw_content = message.content if message else None
            parsed = self._parse_model_output(raw_content, variables)
            return {'provider': self.provider, 'model': self.openai_model, 'raw_output': raw_content, **parsed}

        if self.provider == 'gemini':
            last_error: Exception | None = None
            for model in [self.gemini_model, *self.gemini_fallback_models]:
                try:
                    response = await asyncio.to_thread(
                        self.gemini_client.models.generate_content,
                        model=model,
                        contents=[rendered_prompt],
                        config={'response_mime_type': 'application/json'},
                    )
                    raw_content = self._extract_gemini_text(response)
                    parsed = self._parse_model_output(raw_content, variables)
                    if not self._is_grounded(parsed, resume_text):
                        retry_prompt = self._build_grounding_retry_prompt(rendered_prompt)
                        retry_response = await asyncio.to_thread(
                            self.gemini_client.models.generate_content,
                            model=model,
                            contents=[retry_prompt],
                            config={'response_mime_type': 'application/json'},
                        )
                        retry_raw_content = self._extract_gemini_text(retry_response)
                        retry_parsed = self._parse_model_output(retry_raw_content, variables)
                        if self._is_grounded(retry_parsed, resume_text):
                            return {'provider': self.provider, 'model': model, 'raw_output': retry_raw_content, **retry_parsed}
                        print(f'Gemini response from {model} was not grounded in resume text; trying next model.')
                        continue
                    return {'provider': self.provider, 'model': model, 'raw_output': raw_content, **parsed}
                except Exception as error:
                    last_error = error
                    print(f'Gemini prompt failed with {model}: {error}')

            print(f'All Gemini prompt models failed; using local ATS fallback: {last_error}')
            return {'provider': self.provider, 'raw_output': None, **self._fallback_output(variables)}

        raise ValueError(
            f'Unsupported LLM provider: {self.provider}. Set LLM_PROVIDER=openai or LLM_PROVIDER=gemini in ai-service/.env.'
        )

    def _extract_gemini_text(self, response: Any) -> str:
        if not getattr(response, 'candidates', None):
            return ''

        candidate = response.candidates[0]
        if not getattr(candidate, 'content', None) or not getattr(candidate.content, 'parts', None):
            return ''

        return ''.join(part.text or '' for part in candidate.content.parts)

    def _parse_model_output(self, raw_output: Optional[str], variables: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        if not raw_output:
            return self._fallback_output(variables)

        try:
            parsed = json.loads(raw_output)
            return {
                'ats_score': parsed.get('ats_score'),
                'missing_skills': parsed.get('missing_skills', []),
                'strengths': parsed.get('strengths', []),
                'suggestions': parsed.get('suggestions', []),
                'analysis_notes': parsed.get('analysis_notes', ''),
                'parsed_output': parsed,
            }
        except json.JSONDecodeError:
            # Try to extract a JSON object from the text (handles models that wrap JSON in markdown or extra text)
            try:
                import re

                # Match the first {...} JSON block
                m = re.search(r"\{[\s\S]*\}", raw_output)
                if m:
                    candidate = m.group(0)
                    parsed = json.loads(candidate)
                    return {
                        'ats_score': parsed.get('ats_score'),
                        'missing_skills': parsed.get('missing_skills', []),
                        'strengths': parsed.get('strengths', []),
                        'suggestions': parsed.get('suggestions', []),
                        'analysis_notes': parsed.get('analysis_notes', ''),
                        'parsed_output': parsed,
                    }
            except Exception:
                pass

            return self._fallback_output(variables)

    def _fallback_output(self, variables: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        variables = variables or {}
        resume_text = variables.get('resume_text', '') or ''
        job_description = variables.get('job_description', '') or ''
        return self._local_ats_evaluation(resume_text, job_description)

    def _local_ats_evaluation(self, resume_text: str, job_description: str) -> Dict[str, Any]:
        resume_terms = self._extract_terms(resume_text)
        job_terms = self._extract_terms(job_description)

        matched_terms = sorted(job_terms.intersection(resume_terms))
        missing_terms = sorted(job_terms.difference(resume_terms))
        match_ratio = len(matched_terms) / len(job_terms) if job_terms else 0.0

        quantified_bonus = 6 if re.search(r'\b\d+%|\b\d+\+|\b\d+\s*(?:years?|yrs?|x)\b', resume_text, re.IGNORECASE) else 0
        project_bonus = 5 if any(term in resume_terms for term in {'project', 'deployed', 'built', 'developed', 'implemented'}) else 0
        score = round(35 + (match_ratio * 55) + quantified_bonus + project_bonus)
        score = max(20, min(score, 95))

        strengths = [f'Matches target keyword: {term}' for term in matched_terms[:6]]
        if quantified_bonus:
            strengths.append('Includes quantified impact or scale indicators')
        if project_bonus:
            strengths.append('Shows hands-on delivery through projects or deployments')

        suggestions = [f'Add or emphasize {term} if relevant to your experience.' for term in missing_terms[:5]]
        if not suggestions:
            suggestions = ['Tune bullet points to mirror the most important keywords from the job description.']

        return {
            'ats_score': score,
            'missing_skills': missing_terms[:8],
            'strengths': strengths or ['Resume text was parsed, but few explicit job keywords were matched.'],
            'suggestions': suggestions,
            'analysis_notes': (
                f'Local fallback evaluation used because the configured LLM did not return usable output. '
                f'Matched {len(matched_terms)} of {len(job_terms)} extracted job keywords.'
            ),
            'parsed_output': None,
        }

    def _extract_terms(self, text: str) -> Set[str]:
        normalized = text.lower()
        aliases = {
            'javascript': ['javascript', 'js'],
            'typescript': ['typescript', 'ts'],
            'python': ['python'],
            'java': ['java'],
            'react': ['react', 'react.js', 'reactjs'],
            'node': ['node', 'node.js', 'nodejs'],
            'fastapi': ['fastapi'],
            'flask': ['flask'],
            'django': ['django'],
            'express': ['express'],
            'sql': ['sql', 'mysql', 'postgres', 'postgresql'],
            'mongodb': ['mongodb', 'mongo'],
            'aws': ['aws', 'ec2', 'lambda', 's3', 'glue'],
            'docker': ['docker'],
            'kubernetes': ['kubernetes', 'k8s'],
            'api': ['api', 'rest', 'restful'],
            'microservices': ['microservices', 'microservice'],
            'etl': ['etl'],
            'pyspark': ['pyspark', 'spark'],
            'pandas': ['pandas'],
            'numpy': ['numpy'],
            'git': ['git', 'github'],
            'ci/cd': ['ci/cd', 'ci cd', 'cicd'],
            'testing': ['testing', 'test automation', 'unit test'],
            'leadership': ['leadership', 'led', 'managed', 'mentored'],
            'figma': ['figma'],
            'ui': ['ui', 'user interface'],
            'ux': ['ux', 'user experience'],
            'product design': ['product design'],
            'typography': ['typography'],
            'wireframes': ['wireframe', 'wireframes', 'wireframing'],
            'user research': ['user research', 'user interviews', 'usability research'],
        }

        terms: Set[str] = set()
        for canonical, variants in aliases.items():
            if any(self._contains_term(normalized, variant) for variant in variants):
                terms.add(canonical)

        return terms

    def _contains_term(self, text: str, term: str) -> bool:
        escaped = re.escape(term)
        return re.search(rf'(?<![a-z0-9]){escaped}(?![a-z0-9])', text) is not None

    def _is_grounded(self, parsed: Dict[str, Any], resume_text: str) -> bool:
        resume_terms = self._extract_terms(resume_text)
        forbidden_terms = {
            'airflow',
            'azure',
            'cassandra',
            'computer vision',
            'gcp',
            'hadoop',
            'kafka',
            'power bi',
            'scala',
            'spark',
            'tableau',
            'terraform',
        }

        combined = ' '.join(
            str(item)
            for field in ('strengths', 'analysis_notes')
            for item in (parsed.get(field) if isinstance(parsed.get(field), list) else [parsed.get(field)])
            if item
        ).lower()

        for term in forbidden_terms:
            if term in combined and term not in resume_terms and term not in resume_text.lower():
                return False

        return True

    def _build_grounding_retry_prompt(self, rendered_prompt: str) -> str:
        return (
            f'{rendered_prompt}\n\n'
            'Important correction: your answer must use ONLY facts explicitly present in resume_text. '
            'Do not mention Spark, Kafka, Airflow, Scala, Hadoop, Azure, GCP, Tableau, Power BI, Terraform, '
            'computer vision, years of experience, degrees, or leadership unless those exact facts appear in resume_text. '
            'If a required skill is absent, put it in missing_skills. Return JSON only.'
        )

    def _hash_embedding(self, text: str, length: int = 1536) -> List[float]:
        digest = hashlib.sha256(text.encode('utf-8')).digest()
        base = [byte / 255.0 for byte in digest]
        return [base[i % len(base)] for i in range(length)]
