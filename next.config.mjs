/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  images: { formats: ['image/avif', 'image/webp'] },
  async redirects() {
    // Retired product pages. Published articles still link to these addresses.
    return ['/orion-ai', '/get-started', '/demo'].map((source) => ({
      source,
      destination: '/contact',
      permanent: false,
    }));
  },
};

export default nextConfig;
