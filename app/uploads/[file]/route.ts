import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/lib/uploads";

export const runtime = "nodejs";

const TYPES: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

/**
 * Next only serves the public/ files that existed when the server started, so
 * a photo just uploaded through /admin would 404 until the next restart.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  // Only the names the upload route generates: a UUID and a known extension.
  const ext = file.match(/^[0-9a-f-]{36}\.(jpg|png|webp)$/)?.[1];
  const bytes = ext && (await fs.readFile(path.join(UPLOAD_DIR, file)).catch(() => null));
  if (!bytes) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": TYPES[ext],
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
