'use client';

import { useRouter } from 'next/navigation';

export function BackButton() {
  const router = useRouter();

  return (
    <div className="fixed left-4 top-4 z-50">
      <button
        type="button"
        onClick={() => router.back()}
        className="rounded-full border border-slate-700 bg-slate-900/90 px-4 py-2 text-sm font-medium text-slate-100 shadow-lg shadow-slate-950/40 transition hover:bg-slate-800"
      >
        ← Back
      </button>
    </div>
  );
}
