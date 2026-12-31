import type { Metadata } from 'next';
import PostList from '@/components/PostList';
import { getBlogPosts } from '@/lib/blog';
import { pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata(
  'Articles',
  'Articles on AI control, evals, guardrails, running AI agents and observability.',
  '/blog'
);

// Everything before the site turned to AI and observability: gaming guilds and crypto.
const EARLIER_BEFORE = '2025-01-01';

export default function BlogPage() {
  const posts = getBlogPosts();
  const current = posts.filter((post) => post.date >= EARLIER_BEFORE);
  const earlier = posts.filter((post) => post.date < EARLIER_BEFORE);

  return (
    <div className="wrap section">
      <h1 className="h1 mb-10">Articles</h1>
      <PostList posts={current} headingLevel="h2" />
      {earlier.length > 0 && (
        <section className="mt-16">
          <h2 className="h2">Earlier writing</h2>
          <p className="muted mb-6 mt-2 text-lg">Gaming guilds and crypto, from 2023.</p>
          <PostList posts={earlier} />
        </section>
      )}
    </div>
  );
}
