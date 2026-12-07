import type { CSSProperties, ReactNode } from "react";
import "./SummaryCard.css";
import ChangeBadge from "@/components/ui/ChangeBadge";
import Sparkline from "@/components/ui/Sparkline";
import { useTranslation } from "@/i18n/useTranslation";

interface SummaryCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  color?: string;
  change?: number | null;
  invertChange?: boolean;
  changeLabel?: string;
  info?: ReactNode;
  // Optional recent history (oldest first) drawn as a small trend line.
  trend?: number[];
}

export default function SummaryCard({
  title,
  value,
  icon,
  color = "#3b82f6",
  change,
  invertChange = false,
  changeLabel,
  info,
  trend,
}: SummaryCardProps) {
  const { t } = useTranslation();

  return (
    <div className="nexus-summary-card rounded-2xl p-5" style={{ "--summary-color": color } as CSSProperties}>
      <div className="flex items-center gap-3">
        <div className="nexus-summary-icon flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
          {icon}
        </div>

        <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-zinc-500 dark:text-zinc-400">
          {title}
          {info}
        </span>
      </div>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{value}</h2>

          {change !== undefined && change !== null && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <ChangeBadge value={change} invert={invertChange} />
              <span className="text-xs text-zinc-500 dark:text-zinc-400">{changeLabel ?? t("dashboard.vsLastMonth")}</span>
            </div>
          )}
        </div>

        {trend && <Sparkline values={trend} color="var(--summary-color)" />}
      </div>
    </div>
  );
}
