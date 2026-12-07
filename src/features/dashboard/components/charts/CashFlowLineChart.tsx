import {
    ResponsiveContainer,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    BarChart,
    Bar
} from "recharts";
import { format, parse } from "date-fns";
import { ChartNoAxesCombined } from "lucide-react";
import "../../dashboard.css";

import { useChartData } from "@/features/dashboard/hooks/useChartData";
import type { DashboardPeriodGranularity } from "@/features/dashboard/utils/dashboardPeriodRange";
import { useTranslation } from "@/i18n/useTranslation";

interface CashFlowTooltipProps {
    active?: boolean;
    label?: string;
    payload?: { dataKey?: string; value?: number; payload?: { balance?: number } }[];
    incomeLabel: string;
    expenseLabel: string;
    balanceLabel: string;
}

function CashFlowTooltip({ active, label, payload, incomeLabel, expenseLabel, balanceLabel }: CashFlowTooltipProps) {
    if (!active || !payload || payload.length === 0) return null;

    const income = payload.find((p) => p.dataKey === "income")?.value ?? 0;
    const expense = payload.find((p) => p.dataKey === "expense")?.value ?? 0;
    const balance = payload[0]?.payload?.balance ?? 0;

    return (
        <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm shadow-lg">
            <p className="mb-1 font-medium text-zinc-900 dark:text-zinc-100">{label}</p>
            <p className="text-green-500">{incomeLabel} : ฿{income.toLocaleString()}</p>
            <p className="text-red-500">{expenseLabel} : ฿{expense.toLocaleString()}</p>
            <p className="text-zinc-700 dark:text-zinc-300">{balanceLabel} : ฿{balance.toLocaleString()}</p>
        </div>
    );
}

interface Props {
    granularity?: DashboardPeriodGranularity;
}

// Short axis labels: 12500 -> "12.5k", 1200000 -> "1.2M".
function compactBaht(value: number): string {
    const abs = Math.abs(value);
    if (abs >= 1_000_000) return `${Number((value / 1_000_000).toFixed(1))}M`;
    if (abs >= 1_000) return `${Number((value / 1_000).toFixed(1))}k`;
    return String(value);
}

export default function CashFlowLineChart({ granularity }: Props) {
    const daily = useChartData(new Date(), granularity);
    const { t } = useTranslation();

    const hasData = daily.some((item) => item.income > 0 || item.expense > 0);

    if (!hasData) {
        return (
            <div className="dashboard-chart-empty">
                <ChartNoAxesCombined size={32} strokeWidth={1.5} aria-hidden="true" />
                {t("dashboard.noIncomeExpenseData")}
            </div>
        );
    }

    const data = daily.map((item) => ({
        ...item,
        date: format(parse(item.date, "yyyy-MM-dd", new Date()), "d MMM"),
    }));

    return (
        <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} barGap={2} barCategoryGap="22%">

                <CartesianGrid vertical={false} stroke="var(--nexus-line)" strokeDasharray="3 4"/>

                <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "var(--nexus-muted)", fontSize: 12 }}
                    minTickGap={12}
                />

                <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={48}
                    tick={{ fill: "var(--nexus-muted)", fontSize: 12 }}
                    tickFormatter={compactBaht}
                />

                <Tooltip
                    cursor={{ fill: "var(--nexus-line)", opacity: 0.35 }}
                    content={
                        <CashFlowTooltip
                            incomeLabel={t("dashboard.income")}
                            expenseLabel={t("dashboard.expense")}
                            balanceLabel={t("dashboard.balance")}
                        />
                    }
                />

                <Bar
                    dataKey="income"
                    name={t("dashboard.income")}
                    fill="#22c55e"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={14}
                />

                <Bar
                    dataKey="expense"
                    name={t("dashboard.expense")}
                    fill="#ef4444"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={14}
                />

            </BarChart>
        </ResponsiveContainer>
    );
}
