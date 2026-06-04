'use client';

import { useEffect, useState } from 'react';
import { get } from '../../lib/api';
import type { AnalysisRecord } from '../../lib/types';

export default function ResultsPage() {
  const [latestResult, setLatestResult] = useState<AnalysisRecord | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadLatest = async () => {
      try {
        const response = await get<{ history: AnalysisRecord[] }>('/api/analysis/history');
        setLatestResult(response.history?.[0] ?? null);
      } catch (err) {
        setError('Unable to load latest analysis results.');
      }
    };

    loadLatest();
  }, []);

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <h1 className="text-4xl font-semibold">Analysis Results</h1>
          <p className="mt-3 text-slate-300">Review your resume match score, missing skills, and improvement suggestions.</p>
        </div>

        {error ? <p className="text-red-500">{error}</p> : null}

        {!latestResult ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-slate-300">
            No results available yet. Run an analysis first.
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20 space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-white">{latestResult.jobDescription?.roleTitle || 'Latest Analysis'}</h2>
                <p className="text-slate-400">Resume: {latestResult.resume?.filename || 'Unknown'}</p>
              </div>
              <div className="text-right">
                <p className="text-sm uppercase text-slate-400">Score</p>
                <p className="text-4xl font-semibold text-indigo-400">{latestResult.atsScore ?? 'N/A'}</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl bg-slate-950 p-5">
                <h3 className="text-sm font-semibold uppercase text-slate-400">Missing Skills</h3>
                <ul className="mt-3 space-y-2 text-slate-200">
                  {(latestResult.missingSkills || []).map((skill) => (
                    <li key={skill} className="rounded-xl bg-slate-900 px-3 py-2">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-slate-950 p-5">
                <h3 className="text-sm font-semibold uppercase text-slate-400">Strengths</h3>
                <ul className="mt-3 space-y-2 text-slate-200">
                  {(latestResult.strengths || []).map((strength) => (
                    <li key={strength} className="rounded-xl bg-slate-900 px-3 py-2">
                      {strength}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl bg-slate-950 p-5">
                <h3 className="text-sm font-semibold uppercase text-slate-400">Suggestions</h3>
                <ul className="mt-3 space-y-2 text-slate-200">
                  {(latestResult.suggestions || []).map((suggestion) => (
                    <li key={suggestion} className="rounded-xl bg-slate-900 px-3 py-2">
                      {suggestion}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-950 p-6">
              <h3 className="text-sm font-semibold uppercase text-slate-400">AI Output</h3>
              <pre className="mt-3 max-h-72 overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-200">
                {JSON.stringify(latestResult.aiOutput ?? {}, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
