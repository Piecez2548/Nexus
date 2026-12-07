// Every namespace for one language. Loaded on demand by catalog.ts, so the
// app ships only the active language at startup.
import { coreEn } from "./core.en";
import { financeEn } from "./finance.en";
import { lifeEn } from "./life.en";
import { securityEn } from "./security.en";
import { aiAnalyticsEn } from "./aiAnalytics.en";

const enDictionary = {
  ...coreEn,
  ...financeEn,
  ...lifeEn,
  ...securityEn,
  ...aiAnalyticsEn,
};

export default enDictionary;
