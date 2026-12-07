import type { ReactNode } from "react";

interface Props {
  title: string;
  headerExtra?: ReactNode;
  children: ReactNode;
  // Optional row pinned to the bottom of the card (e.g. a "view all" link).
  footer?: ReactNode;
}

export default function ChartCard({
  title,
  headerExtra,
  children,
  footer,
}: Props) {
  return (
    <div className="flex h-full min-w-0 flex-col rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">
          {title}
        </h2>

        {headerExtra}
      </div>

      <div className="min-w-0 flex-1">{children}</div>

      {footer && <div className="mt-4 flex justify-end">{footer}</div>}
    </div>
  );
}
