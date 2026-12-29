'use client';
import { ErrorState } from '@/components/ui/feedback';

export default function ShopError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-page py-20">
      <ErrorState message="The shop could not load just now. Please try again." onRetry={reset} />
    </div>
  );
}
