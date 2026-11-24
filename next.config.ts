import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow runtime-uploaded images in public/uploads/ to serve immediately
    unoptimized: true,
  },
};

export default nextConfig;
