import type { MetadataRoute } from 'next';
import { getBlogPosts } from '@/lib/blog';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/about', '/blog', '/contact', '/newsletter'].map((path) => ({ url: `${SITE_URL}${path}` }));
  const posts = getBlogPosts().map((post) => ({ url: `${SITE_URL}/blog/${post.slug}`, lastModified: post.dateModified }));
  return [...pages, ...posts];
}
