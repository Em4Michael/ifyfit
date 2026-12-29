'use client';
import { BarChart3, Boxes, ClipboardList, LogOut, Mail, Megaphone, Newspaper, PackagePlus, Settings, Star, Tags } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { Wordmark } from '@/components/layout/header';
import { ThemeToggle } from '@/components/layout/theme-toggle';
import { Button } from '@/components/ui/button';
import { ListSkeleton } from '@/components/ui/feedback';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

const NAV = [
  ['/admin', 'Dashboard', BarChart3],
  ['/admin/orders', 'Orders', ClipboardList],
  ['/admin/orders/new', 'Place order', PackagePlus],
  ['/admin/products', 'Products', Boxes],
  ['/admin/categories', 'Categories', Tags],
  ['/admin/blog', 'Blog', Newspaper],
  ['/admin/promotions', 'Promotions', Megaphone],
  ['/admin/reviews', 'Reviews', Star],
  ['/admin/messages', 'Messages', Mail],
  ['/admin/settings', 'Settings', Settings],
] as const;

/** This guard is for navigation only; the API checks the admin role on every request. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, ready, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (ready && user?.role !== 'admin') router.replace(user ? '/' : '/login?next=/admin');
  }, [ready, user, router]);

  if (user?.role !== 'admin') return <div className="container-page py-16"><ListSkeleton /></div>;
  const active = [...NAV].reverse().find(([href]) => pathname === href || (href !== '/admin' && pathname.startsWith(`${href}/`)))?.[0];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="border-b border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between p-4"><Wordmark /><ThemeToggle /></div>
        <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col">
          {NAV.map(([href, label, Icon]) => (
            <Link key={href} href={href} aria-current={active === href ? 'page' : undefined} className={cn('flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap', active === href ? 'bg-fg text-bg' : 'hover:bg-fg/5')}>
              <Icon className="size-4" aria-hidden />{label}
            </Link>
          ))}
        </nav>
        <div className="hidden p-3 lg:mt-auto lg:block">
          <Button variant="ghost" className="w-full justify-start" onClick={async () => { await logout(); router.push('/'); }}><LogOut className="size-4" />Sign out</Button>
        </div>
      </aside>
      <main id="main" className="min-w-0 p-4 sm:p-8">{children}</main>
    </div>
  );
}
