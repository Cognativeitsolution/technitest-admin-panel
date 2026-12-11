import type { NextConfig } from "next";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.trim().replace(/\/$/, "") ||
  "https://tech-ni-test-staging.efinder24.com";
const AI_API_BASE_URL =
  process.env.NEXT_PUBLIC_AI_API_BASE_URL?.trim().replace(/\/$/, "") ||
  "https://tech-ni-test-ai.naveedkhangroup.com";

const apiUrl = new URL(API_BASE_URL);
const aiApiUrl = new URL(AI_API_BASE_URL);

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.pravatar.cc",
      },
      {
        protocol: apiUrl.protocol.replace(":", "") as "http" | "https",
        hostname: apiUrl.hostname,
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "platform-lookaside.fbsbx.com",
      },
      {
        protocol: "https",
        hostname: "**.googleusercontent.com",
        pathname: "/**",
      },
      {
        protocol: aiApiUrl.protocol.replace(":", "") as "http" | "https",
        hostname: aiApiUrl.hostname,
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*/",
        destination: `${API_BASE_URL}/api/:path*/`,
      },
      {
        source: "/api/:path*",
        destination: `${API_BASE_URL}/api/:path*`,
      },
      {
        source: "/media/:path*",
        destination: `${API_BASE_URL}/media/:path*`,
      },
      {
        source: "/ai-api/:path*",
        destination: `${AI_API_BASE_URL}/api/:path*`,
      },
      {
        source: "/ai-uploads/:path*",
        destination: `${AI_API_BASE_URL}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;
