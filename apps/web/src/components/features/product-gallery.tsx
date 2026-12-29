'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { ProductImage } from '@/components/shared/product-image';
import { usePrefs } from '@/lib/prefs';
import { cn } from '@/lib/utils';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const { t } = usePrefs();
  return (
    <div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <ProductImage src={images[active]} alt={name} sizes="(min-width: 768px) 50vw, 100vw" priority className="aspect-4/5 rounded-lg" />
        </motion.div>
      </AnimatePresence>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto p-1">
          {images.map((src, i) => (
            <button key={src} type="button" onClick={() => setActive(i)} aria-label={`${t.product.picture} ${i + 1}`} aria-pressed={i === active} className={cn('shrink-0 rounded-md border-2', i === active ? 'border-accent' : 'border-transparent')}>
              <ProductImage src={src} alt="" sizes="64px" className="h-20 w-16 rounded-sm" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
