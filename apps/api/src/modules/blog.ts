import { postSchema, type Post } from '@ifyfit/shared';
import { Router } from 'express';
import { notFound } from '../lib/errors';
import { assertId, parse, slugify } from '../lib/util';
import { PostModel } from '../models';

export const blogRouter = Router();
export const adminBlogRouter = Router();

interface PostRecord { _id: unknown; title: string; slug: string; excerpt: string; body: string; coverUrl: string; status: Post['status']; publishedAt?: Date | null }
const toPost = (p: PostRecord): Post => ({
  id: String(p._id), title: p.title, slug: p.slug, excerpt: p.excerpt, body: p.body, coverUrl: p.coverUrl,
  status: p.status, publishedAt: p.publishedAt?.toISOString() ?? null,
});

blogRouter.get('/posts', async (_req, res) => {
  const posts = await PostModel.find({ status: 'published' }).sort({ publishedAt: -1 }).limit(50).lean();
  res.json(posts.map(toPost));
});

blogRouter.get('/posts/:slug', async (req, res) => {
  const post = await PostModel.findOne({ slug: String(req.params.slug), status: 'published' }).lean();
  if (!post) throw notFound('Article');
  res.json(toPost(post));
});

adminBlogRouter.get('/posts', async (_req, res) => {
  const posts = await PostModel.find().sort({ updatedAt: -1 }).limit(100).lean();
  res.json(posts.map(toPost));
});

adminBlogRouter.post('/posts', async (req, res) => {
  const data = parse(postSchema, req.body);
  const base = slugify(data.title);
  let slug = base;
  for (let n = 2; await PostModel.exists({ slug }); n++) slug = `${base}-${n}`;
  const post = await PostModel.create({ ...data, slug, publishedAt: data.status === 'published' ? new Date() : null });
  res.status(201).json(toPost(post));
});

adminBlogRouter.put('/posts/:id', async (req, res) => {
  const data = parse(postSchema, req.body);
  const post = await PostModel.findById(assertId(req.params.id, 'Article'));
  if (!post) throw notFound('Article');
  post.set(data);
  if (data.status === 'published') post.publishedAt ??= new Date();
  await post.save();
  res.json(toPost(post));
});

adminBlogRouter.delete('/posts/:id', async (req, res) => {
  const post = await PostModel.findByIdAndDelete(assertId(req.params.id, 'Article'));
  if (!post) throw notFound('Article');
  res.status(204).end();
});
