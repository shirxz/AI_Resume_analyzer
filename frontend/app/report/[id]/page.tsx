'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { get } from '../../../lib/api';
import type { AnalysisRecord } from '../../../lib/types';

function getMatchLabel(score?: number) {
  if (score === undefined || score === null) {
    return { label: 'No score available', color: 'text-slate-300 bg-slate-800' };
  }
  if (score > 80) {
    return { label: 'Fits', color: 'text-emerald-300 bg-emerald-950/50' };
  }
  if (score > 50) {
    return { label: 'Good employee', color: 'text-indigo-300 bg-indigo-950/50' };
  }
  return { label: 'Bad match', color: 'text-rose-300 bg-rose-950/50' };
}

export default function ReportPage() {
  const params = useParams();
  const { id } = params as { id?: string };
  const [record, setRecord] = useState<AnalysisRecord | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      setError('Report ID is missing.');
      setLoading(false);
      return;
    }

    const loadReport = async () => {
      try {
        const response = await get<{ history: AnalysisRecord[] }>('/api/analysis/history');
        const analysis = response.history.find((item) => item.id === id);
        if (!analysis) {
          setError('Analysis report not found.');
        } else {
          setRecord(analysis);
        }
      } catch (err) {
        setError('Unable to load the analysis report.');
      } finally {
        setLoading(false);
      }
    };

    loadReport();
  }, [id]);

  const verdict = getMatchLabel(record?.atsScore);
  const missingSkills = record?.missingSkills ?? [];
  const strengths = record?.strengths ?? [];
  const suggestions = record?.suggestions ?? [];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
          <h1 className="text-4xl font-semibold">Analysis Report</h1>
          <p className="mt-3 text-slate-300">Detailed report showing how well the recommended resume matches the job.</p>
        </div>

        {loading ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-slate-300">Loading report...</div>
        ) : error ? (
          <div className="rounded-3xl border border-rose-700 bg-rose-950/80 p-8 text-rose-200">{error}</div>
        ) : !record ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 text-slate-300">Report not found.</div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-xl shadow-slate-950/20">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-3xl font-semibold text-white">{record.jobDescription?.roleTitle || 'Job Analysis'}</h2>
                  <p className="mt-2 text-slate-400">
                    Resume: {record.resume?.filename || 'Unknown'}
                  </p>
                  <p className="mt-1 text-slate-400">Status: {record.analysisStatus || 'pending'}</p>
                </div>
                <div className={`inline-flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${verdict.color}`}>
                  <span>Verdict:</span>
                  <span>{verdict.label}</span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
                <p className="text-sm uppercase tracking-[0.16em] text-slate-400">ATS Score</p>
                <p className="mt-4 text-5xl font-semibold text-indigo-400">{record.atsScore ?? 'N/A'}</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
                <p className="text-sm uppercase tracking-[0.16em] text-slate-400">Match Summary</p>
                <p className="mt-4 text-slate-200">{record.analysisStatus === 'complete' ? verdict.label : 'Awaiting completed analysis.'}</p>
              </div>
              <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
                <p className="text-sm uppercase tracking-[0.16em] text-slate-400">Updated</p>
                <p className="mt-4 text-slate-200">{record.updatedAt ? new Date(record.updatedAt).toLocaleString() : 'Unknown'}</p>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
              <h3 className="text-lg font-semibold text-white">Missing Skills</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {missingSkills.length > 0 ? (
                  missingSkills.map((skill) => (
                    <span key={skill} className="rounded-2xl bg-slate-950 px-3 py-2 text-sm text-slate-200">
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-slate-400">No missing skills were identified.</p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
              <h3 className="text-lg font-semibold text-white">Strengths</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {strengths.length > 0 ? (
                  strengths.map((strength) => (
                    <span key={strength} className="rounded-2xl bg-slate-950 px-3 py-2 text-sm text-slate-200">
                      {strength}
                    </span>
                  ))
                ) : (
                  <p className="text-slate-400">No strengths were identified.</p>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
              <h3 className="text-lg font-semibold text-white">Suggestions</h3>
              <ul className="mt-4 list-disc space-y-3 pl-5 text-slate-200">
                {suggestions.length > 0 ? (
                  suggestions.map((suggestion) => <li key={suggestion}>{suggestion}</li>)
                ) : (
                  <p className="text-slate-400">No suggestions were generated.</p>
                )}
              </ul>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6">
              <h3 className="text-lg font-semibold text-white">AI Raw Output</h3>
              <pre className="mt-4 max-h-96 overflow-auto rounded-2xl bg-slate-950 p-4 text-xs text-slate-200">
                {JSON.stringify(record.aiOutput ?? {}, null, 2)}
              </pre>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
