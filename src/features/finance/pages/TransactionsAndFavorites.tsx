import { lazy, Suspense } from "react";

import PageTabs from "@/components/ui/PageTabs";
import Transactions from "@/features/finance/pages/Transactions";
import { useTranslation } from "@/i18n/useTranslation";

// Transactions is the default tab, so it ships with this page. Favorites
// (favorite transactions and the quick-add templates) loads only when its
// tab is opened.
const Favorites = lazy(() => import("@/features/finance/pages/Favorites"));

export default function TransactionsAndFavorites() {
  const { t } = useTranslation();

  return (
    <PageTabs
      label={t("nav.transactions")}
      tabs={[
        { id: "all", label: t("nav.transactions"), content: <Transactions /> },
        { id: "favorites", label: t("nav.favorites"), content: <Suspense fallback={null}><Favorites /></Suspense> },
      ]}
    />
  );
}
