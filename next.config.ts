import type { NextConfig } from "next";

const isPublic = process.env.NEXT_PUBLIC_SITE_VISIBILITY === "public";

const nextConfig: NextConfig = {
  experimental: {
    globalNotFound: true,
  },
  poweredByHeader: false,
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/",
        destination: "/en",
        permanent: true,
      },
      {
        source: "/:locale(it|he)/media-kit",
        destination: "/en/downloads",
        permanent: true,
      },
      {
        source: "/:locale(it|he)/:path*",
        destination: "/en/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    const downloadHeaders = {
      source: "/downloads/:path*",
      headers: [
        { key: "Content-Disposition", value: "attachment" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Robots-Tag", value: "noindex, noarchive" },
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    };
    const videoHeaders = {
      source: "/media/video/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Robots-Tag", value: "noindex, noarchive" },
        {
          key: "Cache-Control",
          value: "public, max-age=31536000, immutable",
        },
      ],
    };

    if (isPublic) return [downloadHeaders, videoHeaders];

    return [
      downloadHeaders,
      videoHeaders,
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
