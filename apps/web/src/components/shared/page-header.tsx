import type { ReactNode } from 'react';

export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <header className="border-b border-line pt-10 pb-8 sm:pt-14">
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h1 className="text-4xl sm:text-5xl">{title}</h1>
      {children && <p className="mt-3 max-w-xl text-muted">{children}</p>}
    </header>
  );
}
