import { use, useCallback } from "react";

import { useLanguageStore } from "@/store/languageStore";
import { getDictionary, loadDictionary } from "./catalog";
import { translateFrom, type TranslateFn } from "./dictionary";
export type { TranslateFn } from "./dictionary";

// Suspends the first render until the active language's dictionary arrives.
// Language switches load the new dictionary before changing the store, so
// they never suspend.
export function useTranslation() {
  const language = useLanguageStore((state) => state.language);
  const dictionary = getDictionary(language) ?? use(loadDictionary(language));
  const t = useCallback<TranslateFn>(
    (key, params) => translateFrom(dictionary, key, params),
    [dictionary],
  );
  return { t, language };
}

// Keep synchronous translation available to stores and native notifications.
// They run after the shell has rendered, so the active dictionary is loaded.
export function translate(key: string, params?: Record<string, string | number>): string {
  const language = useLanguageStore.getState().language;
  const dictionary = getDictionary(language);
  if (!dictionary) void loadDictionary(language).catch(() => undefined);
  return translateFrom(dictionary, key, params);
}
