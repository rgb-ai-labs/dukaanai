import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  allowedDevOrigins: ['localhost', '192.168.1.5', '192.168.1.5:3000', '192.168.1.7', '192.168.1.7:3000'],
};

export default nextConfig;

