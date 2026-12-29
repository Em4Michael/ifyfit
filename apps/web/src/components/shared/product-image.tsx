import Image from 'next/image';
import { cn } from '@/lib/utils';

/** Only our image host goes through the optimiser; pasted links load directly. */
export function ProductImage({ src, alt, className, sizes = '(min-width: 1024px) 25vw, 50vw', priority }: { src?: string; alt: string; className?: string; sizes?: string; priority?: boolean }) {
  return (
    <div className={cn('relative overflow-hidden bg-tint', className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={!src.startsWith('https://res.cloudinary.com/')} className="object-cover" />
      ) : (
        <span role="img" aria-label={alt} className="absolute inset-0 grid place-items-center">
          <svg viewBox="0 0 100 100" className="w-2/5 max-w-40" aria-hidden>
            <path d="M32 18 12 30l8 17 10-4v39h40V43l10 4 8-17-20-12c-3 6-10 9-18 9s-15-3-18-9Z" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" />
            <path d="M44 66 56 40" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </span>
      )}
    </div>
  );
}
