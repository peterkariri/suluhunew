import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Netlify's Next.js Runtime manages its own output tracing; standalone is
  // only needed for the Docker-based deploy path.
  ...(process.env.NETLIFY ? {} : { output: 'standalone' }),
  transpilePackages: ['@suluhu/shared', '@suluhu/ui'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'images.pexels.com' },
    ],
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      '@suluhu/shared': path.resolve(__dirname, '../../packages/shared/src/index.ts'),
      '@suluhu/ui': path.resolve(__dirname, '../../packages/ui/src/index.ts'),
    };
    return config;
  },
};

export default nextConfig;
