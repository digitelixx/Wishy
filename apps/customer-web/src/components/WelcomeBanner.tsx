import { Sparkles } from 'lucide-react';
import { PLATFORM_NAME } from '@greeting-platform/shared';

export function WelcomeBanner() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
        <Sparkles className="h-3.5 w-3.5" />
        Customer Frontend Ready
      </div>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {PLATFORM_NAME}
      </h1>
      <p className="mt-2 text-slate-600">
        Local development environment is running on Astro + React + Tailwind CSS.
      </p>
    </div>
  );
}
