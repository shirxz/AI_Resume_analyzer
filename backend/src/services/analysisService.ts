import { createAnalysis, findAnalysesByUser, updateAnalysisStatus } from '../repositories/analysisRepository';
import { findResumeById } from '../repositories/resumeRepository';
import { findJobById } from '../repositories/jobRepository';
import { findUserById } from '../repositories/userRepository';
import { AIClient } from './aiClient';

const aiClient = new AIClient();

export class AnalysisService {
  async createAnalysis(userId: string, resumeId: string, jobDescriptionId: string) {
    const resume = await findResumeById(resumeId);
    const job = await findJobById(jobDescriptionId);
    const user = await findUserById(userId);

    if (!resume) {
      throw { status: 404, message: 'Resume not found' };
    }
    if (!job) {
      throw { status: 404, message: 'Job description not found' };
    }
    if (!user) {
      throw { status: 404, message: 'User not found' };
    }

    const analysis = await createAnalysis({
      resume,
      jobDescription: job,
      user,
      analysisStatus: 'pending',
    });

    void this.runAnalysis(analysis.id, resume.filePath, job.jobDescription, resume.id, job.id);
    return analysis;
  }

  async runAnalysis(analysisId: string, resumePath: string, jobDescription: string, resumeId: string, jobDescriptionId: string) {
    try {
      const aiResult = await aiClient.analyzeResume(resumePath, jobDescription, resumeId, jobDescriptionId);
      await updateAnalysisStatus(analysisId, 'complete', {
        atsScore: aiResult.ats_score ?? null,
        missingSkills: aiResult.missing_skills ?? [],
        strengths: aiResult.strengths ?? [],
        suggestions: aiResult.suggestions ?? [],
        aiOutput: aiResult,
      });
    } catch (error) {
      await updateAnalysisStatus(analysisId, 'failed');
      console.error('AI analysis failed', error);
    }
  }

  async getHistory(userId: string) {
    return findAnalysesByUser(userId);
  }
}
