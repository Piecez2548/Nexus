import ChartCard from "@/components/ui/ChartCard";
import ChartLegend from "@/components/ui/ChartLegend";
import InfoTooltip from "@/components/ui/InfoTooltip";
import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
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
    <div className="dashboard-cashflow grid gap-6 lg:grid-cols-5">

      <div className="min-w-0 lg:col-span-3">

        <ChartCard
          title={t("dashboard.incomeVsExpense")}
          headerExtra={
            <div className="flex items-center gap-3">
              <ChartLegend items={cashFlowLegend} />
              <InfoTooltip text={t("dashboard.info.incomeVsExpense")} />
            </div>
          }
          footer={
            <Link to="/reports" className="dashboard-panel-link">
              {t("dashboard.viewAllReports")}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          <Suspense fallback={<ChartPlaceholder height={280} />}>
            <CashFlowLineChart granularity={granularity} />
          </Suspense>
        </ChartCard>

      </div>

      <div className="min-w-0 lg:col-span-2">

        <ChartCard
          title={t("dashboard.expenseByCategoryTitle")}
          headerExtra={<InfoTooltip text={t("dashboard.info.expenseByCategory")} />}
          footer={
            <Link to="/transactions" className="dashboard-panel-link">
              {t("dashboard.viewDetails")}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          }
        >
          <Suspense fallback={<ChartPlaceholder height={180} />}>
            <ExpensePieChart granularity={granularity} />
          </Suspense>
        </ChartCard>

      </div>

    </div>
  );
}
