/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    // Retired pages. Published articles and /orion-ai still link to /get-started.
    return ['/get-started', '/demo'].map((source) => ({
      source,
      destination: '/contact',
      permanent: false,
    }));
  },
};

export default nextConfig;
