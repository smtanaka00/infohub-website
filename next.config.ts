import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Turbopack's default 'childProcesses' strategy talks to its Node workers over a
    // loopback TCP socket. Sandboxed/firewalled machines reject that connection with
    // `connect EPERM 127.0.0.1:*`, which breaks the Tailwind loader in globals.css.
    // Worker threads need no socket, so they work in restricted environments.
    // Next.js automatically falls back to 'childProcesses' on Node.js >= 24.13.1,
    // where worker-thread teardown is unsafe.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value:
              'camera=(self "https://meet.jit.si"), microphone=(self "https://meet.jit.si")',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
