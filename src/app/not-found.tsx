import Link from 'next/link';
import { AlertTriangle, Home, Layers } from 'lucide-react';
import { PublicShell } from '@/components/store/PublicShell';

export default function NotFound() {
  return (
    <PublicShell>
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-panel border-gradient relative w-full max-w-md overflow-hidden rounded-2xl p-8 text-center">

          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-line bg-bg-2 text-lime shadow-lime-sm">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <span className="font-mono text-xs text-lime uppercase tracking-widest block mb-2">
            ERROR 404 • SYSTEM ANOMALY
          </span>

          <h1 className="mb-3 font-heading text-4xl font-bold tracking-display text-txt-0">
            ARTIFACT NOT FOUND
          </h1>

          <p className="text-sm text-txt-1 leading-relaxed mb-8">
            The requested coordinate or digital artifact does not exist in the Craftora matrix or has been de-indexed.
          </p>

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 w-full py-3 px-6 rounded-xl bg-lime text-bg-0 text-sm font-semibold uppercase tracking-wider shadow-[0_10px_36px_-8px_rgb(var(--lime)/0.7)] transition-shadow hover:shadow-[0_12px_44px_-4px_rgb(var(--lime)/0.9)]"
          >
            <Home className="w-4 h-4" />
            <span>Return to Store Hub</span>
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
