import Link from 'next/link';

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <h1 className="text-4xl font-semibold">Dashboard</h1>
        <p className="text-slate-300">Your resume analysis history, job matches, and recommendations will appear here.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <Link href="/history" className="sm:col-span-3 inline-flex items-center justify-center rounded-full bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm font-medium text-white">
            View History
          </Link>
          
          <Link href="/jobs" className="rounded-3xl border border-slate-700 bg-slate-900/90 px-6 py-5 text-left hover:border-indigo-500">
            <p className="text-xl font-semibold text-white">Job Management</p>
            <p className="mt-2 text-slate-400">Create, update, and delete job descriptions.</p>
          </Link>
          <Link href="/job-analyzer" className="rounded-3xl border border-slate-700 bg-slate-900/90 px-6 py-5 text-left hover:border-indigo-500">
            <p className="text-xl font-semibold text-white">Job Analyzer</p>
            <p className="mt-2 text-slate-400">Compare resumes against saved job descriptions.</p>
          </Link>
          <Link href="/resume" className="rounded-3xl border border-slate-700 bg-slate-900/90 px-6 py-5 text-left hover:border-indigo-500">
            <p className="text-xl font-semibold text-white">Upload Resume</p>
            <p className="mt-2 text-slate-400">Add a local resume file and parse it for AI analysis.</p>
          </Link>
        </div>
      </div>
    </main>
  );
}
