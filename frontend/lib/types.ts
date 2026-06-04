export type Resume = {
  id: string;
  filename: string;
  filePath?: string;
  status: string;
  textSummary?: string;
  createdAt?: string;
};

export type JobDescription = {
  id: string;
  roleTitle: string;
  companyName?: string;
  experienceLevel?: string;
  employmentType?: string;
  location?: string;
  salaryRange?: string;
  skillsRequired?: string[];
  jobDescription: string;
  jobSummary?: string;
  sourceType?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type AnalysisRecord = {
  id: string;
  atsScore?: number;
  missingSkills?: string[];
  strengths?: string[];
  suggestions?: string[];
  analysisStatus?: string;
  resume?: Resume;
  jobDescription?: JobDescription;
  aiOutput?: any;
  createdAt?: string;
  updatedAt?: string;
};
