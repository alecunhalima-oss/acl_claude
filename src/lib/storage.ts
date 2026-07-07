import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

// Deliberately outside `public/`: Next.js production builds don't reliably
// serve files written to `public/` after build time, so uploads are stored
// in their own runtime directory and served through /api/uploads instead.
export const UPLOADS_ROOT = path.join(process.cwd(), "storage", "uploads");

function extensionFor(file: File): string {
  const fromName = path.extname(file.name);
  if (fromName) return fromName;
  if (file.type === "image/png") return ".png";
  if (file.type === "image/webp") return ".webp";
  return ".jpg";
}

export async function savePhoto(inspectionId: string, file: File): Promise<string> {
  const dir = path.join(UPLOADS_ROOT, inspectionId);
  await mkdir(dir, { recursive: true });

  const filename = `${randomUUID()}${extensionFor(file)}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), buffer);

  return `/api/uploads/${inspectionId}/${filename}`;
}
