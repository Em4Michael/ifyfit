import { useId, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const control =
  'w-full rounded-md border border-line bg-surface px-3 text-base sm:text-sm placeholder:text-muted/70 transition-colors hover:border-fg/30 aria-[invalid=true]:border-danger';

interface Labelled { label: string; error?: string; hint?: ReactNode }

function Field({ id, label, error, hint, className, children }: Labelled & { id: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-danger">{error}</p>
      ) : (
        hint && <p className="text-xs text-muted">{hint}</p>
      )}
    </div>
  );
}

const aria = (id: string, error?: string) => ({ id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-error` : undefined });

export function Input({ label, error, hint, className, ...props }: ComponentProps<'input'> & Labelled) {
  const id = useId();
  return (
    <Field {...{ id, label, error, hint, className }}>
      <input className={cn(control, 'h-11')} {...aria(id, error)} {...props} />
    </Field>
  );
}
export function Textarea({ label, error, hint, className, ...props }: ComponentProps<'textarea'> & Labelled) {
  const id = useId();
  return (
    <Field {...{ id, label, error, hint, className }}>
      <textarea className={cn(control, 'min-h-28 py-2.5')} {...aria(id, error)} {...props} />
    </Field>
  );
}
export function Select({ label, error, hint, className, ...props }: ComponentProps<'select'> & Labelled) {
  const id = useId();
  return (
    <Field {...{ id, label, error, hint, className }}>
      <select className={cn(control, 'h-11')} {...aria(id, error)} {...props} />
    </Field>
  );
}
export function Checkbox({ label, ...props }: ComponentProps<'input'> & { label: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" className="size-4 accent-[var(--accent)]" {...props} />
      {label}
    </label>
  );
}
