'use client';
import { usePrefs } from '@/lib/prefs';

const control = 'h-8 rounded-md border border-line bg-bg px-1.5 text-xs font-medium';

export function PreferenceSwitcher() {
  const { locale, currency, t, setPreference } = usePrefs();
  return (
    <div className="flex items-center gap-2">
      <select aria-label={t.common.region} className={control} value={currency} onChange={(e) => setPreference('currency', e.target.value)}>
        <option value="GBP">{t.common.uk}</option>
        <option value="NGN">{t.common.ng}</option>
      </select>
      <select aria-label={t.common.language} className={control} value={locale} onChange={(e) => setPreference('locale', e.target.value)}>
        <option value="en">English</option>
        <option value="it">Italiano</option>
      </select>
    </div>
  );
}
