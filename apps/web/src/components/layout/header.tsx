'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Images, Info, Menu, MessageCircle, Newspaper, PackageSearch, ShoppingBag, Store, Tag, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { CartDrawer } from '@/components/features/cart-drawer';
import { Logo } from '@/components/shared/logo';
import { Button, ButtonLink } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { useCart } from '@/lib/cart';
import { usePrefs } from '@/lib/prefs';
import { cn } from '@/lib/utils';
import { PreferenceSwitcher } from './preference-switcher';
import { ThemeToggle } from './theme-toggle';

export const Wordmark = () => (
  <Link href="/" className="shrink-0"><Logo className="h-7 w-auto" /></Link>
);

/** `tiles` is the two-column mobile dropdown; otherwise a row of text links. */
function NavLinks({ tiles, onNavigate }: { tiles?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const onSale = useSearchParams().get('sale') === '1';
  const { t } = usePrefs();
  const links = [
    ['/shop', t.nav.shop, Store], ['/shop?sale=1', t.nav.offers, Tag], ['/gallery', t.nav.gallery, Images], ['/blog', t.nav.blog, Newspaper],
    ['/about', t.nav.about, Info], ['/contact', t.nav.contact, MessageCircle], ['/track', t.nav.track, PackageSearch],
  ] as const;

  return links.map(([href, label, Icon], i) => {
    const active = href === '/shop?sale=1' ? pathname === '/shop' && onSale : pathname.startsWith(href) && !(href === '/shop' && onSale);
    const current = active ? 'page' : undefined;
    if (!tiles) {
      return (
        <Link key={href} href={href} aria-current={current} className={cn('py-2 text-sm font-semibold decoration-accent decoration-2 underline-offset-8 hover:underline', active && 'underline')}>
          {label}
        </Link>
      );
    }
    return (
      <motion.div key={href} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 + i * 0.03 }} className={cn(href === '/track' && 'col-span-2')}>
        <Link href={href} onClick={onNavigate} aria-current={current} className={cn('group flex h-full items-center gap-3 rounded-xl border p-3 text-sm font-bold transition-colors', active ? 'border-accent bg-tint' : 'border-line bg-surface hover:border-accent/60')}>
          <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg', active ? 'bg-accent text-accent-fg' : 'bg-tint text-accent')}><Icon className="size-4" aria-hidden /></span>
          <span className="min-w-0 flex-1">{label}</span>
          <ArrowUpRight className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
        </Link>
      </motion.div>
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
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    document.addEventListener('keydown', onKey);
    // The page behind must not scroll while the menu is open.
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Widening the window past the mobile layout closes the menu.
    const wide = window.matchMedia('(min-width: 1024px)');
    const onWide = () => wide.matches && setMenu(false);
    wide.addEventListener('change', onWide);
    return () => {
      document.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', onWide);
      document.body.style.overflow = previous;
    };
  }, [menu]);
  const account = user?.role === 'admin' ? '/admin' : user ? '/account' : '/login';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/95 backdrop-blur-sm">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Wordmark />
        <nav aria-label="Main" className="hidden gap-6 lg:flex"><Suspense><NavLinks /></Suspense></nav>
        <div className="flex items-center">
          <ThemeToggle />
          <ButtonLink href={account} variant="ghost" size="icon" aria-label={user ? t.nav.account : t.nav.signIn}><UserRound className="size-5" /></ButtonLink>
          <Button variant="ghost" size="icon" className="relative" onClick={() => setOpen(true)} aria-label={`${t.cart.open} (${count})`}>
            <ShoppingBag className="size-5" />
            {count > 0 && <span className="absolute top-1 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] text-accent-fg">{count}</span>}
          </Button>
          <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMenu((v) => !v)} aria-label={menu ? t.nav.menu : t.nav.openMenu} aria-expanded={menu} aria-controls="mobile-menu">
            {menu ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex h-11 items-center justify-end"><PreferenceSwitcher /></div>
      </div>
      <AnimatePresence>
        {menu && (
          <>
            {/* Tapping the dimmed page closes the menu. */}
            <motion.div aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenu(false)} className="absolute inset-x-0 top-full h-dvh bg-black/50 lg:hidden" />
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="absolute inset-x-0 top-full max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-b-2xl border-b-4 border-gold bg-bg shadow-2xl lg:hidden"
            >
              <nav aria-label="Mobile" className="container-page grid grid-cols-2 gap-2.5 py-4">
                <Suspense><NavLinks tiles onNavigate={() => setMenu(false)} /></Suspense>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <CartDrawer />
    </header>
  );
}