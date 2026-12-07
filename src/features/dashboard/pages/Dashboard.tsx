import { useEffect } from "react";
import "../dashboard.css";

import DashboardHeader from "@/features/dashboard/components/DashboardHeader";
import DashboardPeriodSelector from "@/features/dashboard/components/DashboardPeriodSelector";
import SummaryCardsGrid from "@/features/dashboard/components/SummaryCardsGrid";
import CashFlowSection from "@/features/dashboard/components/CashFlowSection";
import RecentTransactionsList from "@/features/dashboard/components/RecentTransactionsList";
import BudgetPreviewPanel from "@/features/dashboard/components/BudgetPreviewPanel";
import TodoPreviewPanel from "@/features/dashboard/components/TodoPreviewPanel";
import HabitPreviewPanel from "@/features/dashboard/components/HabitPreviewPanel";
import SchedulePreviewPanel from "@/features/dashboard/components/SchedulePreviewPanel";
import AiDailySummaryPanel from "@/features/dashboard/components/AiDailySummaryPanel";
import BackupReminderCard from "@/features/dashboard/components/BackupReminderCard";
import UpcomingBillsWarning from "@/features/dashboard/components/UpcomingBillsWarning";
import WeeklyDigestCard from "@/features/automation/components/WeeklyDigestCard";
import InsightsPanel from "@/features/finance/components/InsightsPanel";
import LoadingState from "@/components/ui/LoadingState";
import InfoTooltip from "@/components/ui/InfoTooltip";
import ErrorState from "@/components/ui/ErrorState";

import { useTransactionStore } from "@/features/finance/store/transactionStore";
import { useUIStore } from "@/features/finance/store/uiStore";
import { useBudgetStore } from "@/features/finance/store/budgetStore";
import { useCategoryStore } from "@/features/finance/store/categoryStore";
import { useDashboard } from "@/features/dashboard/hooks/useDashboard";
import { useDashboardPeriodStore } from "@/features/dashboard/store/dashboardPeriodStore";
import { useSpendingInsights } from "@/features/finance/hooks/useSpendingInsights";
import { useTranslation } from "@/i18n/useTranslation";
import { APP_TARGET } from "@/config/appTarget";

// Nexus Finance's Dashboard is about money; the Nexus hub also shows the
// day's todos, habits and schedule.
const SHOW_LIFE_PANELS = APP_TARGET !== "finance";

export default function Dashboard() {
  const {
    loadTransactions,
    transactions,
    loading,
    error,
  } = useTransactionStore();

  const { openTransactionDrawer } = useUIStore();
  const { loadBudgets } = useBudgetStore();
  const { loadCategories } = useCategoryStore();
  const { granularity } = useDashboardPeriodStore();

  const {
    balance,
    income,
    expense,
    saving,
    changes,
    trends,
  } = useDashboard(new Date(), granularity);

  const insights = useSpendingInsights();
  const { t } = useTranslation();

  useEffect(() => {
    loadTransactions();
    loadBudgets();
    loadCategories();
  }, [loadTransactions, loadBudgets, loadCategories]);

  const financeColumn = (
    <div className="min-w-0 space-y-6">
      <CashFlowSection granularity={granularity} />
      <RecentTransactionsList transactions={transactions} />
    </div>
  );

  return (
    <div className="nexus-dashboard space-y-6">

      <DashboardHeader onAddTransaction={() => openTransactionDrawer()} />

      <BackupReminderCard transactionCount={transactions.length} />

      <WeeklyDigestCard />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          {t("dashboard.financeOverview")}
          <InfoTooltip text={t("dashboard.financeOverviewInfo")} />
        </h2>

        <DashboardPeriodSelector />
      </div>

      {error ? (
        <ErrorState message={error} onRetry={loadTransactions} />
      ) : loading && transactions.length === 0 ? (
        <LoadingState label={t("dashboard.loadingDashboard")} />
      ) : (
        <>
          <UpcomingBillsWarning balance={balance} transactions={transactions} />

          <SummaryCardsGrid
            balance={balance}
            income={income}
            expense={expense}
            saving={saving}
            changes={changes}
            trends={trends}
            granularity={granularity}
          />

          {SHOW_LIFE_PANELS ? (
            <div className="grid gap-6 xl:grid-cols-3">
              <div className="min-w-0 xl:col-span-2">{financeColumn}</div>

              <div className="grid content-start gap-6 md:grid-cols-2 xl:grid-cols-1">
                <TodoPreviewPanel />

                <HabitPreviewPanel />
              </div>
            </div>
          ) : (
            financeColumn
          )}

          {/* Capped so a burst of insight rules firing at once (e.g. several
              categories over budget the same month) can't make this section
              grow unbounded — kept short, not a dominant section. */}
          <InsightsPanel insights={insights.slice(0, 3)} />

          <div className={`grid gap-6 md:grid-cols-2 ${SHOW_LIFE_PANELS ? "xl:grid-cols-3" : ""}`}>
            <BudgetPreviewPanel />

            {SHOW_LIFE_PANELS && <SchedulePreviewPanel />}

            <AiDailySummaryPanel includeLife={SHOW_LIFE_PANELS} />
          </div>
        </>
      )}

    </div>
  );
}
