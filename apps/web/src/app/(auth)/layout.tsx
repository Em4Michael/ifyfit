import type { ReactNode } from 'react';
import { Wordmark } from '@/components/layout/header';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-[#111012] p-12 text-white lg:flex">
        <Wordmark />
        <p className="max-w-sm font-display text-4xl leading-tight font-extrabold">Made for the shift. Ready for the gym.</p>
        <span className="h-px w-24 bg-gold" />
      </div>
      <div className="flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden"><Wordmark /></div>
          {children}
        </div>
      </div>
    </main>
  );
}
