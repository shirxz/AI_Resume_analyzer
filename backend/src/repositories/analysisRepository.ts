import { AppDataSource } from '../config/database';
import { ResumeAnalysis } from '../models/ResumeAnalysis';

export const analysisRepository = AppDataSource.getRepository(ResumeAnalysis);

export const createAnalysis = async (data: Partial<ResumeAnalysis>) => {
  const analysis = analysisRepository.create(data);
  return analysisRepository.save(analysis);
};

export const findAnalysesByUser = async (userId: string) =>
  analysisRepository.find({
    where: { user: { id: userId } },
    order: { createdAt: 'DESC' },
    relations: ['resume', 'jobDescription'],
  });

export const findAnalysisById = async (id: string) =>
  analysisRepository.findOne({
    where: { id },
    relations: ['resume', 'jobDescription'],
  });

export const updateAnalysisStatus = async (id: string, status: string, payload?: Partial<ResumeAnalysis>) => {
  await analysisRepository.update({ id }, { analysisStatus: status, ...payload });
  return findAnalysisById(id);
};
