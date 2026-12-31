import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { decodeHtmlEntities } from './html-entities';

const blogDir = path.join(process.cwd(), 'content', 'blog');

/** Migrated WordPress summaries end in a literal "[…]". */
export function cleanSummary(summary: string): string {
  return decodeHtmlEntities(summary).replace(/\s*\[…\]\s*$/, '').trim();
}

export interface BlogPost {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  dateModified: string;
  published: boolean;
  summary?: string;
  tags: string[];
}

/** Frontmatter dates arrive as Date objects or strings; use one ISO day everywhere. */
export function toIsoDate(value: Date | string): string {
  return new Date(value).toISOString().slice(0, 10);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function getBlogPosts(): BlogPost[] {
  const filenames = fs.readdirSync(blogDir);

  const posts = filenames.map((filename) => {
    const filePath = path.join(blogDir, filename);
    const fileContents = fs.readFileSync(filePath, 'utf8');
    const { data } = matter(fileContents);

    return {
      slug: filename.replace(/\.mdx$/, ''),
      title: decodeHtmlEntities(data.title || ''),
      date: toIsoDate(data.date),
      dateModified: toIsoDate(data.date_modified || data.date),
      published: data.status !== 'draft',
      summary: data.summary ? cleanSummary(data.summary) : undefined,
      tags: (data.tags as string[]) || [],
    };
  });

  // Sort by date (newest first)
  return posts.sort((a, b) => {
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

export function getRecentPublishedPosts(count: number = 3): BlogPost[] {
  return getBlogPosts().filter((post) => post.published).slice(0, count);
}

export function getRelatedPosts(currentSlug: string, tags: string[], count: number = 4): BlogPost[] {
  const all = getBlogPosts().filter((p) => p.slug !== currentSlug);

  if (tags.length === 0) {
    return all.slice(0, count);
  }

  const scored = all.map((post) => ({
    post,
    score: post.tags.filter((t) => tags.includes(t)).length,
  }));

  scored.sort((a, b) => b.score - a.score || 0);

  return scored.slice(0, count).map((s) => s.post);
}
