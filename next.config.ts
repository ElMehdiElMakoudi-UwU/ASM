import type { NextConfig } from "next";
import { site } from "./lib/site";

const canonical = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? site.url);

/** Hosts that only exist to send visitors to the real one. */
const oldHosts = ["www.ateliersouhailmharrech.com", "asm.emsquare.ma"];

const nextConfig: NextConfig = {
  // `next dev` keeps .next; `next build` writes to .next-build (see the npm
  // scripts). Without this, building while the dev server runs deletes the
  // chunks it is serving and the browser throws ChunkLoadError.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  // Emits a self-contained server at .next/standalone for the Docker runtime.
  output: "standalone",
  // better-sqlite3 ships a native binary; keep it out of the server bundle so
  // Next's file tracing copies it as-is instead of trying to webpack it.
  serverExternalPackages: ["better-sqlite3"],
  // Same path, same query string, on the real domain. The hosts must also be
  // attached to the application in Coolify, or the proxy answers 503 itself.
  async redirects() {
    return oldHosts
      .filter((host) => host !== canonical.host)
      .map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host.replaceAll(".", "\\.") }],
        destination: `${canonical.origin}/:path*`,
        permanent: true,
      }));
  },
  images: {
    // Resizing is slow on a small server, so keep each result 31 days (the
    // default is 60 seconds). A replaced picture therefore needs a new name;
    // /admin uploads always get one.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // When real photography is added under /public/projects, these formats
    // keep the full-bleed images light without visible degradation.
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
