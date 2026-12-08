import { describe, expect, it, vi } from "vitest";

import { createSlipThumbnailCache, isGalleryAssetId } from "./slipThumbnails";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}

function makeDeps(overrides: Partial<Parameters<typeof createSlipThumbnailCache>[0]> = {}) {
  let n = 0;
  return {
    readBytes: vi.fn(async () => new Uint8Array([1, 2, 3])),
    shrink: vi.fn(async () => new Blob(["x"])),
    createUrl: vi.fn(() => `blob:thumb-${++n}`),
    revokeUrl: vi.fn(),
    ...overrides,
  };
}

describe("createSlipThumbnailCache", () => {
  it("reads each photo once and reuses the URL", async () => {
    const deps = makeDeps();
    const cache = createSlipThumbnailCache(deps);
    expect(await cache.load("101")).toBe("blob:thumb-1");
    expect(await cache.load("101")).toBe("blob:thumb-1");
    expect(deps.readBytes).toHaveBeenCalledTimes(1);
  });

  it("wipes the full-size bytes after shrinking", async () => {
    const bytes = new Uint8Array([9, 9, 9]);
    const cache = createSlipThumbnailCache(makeDeps({ readBytes: vi.fn(async () => bytes) }));
    await cache.load("101");
    expect(Array.from(bytes)).toEqual([0, 0, 0]);
  });

  it("returns null when the photo can't be read or shrunk", async () => {
    const failing = createSlipThumbnailCache(makeDeps({ readBytes: vi.fn(async () => Promise.reject(new Error("gone"))) }));
    expect(await failing.load("101")).toBeNull();
    const unshrinkable = createSlipThumbnailCache(makeDeps({ shrink: vi.fn(async () => null) }));
    expect(await unshrinkable.load("101")).toBeNull();
  });

  it("evicts the least recently used URL and revokes it", async () => {
    const deps = makeDeps({ maxCached: 2 });
    const cache = createSlipThumbnailCache(deps);
    await cache.load("1");
    await cache.load("2");
    await cache.load("1"); // "2" is now the oldest
    await cache.load("3");
    await Promise.resolve();
    expect(deps.revokeUrl).toHaveBeenCalledWith("blob:thumb-2");
    expect(deps.revokeUrl).toHaveBeenCalledTimes(1);
  });

  it("revokes every URL on clear", async () => {
    const deps = makeDeps();
    const cache = createSlipThumbnailCache(deps);
    await cache.load("1");
    await cache.load("2");
    cache.clear();
    await Promise.resolve();
    expect(deps.revokeUrl).toHaveBeenCalledWith("blob:thumb-1");
    expect(deps.revokeUrl).toHaveBeenCalledWith("blob:thumb-2");
  });

  it("reads at most two photos at a time", async () => {
    const pending = [deferred<Uint8Array>(), deferred<Uint8Array>(), deferred<Uint8Array>()];
    let call = 0;
    const deps = makeDeps({ readBytes: vi.fn(() => pending[call++].promise) });
    const cache = createSlipThumbnailCache(deps);
    const loads = ["1", "2", "3"].map((id) => cache.load(id));
    await Promise.resolve();
    expect(deps.readBytes).toHaveBeenCalledTimes(2);
    pending[0].resolve(new Uint8Array(1));
    await loads[0];
    await vi.waitFor(() => expect(deps.readBytes).toHaveBeenCalledTimes(3));
    pending[1].resolve(new Uint8Array(1));
    pending[2].resolve(new Uint8Array(1));
    expect(await Promise.all(loads)).toEqual(["blob:thumb-1", "blob:thumb-2", "blob:thumb-3"]);
  });
});

describe("isGalleryAssetId", () => {
  it("accepts MediaStore ids and rejects web-picked file ids", () => {
    expect(isGalleryAssetId("123456")).toBe(true);
    expect(isGalleryAssetId("slip.jpg:2048:1700000000000")).toBe(false);
  });
});
