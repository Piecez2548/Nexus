import { extractSlipCandidate, type ExtractSlipInput } from "@/features/finance/slipScanner/import/extractSlipCandidate";
import type { GalleryAssetRef } from "@/features/finance/slipScanner/models/scanTypes";
import type { SlipCandidate } from "@/features/finance/slipScanner/models/slipCandidate";
import type { ScanProcessor } from "@/features/finance/slipScanner/services/scanProcessor";
import { recordScannerDiagnostic } from "@/features/finance/slipScanner/services/scannerDiagnostics";
import { toLocalDateString } from "@/utils/localDate";

export type SlipExtractor = (input: ExtractSlipInput) => Promise<SlipCandidate | null>;

// An OCR reading with no amount, date or reference is an ordinary photo, not
// a slip. A gallery scan must not list it for review: a whole album of such
// photos filled the queue with empty rows. QR candidates always stay, since
// the QR itself marks the image as a slip.
export function hasSlipFields(candidate: SlipCandidate): boolean {
  return (
    candidate.source !== "ocr" ||
    candidate.amount !== undefined ||
    candidate.date !== undefined ||
    candidate.reference !== undefined
  );
}

// When OCR could not read the slip's date, use the day the photo was saved.
// Bank apps save the slip image right after the transfer, so this is far
// closer than the import day that candidateToTransaction would otherwise use.
// The person still reviews the date before importing.
export function withPhotoDate(candidate: SlipCandidate, capturedAt: string | undefined): SlipCandidate {
  if (candidate.date !== undefined || !capturedAt) return candidate;
  const saved = new Date(capturedAt);
  if (Number.isNaN(saved.getTime())) return candidate;
  return { ...candidate, date: toLocalDateString(saved) };
}

export function skipUnreadable(extractor: SlipExtractor): SlipExtractor {
  return async (input) => {
    const candidate = await extractor(input);
    return candidate && hasSlipFields(candidate) ? candidate : null;
  };
}

// The real per-image work for the GS-006 scan orchestration (the concurrent,
// byte-budgeted, cacheable, pause/resume/cancel-able queue) — closes the gap
// the architecture review found: `createScanSession` has always defaulted to
// `recordingProcessor` (a no-op), so the orchestration has never driven real
// extraction. This mirrors `createQrScanProcessor`'s callback shape (GS-009)
// now that the full extraction pipeline (GS-009..012: QR detect -> EMVCo parse
// -> bank identify -> OCR fallback) exists to fill it. What `onCandidate` does
// with the result — store it, queue it for review, import it — is deliberately
// the caller's decision, not this processor's; it stays a pure adapter between
// the scan queue and extraction. `runId` is passed through so a caller can
// persist the candidate against the scan run it came from (BUG-05 fix).
export function createSlipExtractionProcessor(
  onCandidate: (asset: GalleryAssetRef, candidate: SlipCandidate, runId: number, isCancelled: () => boolean) => void | Promise<void>,
  extractor: SlipExtractor = extractSlipCandidate,
): ScanProcessor {
  return {
    async process(asset: GalleryAssetRef, bytes: Uint8Array, _contentHash: string, runId: number, isCancelled: () => boolean): Promise<void> {
      const candidate = await extractor({ assetId: asset.assetId, bytes, isCancelled });
      // OCR's in-flight recognize() cannot be interrupted; discard its result
      // after cancellation before any candidate repository write can occur.
      if (isCancelled()) {
        recordScannerDiagnostic("SCAN_CANCELLED");
        return;
      }
      // A QR-only extractor returns null for ordinary gallery photos. They
      // still count as scanned by the queue, but never enter the candidate
      // repository or the review preview.
      if (candidate === null) return;
      await onCandidate(asset, withPhotoDate(candidate, asset.capturedAt), runId, isCancelled);
      recordScannerDiagnostic("CANDIDATE_CREATED");
    },
  };
}
