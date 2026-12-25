import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
  async redirects() {
    return [
      // DesignDojo used to live at the root. Keep old bookmarks and shared board links working.
      ...["learn", "board", "dojo", "challenges"].map((section) => ({
        source: `/${section}/:path*`,
        destination: `/designdojo/${section}/:path*`,
        permanent: true,
      })),
      { source: "/pixelfi", destination: "https://pixel-fi-one.vercel.app/", permanent: false },
    ];
  },
  serverExternalPackages: ["@prisma/client", "ioredis"],
  webpack(config) {
    config.resolve.extensionAlias = {
      ...config.resolve.extensionAlias,
      ".js": [".ts", ".tsx", ".js"],
    };
    return config;
  },
};

export default nextConfig;
