import { memo, useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

import { useGlobalSearch } from "@/hooks/useGlobalSearch";
import { useClickOutside } from "@/hooks/useClickOutside";
import DropdownPanel from "@/components/ui/DropdownPanel";
import { useTranslation } from "@/i18n/useTranslation";
import { useTodoStore } from "@/features/todo/store/todoStore";
import { useHabitStore } from "@/features/habits/store/habitStore";
import { useGoalStore } from "@/features/finance/store/goalStore";
import { useScheduleItemStore } from "@/features/schedule/store/scheduleItemStore";
import { useAccountStore } from "@/features/finance/store/accountStore";
import { useCategoryStore } from "@/features/finance/store/categoryStore";
import { useRecipientProfileStore } from "@/features/finance/store/recipientProfileStore";

const SHORTCUT_HINT =
  typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";

function GlobalSearch() {
  const resultsId = useId();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();
  const loadedSearchStores = useRef(false);
  const loadTodos = useTodoStore((state) => state.loadTodos);
  const loadHabits = useHabitStore((state) => state.loadHabits);
  const loadGoals = useGoalStore((state) => state.loadGoals);
  const loadScheduleItems = useScheduleItemStore((state) => state.loadItems);
  const loadAccounts = useAccountStore((state) => state.loadAccounts);
  const loadCategories = useCategoryStore((state) => state.loadCategories);
  const loadProfiles = useRecipientProfileStore((state) => state.loadProfiles);

  const results = useGlobalSearch(query);

  useClickOutside(ref, () => setOpen(false));

  // Ctrl+K / Cmd+K jumps to search from anywhere.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function goTo(path: string) {
    setOpen(false);
    setQuery("");
    navigate(path);
  }

  function loadSearchDataOnce() {
    if (loadedSearchStores.current) return;
    loadedSearchStores.current = true;
    void Promise.all([
      loadTodos(),
      loadHabits(),
      loadGoals(),
      loadScheduleItems(),
      loadAccounts(),
      loadCategories(),
      loadProfiles(),
    ]);
  }

  return (
    <div ref={ref} className="relative w-full min-w-0 max-w-[420px]">
      <Search
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 dark:text-zinc-500"
      />

      <input
        ref={inputRef}
        type="text"
        aria-label={t("topbar.searchPlaceholder")}
        aria-controls={open && query.trim() !== "" ? resultsId : undefined}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => {
          loadSearchDataOnce();
          setOpen(true);
        }}
        placeholder={t("topbar.searchPlaceholder")}
        aria-keyshortcuts="Control+K Meta+K"
        className="main-search-input w-full rounded-2xl border bg-white dark:bg-zinc-900 py-3 pl-11 pr-16 text-base outline-none transition"
      />

      {query === "" && (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-zinc-200 px-1.5 py-0.5 font-sans text-xs text-zinc-500 dark:border-zinc-700 dark:text-zinc-400"
        >
          {SHORTCUT_HINT}
        </kbd>
      )}

      <DropdownPanel
        open={open && query.trim() !== ""}
        className="absolute left-0 top-full z-20 mt-2 w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-2 shadow-lg"
      >
        <div id={resultsId} role="region" aria-label={t("common.searchResults")}>
        {results.length === 0 ? (
          <p role="status" className="px-3 py-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
            {t("topbar.noResults")}
          </p>
        ) : (
          <div className="max-h-80 space-y-1 overflow-y-auto">
            {results.map((result) => (
              <button
                key={result.id}
                type="button"
                onClick={() => goTo(result.path)}
                className="flex min-h-11 w-full flex-col items-start break-words rounded-xl px-3 py-2 text-left transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <span className="text-sm font-medium">{result.label}</span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{result.sublabel}</span>
              </button>
            ))}
          </div>
        )}
        </div>
      </DropdownPanel>
    </div>
  );
}

export default memo(GlobalSearch);
