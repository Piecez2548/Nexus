import { Capacitor } from "@capacitor/core";

import { base64ToBytes } from "@/features/encryption/crypto/encryption";
import { makeCanvas } from "@/features/finance/slipScanner/engine/image/canvas";
import { NativeGalleryMedia } from "@/features/finance/slipScanner/gallery/media/nativeGalleryMediaPlugin";
import { wipeBytes } from "@/features/finance/slipScanner/security/secureDeletion";

// Thumbnails for slips found by the native gallery scan. Those candidates
// carry no thumbnailUrl: the scan never keeps image bytes, and a blob: URL
// would not survive a restore anyway (see ScanCandidateEntry). So the preview
// reads the photo again by its MediaStore id, only when the row is shown,
// shrinks it to a small JPEG, and keeps a bounded number of object URLs.

const THUMBNAIL_EDGE = 96;
const MAX_CACHED = 120;
const MAX_PARALLEL = 2;

export interface SlipThumbnailDeps {
  readBytes: (assetId: string) => Promise<Uint8Array>;
  shrink: (bytes: Uint8Array) => Promise<Blob | null>;
  createUrl: (blob: Blob) => string;
  revokeUrl: (url: string) => void;
  maxCached?: number;
}

export interface SlipThumbnailCache {
  load(assetId: string): Promise<string | null>;
  clear(): void;
}

export function createSlipThumbnailCache(deps: SlipThumbnailDeps): SlipThumbnailCache {
  const maxCached = deps.maxCached ?? MAX_CACHED;
  const entries = new Map<string, Promise<string | null>>();
  const waiting: Array<() => void> = [];
  let running = 0;

  const acquire = (): Promise<void> => {
    if (running < MAX_PARALLEL) {
      running += 1;
      return Promise.resolve();
    }
    return new Promise((resolve) => waiting.push(resolve));
  };
  const release = (): void => {
    const next = waiting.shift();
    if (next) next();
    else running -= 1;
  };

  const revokeEntry = (entry: Promise<string | null>): void => {
    void entry.then((url) => {
      if (url) deps.revokeUrl(url);
    });
  };

  const build = async (assetId: string): Promise<string | null> => {
    await acquire();
    try {
      const bytes = await deps.readBytes(assetId);
      const blob = await deps.shrink(bytes);
      wipeBytes(bytes);
      return blob ? deps.createUrl(blob) : null;
    } catch {
      return null;
    } finally {
      release();
    }
  };

  return {
    load(assetId) {
      const cached = entries.get(assetId);
      if (cached) {
        // Most recently used goes last, so eviction drops the oldest.
        entries.delete(assetId);
        entries.set(assetId, cached);
        return cached;
      }
      const entry = build(assetId);
      entries.set(assetId, entry);
      while (entries.size > maxCached) {
        const [oldestId, oldest] = entries.entries().next().value as [string, Promise<string | null>];
        entries.delete(oldestId);
        revokeEntry(oldest);
      }
      return entry;
    },
    clear() {
      for (const entry of entries.values()) revokeEntry(entry);
      entries.clear();
    },
  };
}

// MediaStore ids are plain numbers; web-picked files use "name:size:mtime".
export function isGalleryAssetId(assetId: string): boolean {
  return /^\d+$/.test(assetId);
}

export function canLoadGalleryThumbnail(assetId: string): boolean {
  return Capacitor.isNativePlatform() && isGalleryAssetId(assetId);
}

async function shrinkToJpeg(bytes: Uint8Array): Promise<Blob | null> {
  if (typeof createImageBitmap !== "function") return null;
  const bitmap = await createImageBitmap(new Blob([bytes as unknown as BlobPart]));
  try {
    const scale = Math.min(1, (THUMBNAIL_EDGE * 2) / Math.max(1, Math.min(bitmap.width, bitmap.height)));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const target = makeCanvas(width, height);
    if (!target) return null;
    target.ctx.drawImage(bitmap, 0, 0, width, height);
    if ("convertToBlob" in target.canvas) return await target.canvas.convertToBlob({ type: "image/jpeg", quality: 0.8 });
    const canvas = target.canvas;
    return await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.8));
  } finally {
    bitmap.close();
  }
}

export const galleryThumbnails = createSlipThumbnailCache({
  readBytes: async (assetId) => base64ToBytes((await NativeGalleryMedia.readBytes({ assetId })).data),
  shrink: shrinkToJpeg,
  createUrl: (blob) => URL.createObjectURL(blob),
  revokeUrl: (url) => {
    try {
      URL.revokeObjectURL(url);
    } catch {
      // Restricted environments may not implement it.
    }
  },
});
