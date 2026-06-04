export interface CreateJobDto {
  roleTitle: string;
  companyName?: string;
  experienceLevel: string;
  employmentType: string;
  location: string;
  salaryRange?: string;
  skillsRequired: string[];
  jobDescription: string;
  jobSummary?: string;
}

export interface UpdateJobDto {
  roleTitle?: string;
  companyName?: string;
  experienceLevel?: string;
  employmentType?: string;
  location?: string;
  salaryRange?: string;
  skillsRequired?: string[];
  jobDescription?: string;
  jobSummary?: string;
}

export interface JobListQuery {
  page?: number;
  limit?: number;
  search?: string;
  experienceLevel?: string;
  employmentType?: string;
  location?: string;
  companyName?: string;
  skills?: string;
}
