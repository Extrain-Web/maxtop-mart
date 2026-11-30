import type { NextConfig } from "next";

type RemotePattern = { protocol: "http" | "https"; hostname: string; port?: string };

// The backend this build talks to (baked in at build time; see Dockerfile).
// Images uploaded in disk-storage mode are served from <backend>/uploads/…, so
// that exact host must be on the next/image allow-list — otherwise the image
// optimizer answers 400 "url parameter is not allowed" and every newly
// uploaded product photo appears broken. Only the exact host is added: a
// wildcard such as **.sslip.io would let the optimizer fetch from any IP.
function backendImagePattern(): RemotePattern[] {
  const raw =
    process.env.NEXT_PUBLIC_SERVER_URL ||
    (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/api\/?$/, "");
  if (!raw) return [];
  try {
    const u = new URL(raw);
    const protocol = u.protocol.replace(":", "");
    if (protocol !== "http" && protocol !== "https") return [];
    return [{ protocol, hostname: u.hostname, ...(u.port ? { port: u.port } : {}) }];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  // React Compiler is disabled: with it on, Suspense-wrapped pages could get
  // stuck on their fallback/loading state (Next 16.1.2 + React 19). Leave off
  // until that interaction is resolved upstream.
  reactCompiler: false,
  output: 'standalone',
  compress: true,
  poweredByHeader: false,
  // Tree-shake large icon/animation libs so pages ship far less JS.
  experimental: {
    optimizePackageImports: ['react-icons', 'framer-motion'],
  },
  images: {
    // Serve modern formats and cache optimized variants for a month so the
    // self-hosted optimizer doesn't re-process the same image on every visit.
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.kwcdn.com",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "via.placeholder.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      // Locally-stored uploads served by the backend (disk-storage mode).
      // Local dev: backend runs on http://localhost:5000.
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
      },
      {
        protocol: "http",
        hostname: "api.maxtopmartbd.com",
      },
      {
        protocol: "https",
        hostname: "api.maxtopmartbd.com",
      },
      // Production API (disk-stored uploads served by the backend).
      {
        protocol: "https",
        hostname: "api.maxtopmart.com",
      },
      {
        protocol: "http",
        hostname: "api.maxtopmart.com",
      },
      // Current production API (no-DNS sslip.io host, see docker-compose.yml).
      // Existing product images in the database point here.
      {
        protocol: "https",
        hostname: "maxtopmart-api.169.58.147.232.sslip.io",
      },
      // Whatever backend this build was configured for.
      ...backendImagePattern(),
    ],
  },
};

export default nextConfig;
