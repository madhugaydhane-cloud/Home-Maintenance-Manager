import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Allow phone access over LAN during local development
  allowedDevOrigins: ["10.197.137.68"],
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb",
      allowedOrigins: ["10.197.137.68:3000", "localhost:3000"],
    },
  },
};

export default nextConfig;
