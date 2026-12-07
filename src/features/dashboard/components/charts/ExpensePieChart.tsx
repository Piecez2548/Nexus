import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import { useExpenseByCategory } from "@/features/dashboard/hooks/useExpenseByCategory";
import type { DashboardPeriodGranularity } from "@/features/dashboard/utils/dashboardPeriodRange";
import { useTranslation } from "@/i18n/useTranslation";
import { ChartPie } from "lucide-react";
import "../../dashboard.css";

const COLORS = [
    "#8b5cf6",
    "#22c55e",
    "#f59e0b",
    "#ef4444",
    "#06b6d4",
    "#ec4899",
    "#3b82f6",
    "#84cc16",
];

interface Props {
    granularity?: DashboardPeriodGranularity;
}

export default function ExpensePieChart({ granularity }: Props) {
    const data = useExpenseByCategory(new Date(), granularity);
    const { t } = useTranslation();

    if (data.length === 0) {
        return (
            <div className="dashboard-chart-empty">
                <ChartPie size={32} strokeWidth={1.5} aria-hidden="true" />
                {t("dashboard.noExpenseData")}
            </div>
        );
    }

    const sorted = [...data].sort((a, b) => b.value - a.value);
    const total = sorted.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center lg:flex-col lg:items-stretch 2xl:flex-row 2xl:items-center">
            <div className="relative mx-auto w-full max-w-[200px] shrink-0">
                <ResponsiveContainer width="100%" height={180}>
                    <PieChart>

                        <Pie
                            data={sorted}
                            dataKey="value"
                            innerRadius={58}
                            outerRadius={84}
                            paddingAngle={2}
                            stroke="none"
                        >

                            {sorted.map((_, index) => (

                                <Cell
                                    key={index}
                                    fill={COLORS[index % COLORS.length]}
                                />

                            ))}

                        </Pie>

                        <Tooltip />

                    </PieChart>
                </ResponsiveContainer>

                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">{t("common.total")}</span>
                    <span className="text-base font-bold tabular-nums">฿{total.toLocaleString()}</span>
                </div>
            </div>

            <ul className="min-w-0 flex-1 space-y-2.5 overflow-y-auto text-sm sm:max-h-48">
                {sorted.map((item, index) => {
                    const percentage = total > 0 ? (item.value / total) * 100 : 0;

                    return (
                        <li key={item.name} className="flex items-center gap-2">
                            <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="min-w-0 flex-1 truncate">{item.name}</span>
                            <span className="w-12 shrink-0 text-right text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                                {percentage.toFixed(1)}%
                            </span>
                            <span className="shrink-0 text-right font-medium tabular-nums">
                                ฿{item.value.toLocaleString()}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
