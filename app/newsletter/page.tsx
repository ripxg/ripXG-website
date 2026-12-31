import type { Metadata } from 'next';
import PostList from '@/components/PostList';
import { getRecentPublishedPosts } from '@/lib/blog';
import { LINKS, pageMetadata } from '@/lib/site';

export const metadata: Metadata = pageMetadata(
  'Newsletter',
  'Notes on AI control, evals, guardrails and observability by email. Free, and you can unsubscribe anytime.',
  '/newsletter'
);

export default function NewsletterPage() {
  return (
    <div className="wrap section">
      <h1 className="h1 max-w-[18ch]">AI control and observability, by email</h1>
      <p className="mt-6 max-w-[60ch] text-pretty text-lg leading-relaxed">
        What teams are asking about evals and guardrails, what regulators in Asia are changing, and what I learn
        running my own agents. It’s free, and you can unsubscribe anytime.
      </p>
      <a href={LINKS.newsletter} className="btn btn-solid mt-8">
        Subscribe on Substack
      </a>
      <h2 className="h2 mb-6 mt-16">Recent articles</h2>
      <PostList posts={getRecentPublishedPosts(3)} />
    </div>
  );
}
