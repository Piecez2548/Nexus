import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Flame } from "lucide-react";

import { useHabitStore } from "@/features/habits/store/habitStore";
import { isCompletedToday } from "@/features/habits/utils/streak";
import { useDashboardPeriodStore } from "@/features/dashboard/store/dashboardPeriodStore";
import { getDashboardPeriodRange } from "@/features/dashboard/utils/dashboardPeriodRange";
import { isDateWithinRange } from "@/features/finance/utils/periodRange";
import { countRecentCheckIns } from "@/features/dashboard/utils/dashboardLabels";
import { useTranslation } from "@/i18n/useTranslation";

const WEEK = 7;

export default function HabitPreviewPanel() {
  const { habits, loadHabits, checkIn } = useHabitStore();
  const { granularity } = useDashboardPeriodStore();
  const { t } = useTranslation();

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  const range = getDashboardPeriodRange(granularity);

  // Not-yet-done-today habits surface first, same idea as Todo's
  // "pending first" sort — the actionable ones are visible at a glance.
  const preview = [...habits]
    .sort((a, b) => Number(isCompletedToday(a.completedDates)) - Number(isCompletedToday(b.completedDates)))
    .slice(0, 4);

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t("dashboard.habitTracker")}</h2>

        <Link to="/habits" className="dashboard-panel-link">
          {t("common.viewAll")}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      {preview.length === 0 ? (
        <div className="py-10 text-center text-zinc-600 dark:text-zinc-500">{t("dashboard.noHabits")}</div>
      ) : (
        <ul className="space-y-4">
          {preview.map((habit) => {
            const done = isCompletedToday(habit.completedDates);
            const periodCheckIns = habit.completedDates.filter((d) => isDateWithinRange(d, range)).length;
            const weekDone = countRecentCheckIns(habit.completedDates);
            return (
              <li key={habit.id} className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => habit.id !== undefined && checkIn(habit.id)}
                  disabled={done}
                  aria-label={t(done ? "habits.alreadyDoneToday" : "habits.markDoneToday", { name: habit.name })}
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition ${
                    done
                      ? "border-transparent bg-brand-500 text-white"
                      : "border-zinc-300 text-zinc-400 hover:border-brand-500 hover:text-brand-500 dark:border-zinc-700"
                  }`}
                >
                  {done ? <Check size={16} strokeWidth={3} /> : <Flame size={16} />}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{habit.name}</span>
                    <span className="flex shrink-0 items-center gap-1 rounded-full bg-orange-500/15 px-1.5 py-0.5 text-[11px] font-semibold text-orange-600 dark:text-orange-400">
                      <Flame size={11} aria-hidden="true" />
                      {periodCheckIns}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-zinc-500 dark:text-zinc-400">
                      {t("dashboard.habitDaysOf", { done: weekDone, total: WEEK })}
                    </span>
                  </div>
                  <div
                    className="dashboard-progress mt-2"
                    role="progressbar"
                    aria-label={t("dashboard.habitWeekProgress", { name: habit.name, done: weekDone, total: WEEK })}
                    aria-valuemin={0}
                    aria-valuemax={WEEK}
                    aria-valuenow={weekDone}
                  >
                    <span style={{ width: `${(weekDone / WEEK) * 100}%` }} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
