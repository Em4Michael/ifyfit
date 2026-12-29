'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { api } from '@/lib/api';

const track = (path: string, newVisit = false) => api('/track', { method: 'POST', body: { path, newVisit } }).catch(() => {});

/** Cookie-free counting of pages and of clicks out to eBay and social media. Order pages are excluded. */
export function PageTracker() {
  const pathname = usePathname();
  const last = useRef('');

  useEffect(() => {
    if (pathname === last.current || pathname.startsWith('/order/')) return;
    last.current = pathname;
    let newVisit = false;
    try {
      newVisit = !sessionStorage.getItem('visited');
      sessionStorage.setItem('visited', '1');
    } catch {
      // Without storage the page view still counts.
    }
    void track(pathname, newVisit);
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const name = (event.target as Element).closest<HTMLElement>('[data-out]')?.dataset.out;
      if (name) void track(`/out/${name}`);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
