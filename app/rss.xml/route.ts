import { getBlogPosts } from '@/lib/blog';

import { SITE_DESCRIPTION, SITE_TITLE, SITE_URL } from '@/lib/site';

export const dynamic = 'force-static';

export async function GET() {
  const posts = getBlogPosts();

  const items = posts
    .map((post) => {
      const link = `${SITE_URL}/blog/${post.slug}`;
      const pubDate = new Date(post.date).toUTCString();
      const description = post.summary ? `<description>${escapeXml(post.summary)}</description>` : '';
      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      ${description}
      <pubDate>${pubDate}</pubDate>
      <link>${link}</link>
      <guid>${link}</guid>
    </item>`;
    })
    .join('');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(SITE_TITLE)}</title>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <link>${SITE_URL}</link>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
