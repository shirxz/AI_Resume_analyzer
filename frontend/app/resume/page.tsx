'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { getAuthToken } from '../../lib/auth';
import { get } from '../../lib/api';
import type { Resume } from '../../lib/types';

export default function ResumeUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadResumes = async () => {
    try {
      const response = await get<{ success: boolean; resumes: Resume[] }>('/api/resumes');
      setResumes(response.resumes || []);
    } catch (err) {
      setError('Unable to load uploaded resumes.');
    }
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setError('');

    if (!file) {
      setError('Please select a PDF resume to upload.');
      return;
    }

    const token = getAuthToken();
    if (!token) {
      setError('Authentication required. Please log in.');
      return;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const response = await fetch(`${apiUrl}/api/resumes/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorPayload = await response.json().catch(() => null);
        const errorMessage = errorPayload?.message || response.statusText || 'Upload failed';
        throw new Error(errorMessage);
      }

      const result = await response.json();
      const parsedText = result?.resume?.textSummary;
      const baseMessage = parsedText ? 'Resume uploaded and parsed successfully.' : 'Resume uploaded successfully.';
      setMessage(parsedText ? `${baseMessage} Preview: ${parsedText.slice(0, 240)}${parsedText.length > 240 ? '...' : ''}` : baseMessage);
      setFile(null);
      await loadResumes();
    } catch (err: any) {
      console.error('Resume upload error:', err);
      setError(err?.message || 'Failed to upload resume.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-8">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
        <h1 className="text-3xl font-semibold">Upload Resume</h1>
        <p className="mt-3 text-slate-400">Upload a PDF resume and start analyzing it against job descriptions.</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300">Resume PDF</label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="mt-2 w-full text-slate-100"
            />
          </div>
          {message && <p className="text-green-400">{message}</p>}
          {error && <p className="text-red-500">{error}</p>}
          <button type="submit" className="rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-500">
            Upload Resume
          </button>
        </form>
      </div>

      <div className="mx-auto mt-8 max-w-4xl rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
        <h2 className="text-2xl font-semibold">Uploaded Resumes</h2>
        <p className="mt-2 text-slate-400">View the resumes you have uploaded and the extracted content summary.</p>

        {resumes.length === 0 ? (
          <p className="mt-6 text-slate-400">No resumes uploaded yet.</p>
        ) : (
          <div className="mt-6 space-y-4">
            {resumes.map((resume) => (
              <div key={resume.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold">{resume.filename}</p>
                    <p className="text-slate-400">{resume.status} • {resume.createdAt ? new Date(resume.createdAt).toLocaleString() : 'Unknown date'}</p>
                  </div>
                </div>
                {resume.textSummary ? (
                  <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-slate-200">
                    <p className="text-sm font-medium text-slate-300">Parsed resume preview</p>
                    <p className="mt-2 text-sm leading-6 text-slate-100">{resume.textSummary.slice(0, 500)}{resume.textSummary.length > 500 ? '...' : ''}</p>
                  </div>
                ) : (
                  <p className="mt-4 text-slate-400">No parsed content available for this resume.</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
