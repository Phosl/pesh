import type { NextConfig } from "next";

const isPublic = process.env.NEXT_PUBLIC_SITE_VISIBILITY === "public";

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
  },
  poweredByHeader: false,
  reactStrictMode: true,
  async headers() {
    if (isPublic) return [];

    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow, noarchive",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
