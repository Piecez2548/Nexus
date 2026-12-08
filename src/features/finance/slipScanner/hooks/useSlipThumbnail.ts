import { useEffect, useState } from "react";

import type { SlipCandidate } from "@/features/finance/slipScanner/models/slipCandidate";
import {
  canLoadGalleryThumbnail,
  galleryThumbnails,
  type SlipThumbnailCache,
} from "@/features/finance/slipScanner/services/slipThumbnails";

// The candidate's own thumbnail (web-picked files), else one read back from
// the phone's gallery for a native-scan candidate. Null while loading or when
// the photo can't be read (moved or deleted since the scan).
export function useSlipThumbnail(
  candidate: Pick<SlipCandidate, "assetId" | "thumbnailUrl">,
  cache: SlipThumbnailCache = galleryThumbnails,
  canLoad: (assetId: string) => boolean = canLoadGalleryThumbnail,
): string | null {
  const { assetId, thumbnailUrl } = candidate;
  const shouldLoad = !thumbnailUrl && canLoad(assetId);
  const [loaded, setLoaded] = useState<{ assetId: string; url: string | null } | null>(null);

  useEffect(() => {
    if (!shouldLoad) return;
    let active = true;
    void cache.load(assetId).then((url) => {
      if (active) setLoaded({ assetId, url });
    });
    return () => {
      active = false;
    };
  }, [assetId, cache, shouldLoad]);

  if (thumbnailUrl) return thumbnailUrl;
  return shouldLoad && loaded?.assetId === assetId ? loaded.url : null;
}
