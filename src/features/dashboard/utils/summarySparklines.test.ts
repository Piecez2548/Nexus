import { describe, expect, it } from "vitest";
import { buildSummarySparklines } from "./summarySparklines";
import type { Transaction } from "@/features/finance/types";

function tx(date: string, type: "income" | "expense", amount: number): Transaction {
  return { title: "t", amount, type, category: "c", account: "a", date, status: "completed" } as Transaction;
}

describe("buildSummarySparklines", () => {
  const transactions = [
    tx("2026-10-05", "income", 1000),
    tx("2026-10-20", "expense", 400),
    tx("2026-11-02", "income", 2000),
    tx("2026-12-01", "expense", 300),
  ];

  it("returns one value per month, oldest first, ending with the current month", () => {
    const lines = buildSummarySparklines(transactions, "month", new Date(2026, 11, 7), 3);
    expect(lines.income).toEqual([1000, 2000, 0]);
    expect(lines.expense).toEqual([400, 0, 300]);
    expect(lines.saving).toEqual([600, 2000, -300]);
  });

  it("tracks the running balance as of each period's end", () => {
    const lines = buildSummarySparklines(transactions, "month", new Date(2026, 11, 7), 3);
    expect(lines.balance).toEqual([600, 2600, 2300]);
  });

  it("steps back by day and by year", () => {
    const days = buildSummarySparklines(transactions, "day", new Date(2026, 11, 1), 2);
    expect(days.expense).toEqual([0, 300]);

    const years = buildSummarySparklines(transactions, "year", new Date(2026, 11, 7), 2);
    expect(years.income).toEqual([0, 3000]);
  });

  it("defaults to seven points", () => {
    expect(buildSummarySparklines([], "month", new Date(2026, 11, 7)).income).toHaveLength(7);
  });
});
