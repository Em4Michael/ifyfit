'use client';
import { settingsSchema, type StoreSettings } from '@ifyfit/shared';
import { useState, type Dispatch, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ErrorState, ListSkeleton, Notice } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';
import { useApi } from '@/lib/use-api';

/** Loads the store settings, lets a page edit part of them and saves the whole document. */
export function SettingsEditor({ children }: { children: (data: StoreSettings, set: Dispatch<StoreSettings>) => ReactNode }) {
  const { data, error, reload, setData } = useApi<StoreSettings>('/settings');
  const [result, setResult] = useState<{ ok: boolean; message: string }>();
  const [busy, setBusy] = useState(false);

  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!data) return <ListSkeleton />;

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = settingsSchema.safeParse(data);
    if (!parsed.success) return setResult({ ok: false, message: `${parsed.error.issues[0]!.path.join(' ')}: ${parsed.error.issues[0]!.message}` });
    setBusy(true);
    try {
      await api('/admin/settings', { method: 'PUT', body: parsed.data });
      setResult({ ok: true, message: 'Saved' });
    } catch (err) {
      setResult({ ok: false, message: (err as ApiError).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} className="max-w-2xl space-y-8">
      {children(data, setData)}
      {result && <Notice tone={result.ok ? 'success' : 'error'}>{result.message}</Notice>}
      <Button type="submit" loading={busy}>Save</Button>
    </form>
  );
}
