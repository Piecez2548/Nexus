import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { useCategoryStore } from "@/features/finance/store/categoryStore";
import { getIcon } from "@/features/finance/constants/icons";
import IconBadge from "@/components/ui/IconBadge";
import { useTranslation } from "@/i18n/useTranslation";
import type { Transaction } from "@/features/finance/types";

interface Props {
  transactions: Transaction[];
}

const SIGN: Partial<Record<Transaction["type"], string>> = { income: "+", expense: "−" };

export default function RecentTransactionsList({ transactions }: Props) {
  const { categories } = useCategoryStore();
  // Dexie returns rows in ascending-id order; sort by id descending so this
  // shows the most recently added transactions, not the first ever created.
  const recent = [...transactions].sort((a, b) => (b.id ?? 0) - (a.id ?? 0)).slice(0, 5);
  const { t, language } = useTranslation();
  const locale = language === "th" ? "th-TH" : "en-US";

  function categoryMeta(categoryName?: string) {
    const category = categories.find((c) => c.name === categoryName);
    return {
      Icon: getIcon(category?.icon ?? ""),
      color: category?.color ?? "#71717a",
    };
  }

  function shortDate(date: string) {
    const [year, month, day] = date.slice(0, 10).split("-").map(Number);
    if (!year || !month || !day) return date;
    return new Date(year, month - 1, day).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  }

  return (
    <div className="min-w-0 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">

      <div className="mb-4 flex items-center justify-between gap-3">

        <h2 className="text-lg font-semibold">
          {t("dashboard.recentTransactions")}
        </h2>

        <Link to="/transactions" className="dashboard-panel-link">
          {t("common.viewAll")}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>

      </div>

      {recent.length === 0 ? (
        <div className="py-10 text-center text-zinc-600 dark:text-zinc-500">
          {t("dashboard.noTransactionsYet")}
        </div>
      ) : (
        <div className="-mx-2 overflow-x-auto">
          <table className="dashboard-table w-full text-left text-sm">
            <thead>
              <tr className="text-xs">
                <th scope="col" className="px-2 pb-3">{t("dashboard.columnItem")}</th>
                <th scope="col" className="hidden px-2 pb-3 md:table-cell">{t("dashboard.columnCategory")}</th>
                <th scope="col" className="hidden px-2 pb-3 sm:table-cell">{t("dashboard.columnDate")}</th>
                <th scope="col" className="px-2 pb-3 text-right">{t("dashboard.columnAmount")}</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((item) => {
                const { Icon, color } = categoryMeta(item.category);

                return (
                  <tr key={item.id}>
                    <td className="px-2 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <IconBadge icon={<Icon size={18} />} color={color} size={36} />
                        <div className="min-w-0">
                          <div className="truncate font-medium">{item.title}</div>
                          <div className="truncate text-xs text-zinc-600 dark:text-zinc-500">
                            {item.account}
                            <span className="md:hidden">{item.category ? ` · ${item.category}` : ""}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="hidden px-2 py-3 text-zinc-600 md:table-cell dark:text-zinc-400">{item.category}</td>
                    <td className="hidden whitespace-nowrap px-2 py-3 text-zinc-600 sm:table-cell dark:text-zinc-400">{shortDate(item.date)}</td>
                    <td
                      className={`whitespace-nowrap px-2 py-3 text-right font-semibold ${
                        item.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {SIGN[item.type] ?? ""}฿{item.amount.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
