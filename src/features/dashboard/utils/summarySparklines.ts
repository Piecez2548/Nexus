import { getDashboardPeriodRange, type DashboardPeriodGranularity } from "@/features/dashboard/utils/dashboardPeriodRange";
import { sumByType } from "@/features/finance/utils/cashFlowMath";
import type { Transaction } from "@/features/finance/types";

export interface SummarySparklines {
  income: number[];
  expense: number[];
  saving: number[];
  balance: number[];
}

// A date inside the period `stepsBack` periods before the one holding `now`.
function periodAnchor(granularity: DashboardPeriodGranularity, now: Date, stepsBack: number): Date {
  if (granularity === "day") return new Date(now.getFullYear(), now.getMonth(), now.getDate() - stepsBack);
  if (granularity === "year") return new Date(now.getFullYear() - stepsBack, 0, 1);
  return new Date(now.getFullYear(), now.getMonth() - stepsBack, 1);
}

// The last `count` periods (oldest first, ending with the current one) of
// each Dashboard summary figure, for the small trend lines on the cards.
// Balance is the running total as of each period's end, the same all-time
// figure the Balance card shows for the current period.
export function buildSummarySparklines(
  transactions: Transaction[],
  granularity: DashboardPeriodGranularity,
  now = new Date(),
  count = 7,
): SummarySparklines {
  const result: SummarySparklines = { income: [], expense: [], saving: [], balance: [] };

  for (let stepsBack = count - 1; stepsBack >= 0; stepsBack -= 1) {
    const range = getDashboardPeriodRange(granularity, periodAnchor(granularity, now, stepsBack));
    const income = sumByType(transactions, "income", range);
    const expense = sumByType(transactions, "expense", range);
    const upToEnd = { start: new Date(0), end: range.end };

    result.income.push(income);
    result.expense.push(expense);
    result.saving.push(income - expense);
    result.balance.push(sumByType(transactions, "income", upToEnd) - sumByType(transactions, "expense", upToEnd));
  }

  return result;
}
