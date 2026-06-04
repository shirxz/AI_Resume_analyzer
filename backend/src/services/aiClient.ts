export class AIClient {
  async analyzeResume(resumePath: string, jobDescription: string, resumeId: string, jobDescriptionId: string) {
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8002/ai';
    const response = await fetch(`${aiServiceUrl}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resume_id: resumeId, resume_path: resumePath, job_description: jobDescription, job_description_id: jobDescriptionId }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw { status: 502, message: 'AI service error', details: errorBody };
    }

    return response.json();
  }
}
