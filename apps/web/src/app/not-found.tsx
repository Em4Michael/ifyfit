import { ButtonLink } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/feedback';

export default function NotFound() {
  return (
    <main className="container-page py-24">
      <EmptyState title="We can’t find that page" action={<ButtonLink href="/shop">Go to the shop</ButtonLink>}>
        It may have moved, or the piece may no longer be available.
      </EmptyState>
    </main>
  );
}
