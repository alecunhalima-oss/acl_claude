import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

// Local disk fallback for development. On Vercel (or whenever
// BLOB_READ_WRITE_TOKEN is set), files go to Vercel Blob instead, since
// serverless deployments don't have a persistent/shared filesystem.
export const UPLOADS_ROOT = path.join(process.cwd(), "storage", "uploads");

function extensionFor(file: File): string {
  const fromName = path.extname(file.name);
  if (fromName) return fromName;
  if (file.type === "image/png") return ".png";
  if (file.type === "image/webp") return ".webp";
  return ".jpg";
}

async function saveToLocalDisk(
  folder: string,
  filename: string,
  buffer: Buffer
): Promise<string> {
  const dir = path.join(UPLOADS_ROOT, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), buffer);
  return `/api/uploads/${folder}/${filename}`;
}

async function saveFile(folder: string, file: File): Promise<string> {
  const filename = `${randomUUID()}${extensionFor(file)}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const blob = await put(`${folder}/${filename}`, buffer, {
      access: "public",
      contentType: file.type || undefined,
    });
    return blob.url;
  }

  // On Vercel the filesystem is read-only, so disk storage can't work without
  // the Blob token. Fail with a clear message instead of an opaque EROFS crash.
  if (process.env.VERCEL) {
    throw new Error(
      "Armazenamento de imagens não configurado: variável BLOB_READ_WRITE_TOKEN ausente no projeto."
    );
  }

  return saveToLocalDisk(folder, filename, buffer);
}

export function savePhoto(inspectionId: string, file: File): Promise<string> {
  return saveFile(`vistorias/${inspectionId}`, file);
}

export function saveUserPhoto(userId: string, file: File): Promise<string> {
  return saveFile(`usuarios/${userId}`, file);
}

export async function deletePhotoFile(filePath: string): Promise<void> {
  if (!filePath) return;

  if (filePath.startsWith("http")) {
    const { del } = await import("@vercel/blob");
    await del(filePath).catch(() => {});
    return;
  }

  const relative = filePath.replace(/^\/api\/uploads\//, "");
  await unlink(path.join(UPLOADS_ROOT, relative)).catch(() => {});
}
