import { describe, expect, it, vi } from "vitest";

import type { SlipCandidate } from "@/features/finance/slipScanner/models/slipCandidate";
import type { GalleryAssetRef } from "@/features/finance/slipScanner/models/scanTypes";

import { createSlipExtractionProcessor, hasSlipFields, skipUnreadable, withPhotoDate } from "./slipExtractionProcessor";

const asset: GalleryAssetRef = { assetId: "a1" };

const fakeCandidate = (over: Partial<SlipCandidate> = {}): SlipCandidate => ({
  id: "a1",
  assetId: "a1",
  source: "ocr",
  isDuplicate: false,
  confidence: 50,
  ...over,
});

describe("createSlipExtractionProcessor", () => {
  it("extracts a candidate and hands it (with the asset) to the callback", async () => {
    const seen: Array<{ assetId: string; candidate: SlipCandidate }> = [];
    const candidate = fakeCandidate({ amount: 100, merchant: "Test Shop" });
    const processor = createSlipExtractionProcessor(
      (a, c) => void seen.push({ assetId: a.assetId, candidate: c }),
      async () => candidate,
    );

    await processor.process(asset, new Uint8Array([1]), "hash", 1, () => false);

    expect(seen).toEqual([{ assetId: "a1", candidate }]);
  });

  it("passes the asset's id and bytes through to the extractor", async () => {
    let received: { assetId: string; bytes: Uint8Array } | null = null;
    const bytes = new Uint8Array([9, 9, 9]);
    const processor = createSlipExtractionProcessor(
      () => {},
      async (input) => {
        received = { assetId: input.assetId, bytes: input.bytes };
        return fakeCandidate();
      },
    );

    await processor.process(asset, bytes, "hash", 1, () => false);

    expect(received).toEqual({ assetId: "a1", bytes });
  });

  it("awaits an async callback before resolving", async () => {
    const order: string[] = [];
    const processor = createSlipExtractionProcessor(async () => {
      await Promise.resolve();
      order.push("callback");
    }, async () => fakeCandidate());

    await processor.process(asset, new Uint8Array([1]), "hash", 1, () => false);
    order.push("after");

    expect(order).toEqual(["callback", "after"]);
  });

  it("does not persist or emit a filtered QR-only image", async () => {
    let callbackCalled = false;
    const processor = createSlipExtractionProcessor(
      () => {
        callbackCalled = true;
      },
      async () => null,
    );

    await processor.process(asset, new Uint8Array([1]), "hash", 1, () => false);

    expect(callbackCalled).toBe(false);
  });

  it("discards an extraction result if cancellation arrives while OCR is in flight", async () => {
    let cancelled = false;
    const onCandidate = vi.fn();
    const processor = createSlipExtractionProcessor(onCandidate, async () => {
      cancelled = true;
      return fakeCandidate();
    });

    await processor.process(asset, new Uint8Array([1]), "hash", 1, () => cancelled);

    expect(onCandidate).not.toHaveBeenCalled();
  });

  it("propagates an extraction failure so the scan queue can retry it", async () => {
    const processor = createSlipExtractionProcessor(
      () => {},
      async () => {
        throw new Error("extraction failed");
      },
    );

    await expect(processor.process(asset, new Uint8Array([1]), "hash", 1, () => false)).rejects.toThrow("extraction failed");
  });
});

describe("skipUnreadable", () => {
  const input = { assetId: "a1", bytes: new Uint8Array([1]) };

  it("drops an OCR reading with no amount, date or reference", async () => {
    const extractor = skipUnreadable(async () => fakeCandidate({ confidence: 0 }));
    await expect(extractor(input)).resolves.toBeNull();
  });

  it.each([{ amount: 47 }, { date: "2026-11-12" }, { reference: "016315123456" }])(
    "keeps an OCR reading that has %o",
    async (fields) => {
      const candidate = fakeCandidate(fields);
      await expect(skipUnreadable(async () => candidate)(input)).resolves.toBe(candidate);
    },
  );

  it("keeps a QR candidate even without fields", () => {
    expect(hasSlipFields(fakeCandidate({ source: "qr" }))).toBe(true);
  });

  it("passes a filtered (null) image through", async () => {
    await expect(skipUnreadable(async () => null)(input)).resolves.toBeNull();
  });
});

describe("withPhotoDate", () => {
  it("uses the photo's local save date when OCR found no date", () => {
    const saved = new Date(2026, 10, 11, 7, 28);
    expect(withPhotoDate(fakeCandidate({ time: "07:27" }), saved.toISOString()).date).toBe("2026-11-11");
  });

  it("keeps a date OCR did read", () => {
    expect(withPhotoDate(fakeCandidate({ date: "2026-11-12" }), new Date(2026, 11, 1).toISOString()).date).toBe("2026-11-12");
  });

  it("leaves the date empty without a usable save time", () => {
    expect(withPhotoDate(fakeCandidate(), undefined).date).toBeUndefined();
    expect(withPhotoDate(fakeCandidate(), "not a date").date).toBeUndefined();
  });

  it("dates the candidate it hands to the callback", async () => {
    const seen: SlipCandidate[] = [];
    const processor = createSlipExtractionProcessor((_a, c) => void seen.push(c), async () => fakeCandidate({ amount: 1300 }));
    await processor.process({ assetId: "a1", capturedAt: new Date(2026, 10, 11, 7, 28).toISOString() }, new Uint8Array([1]), "hash", 1, () => false);
    expect(seen[0]?.date).toBe("2026-11-11");
  });
});
