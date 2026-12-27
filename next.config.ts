import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static report files are published independently by the product repository.
  async redirects() {
    const pages = "https://jason-vaughan.github.io/TangleClaw";
    return [
      { source: "/roadmap", destination: pages + "/", permanent: false },
      { source: "/reports", destination: pages + "/reports/", permanent: false },
      { source: "/reports/:version", destination: pages + "/reports/:version/", permanent: false },
    ];
  },
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",")
    .map((host) => host.trim())
    .filter(Boolean),
};

export default nextConfig;
