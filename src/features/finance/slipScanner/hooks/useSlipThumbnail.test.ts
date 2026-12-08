import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { SlipThumbnailCache } from "@/features/finance/slipScanner/services/slipThumbnails";

import { useSlipThumbnail } from "./useSlipThumbnail";

function fakeCache(url: string | null = "blob:thumb"): SlipThumbnailCache {
  return { load: vi.fn(async () => url), clear: vi.fn() };
}

describe("useSlipThumbnail", () => {
  it("uses the candidate's own thumbnail without reading the gallery", () => {
    const cache = fakeCache();
    const { result } = renderHook(() => useSlipThumbnail({ assetId: "42", thumbnailUrl: "blob:own" }, cache, () => true));
    expect(result.current).toBe("blob:own");
    expect(cache.load).not.toHaveBeenCalled();
  });

  it("loads a gallery thumbnail for a native-scan candidate", async () => {
    const cache = fakeCache();
    const { result } = renderHook(() => useSlipThumbnail({ assetId: "42" }, cache, () => true));
    expect(result.current).toBeNull();
    await waitFor(() => expect(result.current).toBe("blob:thumb"));
    expect(cache.load).toHaveBeenCalledWith("42");
  });

  it("stays empty when the gallery can't be read", async () => {
    const cache = fakeCache(null);
    const { result } = renderHook(() => useSlipThumbnail({ assetId: "42" }, cache, () => true));
    await waitFor(() => expect(cache.load).toHaveBeenCalled());
    expect(result.current).toBeNull();
  });

  it("does nothing off-device", () => {
    const cache = fakeCache();
    const { result } = renderHook(() => useSlipThumbnail({ assetId: "a.jpg:1:2" }, cache, () => false));
    expect(result.current).toBeNull();
    expect(cache.load).not.toHaveBeenCalled();
  });
});
