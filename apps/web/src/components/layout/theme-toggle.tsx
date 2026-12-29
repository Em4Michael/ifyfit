'use client';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { usePrefs } from '@/lib/prefs';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = usePrefs();
  return (
    <Button variant="ghost" size="icon" aria-label={t.common.theme} onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
      <Sun className="size-5 dark:hidden" />
      <Moon className="hidden size-5 dark:block" />
    </Button>
  );
}
