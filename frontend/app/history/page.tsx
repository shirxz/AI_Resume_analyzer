'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { get } from '../../lib/api';
import type { AnalysisRecord } from '../../lib/types';

export default function HistoryPage() {
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await get<{ history: AnalysisRecord[] }>('/api/analysis/history');
        setHistory(response.history);
      } catch (err) {
        setError('Unable to load analysis history.');
      }
    };

    loadHistory();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <h1 className="text-4xl font-semibold">Analysis History</h1>
          <p className="mt-3 text-slate-300">View your past resume comparisons and analysis results.</p>
        </div>

        {error ? <p className="text-red-500">{error}</p> : null}

        {history.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-slate-300">
            No history found. Run an analysis first.
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((record) => (
              <Link
                key={record.id}
                href={`/report/${record.id}`}
                className="block rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl shadow-slate-950/10 transition hover:border-indigo-500 hover:bg-slate-900"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-white">{record.jobDescription?.roleTitle || 'Job Analysis'}</h2>
                    <p className="text-slate-400">Resume: {record.resume?.filename || 'Unknown'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-300">Status: {record.analysisStatus || 'pending'}</p>
                    <p className="text-slate-300">Score: {record.atsScore ?? 'N/A'}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-slate-950 p-4 text-slate-200">
                    <h3 className="text-sm uppercase text-slate-400">Missing Skills</h3>
                    <ul className="mt-2 list-disc pl-5 text-sm text-slate-200">
                      {(record.missingSkills || []).slice(0, 3).map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-slate-950 p-4 text-slate-200">
                    <h3 className="text-sm uppercase text-slate-400">Suggestions</h3>
                    <ul className="mt-2 list-disc pl-5 text-sm text-slate-200">
                      {(record.suggestions || []).slice(0, 3).map((suggestion) => (
                        <li key={suggestion}>{suggestion}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-slate-950 p-4 text-slate-200">
                    <h3 className="text-sm uppercase text-slate-400">Last updated</h3>
                    <p className="mt-2 text-sm text-slate-200">{record.updatedAt ? new Date(record.updatedAt).toLocaleString() : 'Unknown'}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
