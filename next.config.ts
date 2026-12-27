import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow runtime-uploaded images in public/uploads/ and Supabase Storage to serve immediately
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
};

export default nextConfig;
