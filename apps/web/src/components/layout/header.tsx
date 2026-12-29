'use client';
import { Menu, ShoppingBag, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { CartDrawer } from '@/components/features/cart-drawer';
import { Logo } from '@/components/shared/logo';
import { Button, ButtonLink } from '@/components/ui/button';
import { Sheet } from '@/components/ui/sheet';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { usePrefs } from '@/lib/prefs';
import { cn } from '@/lib/utils';
import { PreferenceSwitcher } from './preference-switcher';
import { ThemeToggle } from './theme-toggle';

export const Wordmark = () => (
  <Link href="/" className="shrink-0"><Logo className="h-7 w-auto" /></Link>
);

function NavLinks({ offers }: { offers: boolean }) {
  const pathname = usePathname();
  const onSale = useSearchParams().get('sale') === '1';
  const { t } = usePrefs();
  const links = [
    ['/shop', t.nav.shop], ['/shop?sale=1', t.nav.offers], ['/gallery', t.nav.gallery], ['/blog', t.nav.blog],
    ['/about', t.nav.about], ['/contact', t.nav.contact], ['/track', t.nav.track],
  ].filter(([href]) => offers || href !== '/shop?sale=1');
  return links.map(([href, label]) => {
    const active = href === '/shop?sale=1' ? pathname === '/shop' && onSale : pathname.startsWith(href!) && !(href === '/shop' && onSale);
    return (
      <Link key={href} href={href!} aria-current={active ? 'page' : undefined} className={cn('py-2 text-sm font-semibold decoration-accent decoration-2 underline-offset-8 hover:underline', active && 'underline')}>
        {label}
      </Link>
    );
  });
}

export function Header() {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const { count, setOpen } = useCart();
  const { user } = useAuth();
  const { t } = usePrefs();
  useEffect(() => setMenu(false), [pathname]);
  const account = user?.role === 'admin' ? '/admin' : user ? '/account' : '/login';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Wordmark />
        <nav aria-label="Main" className="hidden gap-6 lg:flex"><Suspense><NavLinks offers /></Suspense></nav>
        <div className="flex items-center">
          <ThemeToggle />
          <ButtonLink href={account} variant="ghost" size="icon" aria-label={user ? t.nav.account : t.nav.signIn}><UserRound className="size-5" /></ButtonLink>
          <Button variant="ghost" size="icon" className="relative" onClick={() => setOpen(true)} aria-label={`${t.cart.open} (${count})`}>
            <ShoppingBag className="size-5" />
            {count > 0 && <span className="absolute top-1 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] text-accent-fg">{count}</span>}
          </Button>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenu(true)} aria-label={t.nav.openMenu}><Menu className="size-5" /></Button>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex h-11 items-center justify-end"><PreferenceSwitcher /></div>
      </div>
      <Sheet open={menu} onOpenChange={setMenu} title={t.nav.menu}>
        <nav aria-label="Mobile" className="flex flex-col gap-3 p-6"><Suspense><NavLinks offers /></Suspense></nav>
      </Sheet>
      <CartDrawer />
    </header>
  );
}
