import { Plus } from "lucide-react";
import { useTranslation } from "@/i18n/useTranslation";
import { useAuthStore } from "@/features/sync/store/authStore";
import { getDayPart } from "@/features/dashboard/utils/dashboardLabels";

interface Props {
  onAddTransaction: () => void;
}

// Decorative night-sky landscape for the hero. Colors come from CSS so the
// light, dark and mono themes each tint it.
function HeroArt() {
  return (
    <svg
      className="dashboard-hero-art"
      viewBox="0 0 480 180"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <circle className="hero-moon-glow" cx="250" cy="74" r="44" />
      <circle className="hero-moon" cx="250" cy="74" r="22" />
      <g className="hero-stars">
        <circle cx="330" cy="40" r="1.6" />
        <circle cx="300" cy="96" r="1.2" />
        <circle cx="420" cy="26" r="1.4" />
        <circle cx="455" cy="80" r="1.1" />
        <circle cx="210" cy="72" r="1.1" />
      </g>
      <path className="hero-ridge-back" d="M120 180 L220 96 L270 128 L340 70 L410 120 L450 96 L480 112 L480 180 Z" />
      <path className="hero-ridge-mid" d="M170 180 L260 120 L320 150 L390 104 L480 150 L480 180 Z" />
      <path className="hero-ridge-front" d="M220 180 L300 150 L360 168 L430 140 L480 160 L480 180 Z" />
    </svg>
  );
}

export default function DashboardHeader({ onAddTransaction }: Props) {
  const { t, language } = useTranslation();
  const firstName = useAuthStore((s) => s.user?.user_metadata?.first_name);
  const name = typeof firstName === "string" ? firstName.trim() : "";
  const greeting = t(`dashboard.heroGreeting.${getDayPart()}`);

  return (
    <section className="dashboard-heading dashboard-hero">
      <HeroArt />

      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          {/* The h1 stays the page name: RouteAccessibility reads it for the
              document title. The greeting is the visual headline. */}
          <h1 className="dashboard-hero-eyebrow text-xs font-semibold uppercase tracking-wider">
            {t("nav.dashboard")}
          </h1>
          <p className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            {name ? `${greeting}, ${name}` : greeting}
          </p>

          <p className="mt-2 text-zinc-600 dark:text-zinc-400">{t("dashboard.heroSubtitle")}</p>

          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-500">
            {new Date().toLocaleDateString(language === "th" ? "th-TH" : "en-US", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <button
          type="button"
          onClick={onAddTransaction}
          className="nexus-primary-action hidden items-center gap-2 rounded-xl px-5 py-3 font-medium transition md:flex"
        >
          <Plus size={18} />
          {t("transactions.addTransaction")}
        </button>
      </div>
    </section>
  );
}
