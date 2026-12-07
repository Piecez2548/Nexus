import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import { useTodoStore } from "@/features/todo/store/todoStore";
import { PRIORITY_BADGE_CLASS, getPriorityLabels } from "@/features/todo/constants/labels";
import { useDashboardPeriodStore } from "@/features/dashboard/store/dashboardPeriodStore";
import { getDashboardPeriodRange } from "@/features/dashboard/utils/dashboardPeriodRange";
import { getDueChipKind, type DueChipKind } from "@/features/dashboard/utils/dashboardLabels";
import { useTranslation } from "@/i18n/useTranslation";

const DUE_CHIP_CLASS: Record<DueChipKind, string> = {
  overdue: "bg-red-500/15 text-red-600 dark:text-red-300",
  today: "bg-red-500/15 text-red-600 dark:text-red-300",
  tomorrow: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  upcoming: "bg-zinc-500/15 text-zinc-600 dark:text-zinc-300",
};

export default function TodoPreviewPanel() {
  const { todos, loadTodos, toggleComplete } = useTodoStore();
  const { granularity } = useDashboardPeriodStore();
  const { t, language } = useTranslation();
  const priorityLabels = getPriorityLabels(t);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const range = getDashboardPeriodRange(granularity);
  const rangeEndKey = `${range.end.getFullYear()}-${String(range.end.getMonth() + 1).padStart(2, "0")}-${String(range.end.getDate()).padStart(2, "0")}`;

  // Undated todos are evergreen and always shown; a dated todo shows once
  // its due date falls on/before the end of the selected period, so an
  // overdue task never silently vanishes from the dashboard. Compared as
  // "yyyy-MM-dd" strings (not `new Date()`, which parses as UTC).
  const pending = todos
    .filter((t) => !t.completed && (t.dueDate === undefined || t.dueDate < rangeEndKey))
    .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"))
    .slice(0, 4);

  function dueLabel(dueDate: string) {
    const kind = getDueChipKind(dueDate);
    if (kind === "overdue") return t("dashboard.dueOverdue");
    if (kind === "today") return t("dashboard.dueToday");
    if (kind === "tomorrow") return t("dashboard.dueTomorrow");
    const [year, month, day] = dueDate.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString(language === "th" ? "th-TH" : "en-US", { day: "numeric", month: "short" });
  }

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">

      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold">{t("dashboard.todo")}</h2>

        <Link to="/todo" className="dashboard-panel-link">
          {t("common.viewAll")}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      {pending.length === 0 ? (
        <div className="py-10 text-center text-zinc-600 dark:text-zinc-500">
          {t("dashboard.noTodos")}
        </div>
      ) : (
        <ul className="space-y-1">
          {pending.map((todo) => (
            <li key={todo.id} className="flex items-center gap-2.5 py-1.5">
              <button
                type="button"
                onClick={() => todo.id !== undefined && toggleComplete(todo.id)}
                aria-label={t("todo.markDone", { name: todo.title })}
                className="group -ml-1 grid h-7 w-7 shrink-0 place-items-center rounded-md"
              >
                <span className="h-[18px] w-[18px] rounded-md border-2 border-zinc-300 transition group-hover:border-brand-500 dark:border-zinc-600" />
              </button>

              <span className="min-w-0 flex-1 truncate text-sm font-medium">{todo.title}</span>

              <span
                className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_BADGE_CLASS[todo.priority]}`}
              >
                {priorityLabels[todo.priority]}
              </span>

              {todo.dueDate && (
                <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${DUE_CHIP_CLASS[getDueChipKind(todo.dueDate)]}`}>
                  {dueLabel(todo.dueDate)}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

    </div>
  );
}
