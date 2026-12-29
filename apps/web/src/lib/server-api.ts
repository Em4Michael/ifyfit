import type { Category, Paged, Post, Product, Review, StoreSettings } from '@ifyfit/shared';
import { cache } from 'react';

const base = process.env.API_URL ?? 'http://localhost:4000';

async function get<T>(path: string): Promise<T> {
  const response = await fetch(`${base}/api${path}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`API ${response.status} for ${path}`);
  return response.json() as Promise<T>;
}

export const getCategories = cache(() => get<Category[]>('/categories'));
export const getSettings = cache(() => get<StoreSettings>('/settings'));
export const getOptions = () => get<{ sizes: string[]; colours: string[] }>('/options');
export const getPosts = () => get<Post[]>('/posts');
export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const response = await fetch(`${base}/api/posts/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json() as Promise<Post>;
});
export const getProducts = (query: Record<string, string> = {}) => get<Paged<Product>>(`/products?${new URLSearchParams(query)}`);
export const getReviews = (id: string) => get<Review[]>(`/products/${id}/reviews`);

export const getProduct = cache(async (slug: string): Promise<Product | null> => {
  const response = await fetch(`${base}/api/products/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json() as Promise<Product>;
});
