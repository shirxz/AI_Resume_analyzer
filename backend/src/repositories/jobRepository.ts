import { AppDataSource } from '../config/database';
import { JobDescription } from '../models/JobDescription';
import { JobListQuery } from '../dtos/jobDtos';

export const jobRepository = AppDataSource.getRepository(JobDescription);

export const createJobDescription = async (data: Partial<JobDescription>) => {
  const job = jobRepository.create(data);
  return jobRepository.save(job);
};

export const updateJobDescription = async (id: string, data: Partial<JobDescription>) => {
  await jobRepository.update({ id }, data);
  return jobRepository.findOne({ where: { id } });
};

export const deleteJobDescription = async (id: string) => {
  return jobRepository.delete({ id });
};

export const findJobsByUser = async (userId: string, query: JobListQuery) => {
  const page = query.page && query.page > 0 ? query.page : 1;
  const limit = query.limit && query.limit > 0 ? query.limit : 10;
  const qb = jobRepository.createQueryBuilder('job').where('job.userId = :userId', { userId });

  if (query.search) {
    const search = `%${query.search.toLowerCase()}%`;
    qb.andWhere(
      '(LOWER(job.roleTitle) LIKE :search OR LOWER(job.companyName) LIKE :search OR LOWER(job.location) LIKE :search OR LOWER(job.jobDescription) LIKE :search)',
      { search },
    );
  }

  if (query.experienceLevel) {
    qb.andWhere('job.experienceLevel = :experienceLevel', { experienceLevel: query.experienceLevel });
  }

  if (query.employmentType) {
    qb.andWhere('job.employmentType = :employmentType', { employmentType: query.employmentType });
  }

  if (query.location) {
    qb.andWhere('LOWER(job.location) = :location', { location: query.location.toLowerCase() });
  }

  if (query.companyName) {
    qb.andWhere('LOWER(job.companyName) = :companyName', { companyName: query.companyName.toLowerCase() });
  }

  if (query.skills) {
    const skills = query.skills.split(',').map((skill) => skill.trim().toLowerCase()).filter(Boolean);
    skills.forEach((skill, index) => {
      qb.andWhere(`LOWER(job.skillsRequired) LIKE :skill${index}`, { [`skill${index}`]: `%${skill}%` });
    });
  }

  qb.orderBy('job.createdAt', 'DESC').skip((page - 1) * limit).take(limit);

  const [jobs, total] = await qb.getManyAndCount();
  return { jobs, total, page, limit };
};

export const findJobById = async (id: string) => jobRepository.findOne({ where: { id }, relations: ['user', 'analyses'] });
