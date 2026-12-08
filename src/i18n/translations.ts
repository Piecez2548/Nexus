// Both full dictionaries, for parity tests and tooling. App code loads one
// language at a time through catalog.ts; do not import this from app code.
import en from "./locales/en";
import th from "./locales/th";

export const translations = { en, th } as const;

export type TranslationKey = string;
