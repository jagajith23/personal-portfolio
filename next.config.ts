import type { NextConfig } from "next";
import { PROJECTS } from "./app/constants";

const nextConfig: NextConfig = {
  env: {
    // Shown in the footer as "Updated <month year>".
    NEXT_PUBLIC_BUILT_AT: new Date().toISOString(),
  },
  async redirects() {
    // Project pages used to live at /project/<id>.
    return PROJECTS.flatMap((p) => [
      {
        source: `/project/${p.id}`,
        destination: `/project/${p.slug}`,
        permanent: true,
      },
      {
        source: `/project/${p.id}/:image(opengraph-image|twitter-image)`,
        destination: `/project/${p.slug}/:image`,
        permanent: true,
      },
    ]);
  },
  async headers() {
    return [
      {
        // Self-hosted meme clips never change in place; rename to bust.
        source: "/memes/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "api.nuget.org",
      },
      {
        protocol: "https",
        hostname: "img.icons8.com",
      },
      {
        protocol: "https",
        hostname: "slickgrid.net",
      },
      {
        protocol: "https",
        hostname: "zustand-demo.pmnd.rs",
      },
      {
        protocol: "https",
        hostname: "docs.k8slens.dev",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
    ],
  },
};

export default nextConfig;
