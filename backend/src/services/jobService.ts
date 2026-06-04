import { createJobDescription, findJobsByUser, findJobById, updateJobDescription, deleteJobDescription } from '../repositories/jobRepository';
import { findUserById } from '../repositories/userRepository';
import { CreateJobDto, UpdateJobDto, JobListQuery } from '../dtos/jobDtos';

export class JobService {
  async createJob(userId: string, payload: CreateJobDto) {
    const user = await findUserById(userId);
    if (!user) {
      throw { status: 404, message: 'User not found' };
    }

    const jobSummary = payload.jobSummary?.trim() || payload.jobDescription.slice(0, 200);

    return createJobDescription({
      user,
      roleTitle: payload.roleTitle,
      companyName: payload.companyName,
      experienceLevel: payload.experienceLevel,
      employmentType: payload.employmentType,
      location: payload.location,
      salaryRange: payload.salaryRange,
      skillsRequired: payload.skillsRequired,
      jobDescription: payload.jobDescription,
      jobSummary,
      sourceType: 'text',
    });
  }

  async listUserJobs(userId: string, query: JobListQuery) {
    return findJobsByUser(userId, query);
  }

  async getJobById(userId: string, id: string) {
    const job = await findJobById(id);
    if (!job || job.user.id !== userId) {
      throw { status: 404, message: 'Job not found' };
    }
    return job;
  }

  async updateJob(userId: string, id: string, payload: UpdateJobDto) {
    const existing = await findJobById(id);
    if (!existing || existing.user.id !== userId) {
      throw { status: 404, message: 'Job not found' };
    }

    const updated = await updateJobDescription(id, payload as any);
    if (!updated) {
      throw { status: 404, message: 'Job not found after update' };
    }
    return updated;
  }

  async deleteJob(userId: string, id: string) {
    const existing = await findJobById(id);
    if (!existing || existing.user.id !== userId) {
      throw { status: 404, message: 'Job not found' };
    }

    await deleteJobDescription(id);
    return { success: true };
  }
}
