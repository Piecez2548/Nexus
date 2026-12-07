import { lazy, Suspense } from "react";

import PageTabs from "@/components/ui/PageTabs";
import Categories from "@/features/finance/pages/Categories";
import { useTranslation } from "@/i18n/useTranslation";

// Categories is the default tab, so it ships with this page. Merchants and
// Recipients load only when their tab is opened.
const Merchants = lazy(() => import("@/features/finance/pages/Merchants"));
const RecipientProfiles = lazy(() => import("@/features/finance/pages/RecipientProfiles"));

export default function CategoriesAndPayees() {
  const { t } = useTranslation();

  return (
    <PageTabs
      label={t("nav.categoriesAndPayees")}
      tabs={[
        { id: "categories", label: t("nav.categories"), content: <Categories /> },
        { id: "merchants", label: t("nav.merchants"), content: <Suspense fallback={null}><Merchants /></Suspense> },
        { id: "recipients", label: t("nav.recipients"), content: <Suspense fallback={null}><RecipientProfiles /></Suspense> },
      ]}
    />
  );
}
