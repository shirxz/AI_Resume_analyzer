import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-50 p-8">
      <section className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-10 shadow-xl shadow-slate-950/20">
          <h1 className="text-4xl font-semibold">AI Resume Analyzer</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Upload resumes, compare them to job descriptions, and get ATS insights powered by AI.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/auth/login" className="rounded-lg bg-indigo-600 px-5 py-3 font-medium text-white hover:bg-indigo-500">
              Login
            </Link>
            <Link href="/auth/register" className="rounded-lg border border-slate-700 px-5 py-3 text-slate-200 hover:bg-slate-800">
              Register
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
