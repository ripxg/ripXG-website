import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { getBlogPosts } from '@/lib/blog';
import { cdata, escapeXml, toPortableHtml } from '@/lib/feed';
import { markdownToHtml } from '@/lib/markdown';
import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

/**
 * Full-article feed for Substack's importer (Settings > Import/Export > Import posts).
 * Posts up to this date were copied to Substack by hand, so listing them would import them twice.
 */
const LAST_HAND_COPIED_DATE = '2026-04-17';

export async function GET() {
  const items = getBlogPosts()
    .filter((post) => post.published && post.date > LAST_HAND_COPIED_DATE)
    .map((post) => {
      const link = `${SITE_URL}/blog/${post.slug}`;
      const file = path.join(process.cwd(), 'content', 'blog', `${post.slug}.mdx`);
      const { content } = matter(fs.readFileSync(file, 'utf8'));
      const body = toPortableHtml(markdownToHtml(content), link);
      const footer = `<p><em>Originally published at <a href="${link}">ripxg.com</a></em></p>`;
      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <description>${escapeXml(post.summary ?? '')}</description>
      <content:encoded>${cdata(`${body}\n\n${footer}`)}</content:encoded>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
    </item>`;
    })
    .join('');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <link>${SITE_URL}</link>
    <language>en</language>${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
