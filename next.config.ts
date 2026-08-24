import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Don't write extra files into the project on every dev or build run.
  agentRules: false,
};

export default nextConfig;
