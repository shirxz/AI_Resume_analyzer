'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { get, post, put, del } from '../../lib/api';
import type { JobDescription } from '../../lib/types';

const emptyForm = {
  roleTitle: '',
  companyName: '',
  experienceLevel: '',
  employmentType: '',
  location: '',
  salaryRange: '',
  skillsRequired: '',
  jobDescription: '',
  jobSummary: '',
};

export default function JobsPage() {
  const [jobs, setJobs] = useState<JobDescription[]>([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadJobs = async () => {
    setError('');
    try {
      const response = await get<{ success: boolean; jobs: JobDescription[] }>('/api/jobs');
      setJobs(response.jobs || []);
    } catch (err) {
      setError('Unable to load jobs.');
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm({ ...emptyForm });
    setEditingJobId(null);
    setMessage('');
    setError('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!form.roleTitle || !form.experienceLevel || !form.employmentType || !form.location || !form.jobDescription || !form.skillsRequired) {
      setError('Please fill in all required fields.');
      return;
    }

    const payload = {
      roleTitle: form.roleTitle,
      companyName: form.companyName || undefined,
      experienceLevel: form.experienceLevel,
      employmentType: form.employmentType,
      location: form.location,
      salaryRange: form.salaryRange || undefined,
      skillsRequired: form.skillsRequired.split(',').map((skill) => skill.trim()).filter(Boolean),
      jobDescription: form.jobDescription,
      jobSummary: form.jobSummary || undefined,
    };

    setLoading(true);
    try {
      if (editingJobId) {
        await put(`/api/jobs/${editingJobId}`, payload);
        setMessage('Job updated successfully.');
      } else {
        await post('/api/jobs', payload);
        setMessage('Job created successfully.');
      }
      await loadJobs();
      resetForm();
    } catch (err) {
      setError('Unable to save job.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (job: JobDescription) => {
    setEditingJobId(job.id);
    setForm({
      roleTitle: job.roleTitle,
      companyName: job.companyName || '',
      experienceLevel: job.experienceLevel || '',
      employmentType: job.employmentType || '',
      location: job.location || '',
      salaryRange: job.salaryRange || '',
      skillsRequired: job.skillsRequired?.join(', ') || '',
      jobDescription: job.jobDescription,
      jobSummary: job.jobSummary || '',
    });
    setMessage('');
    setError('');
  };

  const handleDelete = async (jobId: string) => {
    setError('');
    setMessage('');
    try {
      await del(`/api/jobs/${jobId}`);
      setMessage('Job deleted successfully.');
      await loadJobs();
    } catch (err) {
      setError('Unable to delete job.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-semibold">Job Management</h1>
              <p className="mt-2 text-slate-400">Create and manage job descriptions for resume analysis.</p>
            </div>
            <Link href="/job-analyzer" className="rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-500">
              Run Analysis
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-300">Role title</label>
              <input
                value={form.roleTitle}
                onChange={(event) => handleChange('roleTitle', event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
                placeholder="Product Designer"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-300">Company</label>
              <input
                value={form.companyName}
                onChange={(event) => handleChange('companyName', event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
                placeholder="Acme Corp"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-300">Experience level</label>
              <input
                value={form.experienceLevel}
                onChange={(event) => handleChange('experienceLevel', event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
                placeholder="Mid-level"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-slate-300">Employment type</label>
              <input
                value={form.employmentType}
                onChange={(event) => handleChange('employmentType', event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
                placeholder="Full-time"
              />
            </div>

            <div className="space-y-3 md:col-span-2">
              <label className="block text-sm font-medium text-slate-300">Location</label>
              <input
                value={form.location}
                onChange={(event) => handleChange('location', event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
                placeholder="Remote or City"
              />
            </div>

            <div className="space-y-3 md:col-span-2">
              <label className="block text-sm font-medium text-slate-300">Salary range</label>
              <input
                value={form.salaryRange}
                onChange={(event) => handleChange('salaryRange', event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
                placeholder="e.g. $90k - $110k"
              />
            </div>

            <div className="space-y-3 md:col-span-2">
              <label className="block text-sm font-medium text-slate-300">Skills required</label>
              <input
                value={form.skillsRequired}
                onChange={(event) => handleChange('skillsRequired', event.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-100"
                placeholder="e.g. React, TypeScript, SQL"
              />
            </div>

            <div className="space-y-3 md:col-span-2">
              <label className="block text-sm font-medium text-slate-300">Job description</label>
              <textarea
                value={form.jobDescription}
                onChange={(event) => handleChange('jobDescription', event.target.value)}
                className="min-h-[120px] w-full rounded-3xl border border-slate-700 bg-slate-950 p-4 text-slate-100"
                placeholder="Paste the full job description here"
              />
            </div>

            <div className="space-y-3 md:col-span-2">
              <label className="block text-sm font-medium text-slate-300">Job summary (optional)</label>
              <textarea
                value={form.jobSummary}
                onChange={(event) => handleChange('jobSummary', event.target.value)}
                className="min-h-[90px] w-full rounded-3xl border border-slate-700 bg-slate-950 p-4 text-slate-100"
                placeholder="Short summary for quick search results"
              />
            </div>

            <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {message && <p className="text-green-400">{message}</p>}
                {error && <p className="text-red-500">{error}</p>}
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-slate-200 hover:bg-slate-800"
                >
                  Clear
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {editingJobId ? 'Update Job' : 'Create Job'}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <h2 className="text-2xl font-semibold">Saved jobs</h2>
          <div className="mt-6 space-y-4">
            {jobs.length === 0 ? (
              <p className="text-slate-400">No jobs found. Create one to start matching resumes.</p>
            ) : (
              jobs.map((job) => (
                <div key={job.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <p className="text-lg font-semibold">{job.roleTitle}</p>
                      <p className="text-slate-400">{job.companyName || 'No company specified'} • {job.location || 'No location'}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEdit(job)}
                        className="rounded-xl border border-slate-700 px-4 py-2 text-sm text-slate-100 hover:border-indigo-500"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(job.id)}
                        className="rounded-xl border border-rose-600 px-4 py-2 text-sm text-rose-400 hover:bg-rose-600/10"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-sm text-slate-300">
                    <span>{job.experienceLevel || 'Experience N/A'}</span>
                    <span>{job.employmentType || 'Type N/A'}</span>
                    <span>{job.salaryRange || 'Salary N/A'}</span>
                  </div>
                  <p className="mt-4 text-slate-300 line-clamp-3">{job.jobSummary || job.jobDescription}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
