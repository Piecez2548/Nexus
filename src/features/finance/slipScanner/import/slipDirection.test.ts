import { describe, expect, it } from "vitest";

import type { SlipCandidate } from "@/features/finance/slipScanner/models/slipCandidate";

import { applySlipDirection, countSlipNames, ownerNameKey } from "./slipDirection";

const slip = (id: string, over: Partial<SlipCandidate>): SlipCandidate => ({
  id,
  assetId: id,
  source: "ocr",
  isDuplicate: false,
  confidence: 60,
  amount: 100,
  ...over,
});

const sent1 = slip("a", { payer: "นาย ทดสอบ ใ", merchant: "นาง สมมุติ ชื่อปลอม" });
const sent2 = slip("b", { payer: "นาย ทดสอบ ใ", merchant: "ร้านตัวอย่าง จำกัด" });
const received = slip("c", { payer: "นางสาว ตัวอย่าง สมมติ", merchant: "นาย ทดสอบ ใจดี", amount: 500 });

describe("slipDirection", () => {
  it("finds the owner as the name on the most slips", () => {
    const counts = countSlipNames([sent1, sent2, received]);
    expect(ownerNameKey(counts)).toBe("ทดสอบ");
  });

  it("folds a misread spelling into the same name", () => {
    const counts = countSlipNames([slip("a", { payer: "Mr. Jonathan Doe", merchant: "Shop" }), slip("b", { payer: "Jonathon Doe", merchant: "Cafe" })]);
    expect(ownerNameKey(counts)).toBe("jonathan");
  });

  it("can't tell the owner from one slip or a tie", () => {
    expect(ownerNameKey(countSlipNames([sent1]))).toBeUndefined();
    expect(ownerNameKey({ alpha: 2, bravo: 2 })).toBeUndefined();
  });

  it("ignores QR slips, which name no payer", () => {
    expect(countSlipNames([slip("q", { source: "qr", merchant: "Coffee Shop" })])).toEqual({});
  });

  it("adds to counts kept from earlier scans", () => {
    expect(countSlipNames([received], { ทดสอบ: 3 })).toMatchObject({ ทดสอบ: 4, ตัวอย่าง: 1 });
  });

  it("marks a slip that pays the owner as income from the payer", () => {
    const [out, other, incoming] = applySlipDirection([sent1, sent2, received], "ทดสอบ");
    expect(out).toBe(sent1);
    expect(other).toBe(sent2);
    expect(incoming).toMatchObject({ type: "income", merchant: "นางสาว ตัวอย่าง สมมติ", amount: 500 });
  });

  it("leaves slips alone without an owner or with a type already set", () => {
    expect(applySlipDirection([received], undefined)[0]).toBe(received);
    const transfer = { ...received, type: "transfer" as const };
    expect(applySlipDirection([transfer], "ทดสอบ")[0]).toBe(transfer);
  });
});
