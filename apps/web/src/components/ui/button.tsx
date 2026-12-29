import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const buttonStyles = cva(
  'inline-flex items-center justify-center gap-2 rounded-md text-sm font-semibold transition-[background-color,border-color,color,opacity,transform] duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-accent-fg hover:opacity-90',
        secondary: 'border border-fg/25 hover:border-fg',
        ghost: 'hover:bg-fg/5',
        danger: 'border border-danger/40 text-danger hover:bg-danger/10',
      },
      size: { sm: 'h-9 px-3', md: 'h-11 px-5', lg: 'h-13 px-7', icon: 'size-10' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

type Variants = VariantProps<typeof buttonStyles>;

export function Button({ className, variant, size, loading, children, disabled, ...props }: ComponentProps<'button'> & Variants & { loading?: boolean }) {
  return (
    <button type="button" className={cn(buttonStyles({ variant, size }), className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

export function ButtonLink({ className, variant, size, ...props }: ComponentProps<typeof Link> & Variants) {
  return <Link className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}
