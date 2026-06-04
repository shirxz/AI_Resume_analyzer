import { AppDataSource } from '../config/database';
import { Resume } from '../models/Resume';

export const resumeRepository = AppDataSource.getRepository(Resume);

export const createResume = async (data: Partial<Resume>) => {
  const resume = resumeRepository.create(data);
  return resumeRepository.save(resume);
};

export const findResumesByUser = async (userId: string) =>
  resumeRepository.find({ where: { user: { id: userId } }, order: { createdAt: 'DESC' } });

export const findResumeById = async (id: string) => resumeRepository.findOne({ where: { id } });
