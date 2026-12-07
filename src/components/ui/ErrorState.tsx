import { useEntryTranslation } from "@/i18n/useEntryTranslation";

interface Props {
  message: string;
  onRetry: () => void;
}

export default function ErrorState({ message, onRetry }: Props) {
  const { t } = useEntryTranslation();

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/30 p-6 text-center">
      <p className="text-sm text-red-700 dark:text-red-400">{message}</p>

      <button
        onClick={onRetry}
        className="rounded-xl border border-red-300 px-4 py-2 text-sm font-medium text-red-700 transition hover:bg-red-100 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/40"
      >
        {t("common.retry")}
      </button>
    </div>
  );
}
