import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable standalone output for Docker deployment
  output: 'standalone',

  // Disable x-powered-by header for security
  poweredByHeader: false,

  // Image optimization config
  images: {
    formats: ['image/webp'],
    remotePatterns: [],
  },
};

export default nextConfig;
