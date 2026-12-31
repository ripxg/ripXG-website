import Link from 'next/link';
import { formatDate, type BlogPost } from '@/lib/blog';

/** Ruled list of articles: date in the margin, title and summary beside it. */
export default function PostList({ posts, headingLevel = 'h3' }: { posts: BlogPost[]; headingLevel?: 'h2' | 'h3' }) {
  const Heading = headingLevel;
  return (
    <ul className="divide-y divide-purple-200 border-y border-purple-200 dark:divide-purple-800 dark:border-purple-800">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link href={`/blog/${post.slug}`} className="focus-ring group grid gap-2 py-6 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-8">
            <time dateTime={post.date} className="muted text-sm md:pt-1">
              {formatDate(post.date)}
            </time>
            <div>
              <Heading className="text-balance text-xl font-bold leading-snug underline-offset-4 group-hover:underline">
                {post.title}
              </Heading>
              {post.summary && <p className="muted mt-2 line-clamp-2 max-w-[65ch] text-pretty">{post.summary}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
