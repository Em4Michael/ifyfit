import { Skeleton } from '@/components/ui/feedback';

export default function Loading() {
  return (
    <div className="container-page py-14" role="status" aria-label="Loading">
      <Skeleton className="mb-10 h-12 w-64" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-4/5" />)}
      </div>
    </div>
  );
}
