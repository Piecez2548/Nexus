import { lazy, Suspense } from "react";

import PageTabs from "@/components/ui/PageTabs";
import Accounts from "@/features/finance/pages/Accounts";
import { useTranslation } from "@/i18n/useTranslation";

// Accounts is the default tab, so it ships with this page (no second chunk
// round-trip). Net Worth and its chart load only when that tab is opened.
const NetWorth = lazy(() => import("@/features/finance/pages/NetWorth"));

export default function AccountsAndNetWorth() {
  const { t } = useTranslation();

  return (
    <PageTabs
      label={t("nav.accountsAndNetWorth")}
      tabs={[
        { id: "accounts", label: t("nav.accounts"), content: <Accounts /> },
        { id: "net-worth", label: t("nav.netWorth"), content: <Suspense fallback={null}><NetWorth /></Suspense> },
      ]}
    />
  );
}
