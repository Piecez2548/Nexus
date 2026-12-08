import type { SlipCandidate } from "@/features/finance/slipScanner/models/slipCandidate";
import { firstNameKey, sameFirstNameKey } from "@/features/finance/utils/ownTransfer";

// A transfer slip names both sides, but not which one is the person using the
// app. That person is on every one of their slips -- as payer when they sent
// money, as payee when they received it -- so the first name seen on the most
// slips is theirs. A slip that names them as payee is money coming in.

export type NameCounts = Record<string, number>;

// The first names on one slip, each counted once (an own-account transfer
// names the same person on both sides).
function slipNameKeys(candidate: SlipCandidate): string[] {
  const keys: string[] = [];
  for (const name of [candidate.payer, candidate.merchant]) {
    const key = firstNameKey(name);
    if (key && !keys.some((known) => sameFirstNameKey(known, key))) keys.push(key);
  }
  return keys;
}

// Adds one count per slip that names a person, folding a misread spelling into
// the name it is close to. Only slips with a payer are counted: QR slips name
// a merchant alone and say nothing about who paid.
export function countSlipNames(candidates: readonly SlipCandidate[], counts: NameCounts = {}): NameCounts {
  const next: NameCounts = { ...counts };
  for (const candidate of candidates) {
    if (!candidate.payer) continue;
    for (const key of slipNameKeys(candidate)) {
      const known = Object.keys(next).find((name) => sameFirstNameKey(name, key)) ?? key;
      next[known] = (next[known] ?? 0) + 1;
    }
  }
  return next;
}

// The owner's first name: seen on at least two slips and on more slips than
// any other name. A tie means it can't be told yet.
export function ownerNameKey(counts: NameCounts): string | undefined {
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const [top, second] = ranked;
  if (!top || top[1] < 2) return undefined;
  if (second && second[1] === top[1]) return undefined;
  return top[0];
}

function isOwner(name: string | undefined, owner: string): boolean {
  const key = firstNameKey(name);
  return key !== undefined && sameFirstNameKey(key, owner);
}

// Marks a slip that pays the owner as income, titled with whoever sent it.
// Slips that already carry a type (an own-account transfer, a notification's
// explicit direction) are left as they are.
export function applySlipDirection(candidates: readonly SlipCandidate[], owner: string | undefined): SlipCandidate[] {
  if (!owner) return [...candidates];
  return candidates.map((candidate) => {
    if (candidate.type || !candidate.payer) return candidate;
    if (!isOwner(candidate.merchant, owner) || isOwner(candidate.payer, owner)) return candidate;
    return { ...candidate, type: "income", merchant: candidate.payer };
  });
}
