import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { NameCounts } from "@/features/finance/slipScanner/import/slipDirection";

// How many slips each first name has appeared on, kept on this device so a
// later scan of a single incoming slip still knows whose slips these are (see
// slipDirection.ts). Only the most frequent names are kept.
const MAX_NAMES = 40;

interface SlipOwnerState {
  nameCounts: NameCounts;
  setCounts: (counts: NameCounts) => void;
  reset: () => void;
}

function keepMostFrequent(counts: NameCounts): NameCounts {
  return Object.fromEntries(
    Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, MAX_NAMES),
  );
}

export const useSlipOwnerStore = create<SlipOwnerState>()(
  persist(
    (set) => ({
      nameCounts: {},
      setCounts: (counts) => set({ nameCounts: keepMostFrequent(counts) }),
      reset: () => set({ nameCounts: {} }),
    }),
    { name: "nexus-slip-owner" },
  ),
);
