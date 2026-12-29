'use client';
import { ErrorState } from '@/components/ui/feedback';

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="container-page py-24">
      <ErrorState message="This page could not load. Please try again in a moment." onRetry={reset} />
    </main>
  );
}
