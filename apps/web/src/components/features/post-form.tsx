'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { postSchema, type Post, type PostInput } from '@ifyfit/shared';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { z } from 'zod';
import { Button, ButtonLink } from '@/components/ui/button';
import { Input, Select, Textarea } from '@/components/ui/field';
import { Notice } from '@/components/ui/feedback';
import { api, ApiError } from '@/lib/api';

export function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const [failure, setFailure] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.input<typeof postSchema>, unknown, PostInput>({
    resolver: zodResolver(postSchema),
    defaultValues: post ?? { title: '', excerpt: '', body: '', coverUrl: '', status: 'draft' },
  });
  const save = handleSubmit(async (values) => {
    try {
      await api(post ? `/admin/posts/${post.id}` : '/admin/posts', { method: post ? 'PUT' : 'POST', body: values });
      router.push('/admin/blog');
    } catch (e) {
      setFailure((e as ApiError).message);
    }
  });
  const remove = async () => {
    if (!window.confirm('Delete this article for good?')) return;
    try {
      await api(`/admin/posts/${post!.id}`, { method: 'DELETE' });
      router.push('/admin/blog');
    } catch (e) {
      setFailure((e as ApiError).message);
    }
  };
  return (
    <form onSubmit={save} noValidate className="max-w-3xl space-y-4">
      <Input label="Title" error={errors.title?.message} {...register('title')} />
      <Input label="Summary" error={errors.excerpt?.message} {...register('excerpt')} />
      <Input label="Cover picture link (optional)" type="url" error={errors.coverUrl?.message} {...register('coverUrl')} />
      <Textarea label="Article" rows={16} hint="Leave a blank line between paragraphs." error={errors.body?.message} {...register('body')} />
      <Select label="Status" {...register('status')}><option value="draft">Draft</option><option value="published">Published</option></Select>
      {failure && <Notice tone="error">{failure}</Notice>}
      <div className="flex gap-3">
        <Button type="submit" loading={isSubmitting}>Save</Button>
        <ButtonLink href="/admin/blog" variant="ghost">Cancel</ButtonLink>
        {post && <Button variant="danger" className="ml-auto" onClick={remove}>Delete</Button>}
      </div>
    </form>
  );
}
