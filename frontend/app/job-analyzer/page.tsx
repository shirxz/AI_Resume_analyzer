'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { get, post } from '../../lib/api';
import { getAuthToken } from '../../lib/auth';
import type { Resume, JobDescription } from '../../lib/types';

export default function JobAnalyzerPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [selectedResume, setSelectedResume] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const resumesResponse = await get<{ resumes: Resume[] }>('/api/resumes');
        const jobsResponse = await get<{ jobs: JobDescription[] }>('/api/jobs');
        setResumes(resumesResponse.resumes);
        setJobs(jobsResponse.jobs);
      } catch (err) {
        setError('Unable to load resumes or jobs.');
      }
    };

    loadData();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!selectedResume || !selectedJob) {
      setError('Select both resume and job description.');
      return;
    }

    try {
      const response = await post('/api/analysis/run', {
        resumeId: selectedResume,
        jobDescriptionId: selectedJob,
      });
      setMessage('Analysis started successfully. Check history or results soon.');
    } catch (err) {
      setError('Failed to start resume analysis.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-8">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
        <h1 className="text-3xl font-semibold">Job Description Analyzer</h1>
        <p className="mt-3 text-slate-400">Compare your resume against a saved job description.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300">Choose Resume</label>
            <select
              value={selectedResume}
              onChange={(event) => setSelectedResume(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
            >
              <option value="">Select resume</option>
              {resumes.map((resume) => (
                <option key={resume.id} value={resume.id}>
                  {resume.filename}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300">Choose Job Description</label>
            <select
              value={selectedJob}
              onChange={(event) => setSelectedJob(event.target.value)}
              className="mt-2 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
            >
              <option value="">Select job</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.roleTitle} {job.companyName ? `- ${job.companyName}` : ''}
                </option>
              ))}
            </select>
          </div>

          {message && <p className="text-green-400">{message}</p>}
          {error && <p className="text-red-500">{error}</p>}

          <button type="submit" className="rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-500">
            Run Analysis
          </button>
        </form>
      </div>
    </main>
  );
}
