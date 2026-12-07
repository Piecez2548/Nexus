import { memo } from "react";

import { useAuthStore } from "@/features/sync/store/authStore";
import { useGamificationStore } from "@/store/gamificationStore";
import { getXpProgress } from "@/utils/leveling";
import { useTranslation } from "@/i18n/useTranslation";

// Sidebar footer: who is signed in and how far they are into the current
// level. Reads the same XP the top-bar LevelBadge shows.
function SidebarProfileCard() {
  const { t } = useTranslation();
  const firstName = useAuthStore((s) => s.user?.user_metadata?.first_name);
  const xp = useGamificationStore((s) => s.xp);

  const name = typeof firstName === "string" && firstName.trim() ? firstName.trim() : t("nav.personal");
  const progress = getXpProgress(xp);

  return (
    <div className="main-profile-card rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="main-avatar grid h-10 w-10 shrink-0 place-items-center rounded-full text-sm font-semibold">
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">{t("common.levelNumber", { level: progress.level })}</p>
        </div>
      </div>

      <div
        role="progressbar"
        aria-label={t("common.levelNumber", { level: progress.level })}
        aria-valuemin={0}
        aria-valuemax={progress.xpForNextLevel}
        aria-valuenow={progress.xpIntoLevel}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
      >
        <div className="main-xp-fill h-full rounded-full" style={{ width: `${progress.percentage}%` }} />
      </div>

      <div className="mt-1.5 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-500">
        <span className="tabular-nums">{progress.xpIntoLevel} / {progress.xpForNextLevel} XP</span>
        <span>{t("nav.version")}</span>
      </div>
    </div>
  );
}

export default memo(SidebarProfileCard);
