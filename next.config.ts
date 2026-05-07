import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Pin tracing root so Next doesn't pick up the parent lockfile.
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
