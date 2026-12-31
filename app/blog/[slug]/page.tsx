import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { decodeHtmlEntities } from '@/lib/html-entities';
import { markdownToHtml } from '@/lib/markdown';
import { cleanSummary, formatDate, getRelatedPosts, toIsoDate } from '@/lib/blog';
import { LINKS, SITE_URL } from '@/lib/site';
import ShareButtons from './ShareButtons';
import RelatedPosts from './RelatedPosts';

const blogDir = path.join(process.cwd(), 'content', 'blog');

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  const description = post.summary || `${post.title} — ripXG`;

  const ogImageUrl = post.featuredImage
    ? post.featuredImage.startsWith('http')
      ? post.featuredImage
      : `${SITE_URL}${post.featuredImage}`
    : `${SITE_URL}/og?title=${encodeURIComponent(post.title)}&description=${encodeURIComponent(description.substring(0, 120))}`;

  return {
    title: post.title,
    description,
    openGraph: {
      title: post.title,
      description,
      url: `${SITE_URL}/blog/${slug}`,
      type: 'article',
      publishedTime: post.date,
      authors: ['Jeff Chau'],
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description,
      images: [ogImageUrl],
      site: '@rip_xg',
      creator: '@rip_xg',
    },
    alternates: {
      canonical: `${SITE_URL}/blog/${slug}`,
    },
  };
}

export async function generateStaticParams() {
  const filenames = fs.readdirSync(blogDir);
  return filenames.map((filename) => ({
    slug: filename.replace(/\.mdx$/, ''),
  }));
}

function getBlogPost(slug: string) {
  const filePath = path.join(blogDir, `${slug}.mdx`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(fileContents);

  return {
    slug,
    title: decodeHtmlEntities(data.title || ''),
    date: toIsoDate(data.date),
    dateModified: toIsoDate(data.date_modified || data.date),
    author: data.author || 'Jeff Chau',
    summary: data.summary ? cleanSummary(data.summary) : undefined,
    featuredImage: data.featured_image || null,
    tags: data.tags || [],
    content,
    wordpressUrl: data.wordpressUrl,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedPosts(slug, post.tags);
  const description = post.summary || `${post.title} — ripXG`;

  const imageUrl = post.featuredImage
    ? post.featuredImage.startsWith('http')
      ? post.featuredImage
      : `${SITE_URL}${post.featuredImage}`
    : `${SITE_URL}/og?title=${encodeURIComponent(post.title)}&description=${encodeURIComponent(description.substring(0, 120))}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description,
    datePublished: new Date(post.date).toISOString(),
    dateModified: new Date(post.dateModified).toISOString(),
    author: {
      '@type': 'Person',
      name: post.author,
      url: `${SITE_URL}/about`,
    },
    image: imageUrl,
    url: `${SITE_URL}/blog/${slug}`,
    publisher: {
      '@type': 'Organization',
      name: 'ripXG',
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/favicon.ico`,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 md:py-16">
        <header className="mb-10">
          <p className="muted text-sm">
            {post.author}, <time dateTime={post.date}>{formatDate(post.date)}</time>
          </p>
          <h1 className="h1 mt-4">{post.title}</h1>
          {post.wordpressUrl && (
            <a
              href={post.wordpressUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link mt-4 inline-flex min-h-[44px] items-center"
            >
              Original post on WordPress
            </a>
          )}
        </header>

        <div className="article-content" dangerouslySetInnerHTML={{ __html: markdownToHtml(post.content) }} />

        <aside className="mt-14 rounded-lg bg-purple-950 p-6 text-white sm:p-8">
          <h2 className="text-2xl font-bold">Get the next one by email</h2>
          <p className="mt-2 max-w-[50ch] text-pretty text-purple-100">
            I write about AI control, evals and observability. It’s free, and you can unsubscribe anytime.
          </p>
          <div className="mt-5 flex flex-wrap gap-4">
            <a href={LINKS.newsletter} className="btn btn-gold">
              Subscribe
            </a>
            <a href={LINKS.linkedin} className="btn btn-outline">
              Follow on LinkedIn
            </a>
          </div>
        </aside>

        <div className="mt-10">
          <ShareButtons url={`${SITE_URL}/blog/${slug}`} title={post.title} />
        </div>

        <RelatedPosts posts={relatedPosts} />
      </article>
    </>
  );
}
