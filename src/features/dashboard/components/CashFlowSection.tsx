import ChartCard from "@/components/ui/ChartCard";
import ChartLegend from "@/components/ui/ChartLegend";
import InfoTooltip from "@/components/ui/InfoTooltip";
import { lazy, Suspense } from "react";
import { useTranslation } from "@/i18n/useTranslation";
import type { DashboardPeriodGranularity } from "@/features/dashboard/utils/dashboardPeriodRange";

// The charting library is the largest piece of the Dashboard's first load.
// Load it after the page's numbers are on screen; the placeholders keep the
// cards at their final height so nothing jumps.
const ExpensePieChart = lazy(() => import("@/features/dashboard/components/charts/ExpensePieChart"));
const CashFlowLineChart = lazy(() => import("@/features/dashboard/components/charts/CashFlowLineChart"));

function ChartPlaceholder({ height }: { height: number }) {
  return <div aria-hidden="true" style={{ height }} />;
}

interface Props {
  granularity?: DashboardPeriodGranularity;
}

export default function CashFlowSection({ granularity }: Props) {
  const { t } = useTranslation();

  const cashFlowLegend = [
    { label: t("dashboard.income"), color: "#22c55e" },
    { label: t("dashboard.expense"), color: "#ef4444" },
  ];

  return (
    <div className="dashboard-cashflow grid gap-6 xl:grid-cols-3">

      <div className="xl:col-span-2">

        <ChartCard
          title={t("dashboard.incomeVsExpense")}
          headerExtra={
            <div className="flex items-center gap-3">
              <ChartLegend items={cashFlowLegend} />
              <InfoTooltip text={t("dashboard.info.incomeVsExpense")} />
            </div>
          }
        >
          <Suspense fallback={<ChartPlaceholder height={320} />}>
            <CashFlowLineChart granularity={granularity} />
          </Suspense>
        </ChartCard>

      </div>

      <ChartCard
        title={t("dashboard.expenseByCategoryTitle")}
        headerExtra={<InfoTooltip text={t("dashboard.info.expenseByCategory")} />}
      >
        <Suspense fallback={<ChartPlaceholder height={200} />}>
          <ExpensePieChart granularity={granularity} />
        </Suspense>
      </ChartCard>

    </div>
  );
}
