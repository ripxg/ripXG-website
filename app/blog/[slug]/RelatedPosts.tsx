import PostList from '@/components/PostList';
import type { BlogPost } from '@/lib/blog';

export default function RelatedPosts({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null;

  return (
    <section className="mt-16">
      <h2 className="mb-5 text-2xl font-bold">Related articles</h2>
      <PostList posts={posts} />
    </section>
  );
}
