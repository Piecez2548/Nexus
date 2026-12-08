// Every namespace for one language. Loaded on demand by catalog.ts, so the
// app ships only the active language at startup.
import { coreTh } from "./core.th";
import { financeTh } from "./finance.th";
import { lifeTh } from "./life.th";
import { securityTh } from "./security.th";
import { aiAnalyticsTh } from "./aiAnalytics.th";

const thDictionary = {
  ...coreTh,
  ...financeTh,
  ...lifeTh,
  ...securityTh,
  ...aiAnalyticsTh,
};

export default thDictionary;
