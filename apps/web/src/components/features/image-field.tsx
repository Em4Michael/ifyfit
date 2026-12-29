'use client';
import { Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { ProductImage } from '@/components/shared/product-image';
import { Button, buttonStyles } from '@/components/ui/button';
import { api } from '@/lib/api';

interface Signature { cloudName: string; apiKey: string; timestamp: number; folder: string; signature: string }

async function upload(file: File): Promise<string> {
  if (file.size > 5 * 1024 * 1024) throw new Error('Choose a picture under 5 MB');
  const s = await api<Signature>('/admin/uploads/signature', { method: 'POST' });
  const form = new FormData();
  form.set('file', file);
  form.set('api_key', s.apiKey);
  form.set('timestamp', String(s.timestamp));
  form.set('folder', s.folder);
  form.set('signature', s.signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`, { method: 'POST', body: form });
  if (!response.ok) throw new Error('Upload failed. Please try again.');
  return ((await response.json()) as { secure_url: string }).secure_url;
}

export function ImageField({ value, onChange, error }: { value: string[]; onChange: (images: string[]) => void; error?: string }) {
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');

  const addLink = () => {
    if (!/^https?:\/\/\S+$/.test(link.trim())) return setFailure('Paste a full link starting with http');
    onChange([...value, link.trim()]);
    setLink('');
    setFailure('');
  };
  const addFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setFailure('');
    try {
      onChange([...value, await upload(file)]);
    } catch (e) {
      setFailure((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 text-sm font-medium">Pictures (the first is the cover)</legend>
      <ul className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <li key={`${src}-${i}`} className="relative">
            <ProductImage src={src} alt={`Picture ${i + 1}`} sizes="96px" className="h-28 w-24 rounded-md" />
            <button type="button" aria-label={`Remove picture ${i + 1}`} onClick={() => onChange(value.filter((_, x) => x !== i))} className="absolute top-1 right-1 rounded-sm bg-bg p-1"><Trash2 className="size-3.5" /></button>
          </li>
        ))}
      </ul>
      {value.length < 8 && (
        <div className="flex flex-wrap gap-2">
          <input value={link} onChange={(e) => setLink(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addLink(); } }} placeholder="Paste an image link" aria-label="Image link" className="h-10 min-w-48 flex-1 rounded-md border border-line bg-surface px-3 text-sm" />
          <Button variant="secondary" size="sm" className="h-10" onClick={addLink}>Add link</Button>
          <label className={buttonStyles({ variant: 'secondary', size: 'sm' }) + ' h-10 cursor-pointer'}>
            <Upload className="size-4" />{busy ? 'Uploading…' : 'Upload'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busy} onChange={(e) => { void addFile(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
        </div>
      )}
      {(failure || error) && <p className="text-sm text-danger">{failure || error}</p>}
    </fieldset>
  );
}
