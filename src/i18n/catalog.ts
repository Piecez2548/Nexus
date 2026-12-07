import type { Language } from "@/store/languageStore";

// Full-app dictionaries, one chunk per language. Only the active language is
// fetched; the other loads when the user switches to it.
export type LanguageDictionary = Record<string, unknown>;

const loaders: Record<Language, () => Promise<{ default: LanguageDictionary }>> = {
  en: () => import("./locales/en"),
  th: () => import("./locales/th"),
};

const loaded: Partial<Record<Language, LanguageDictionary>> = {};
const pending: Partial<Record<Language, Promise<LanguageDictionary>>> = {};

export function getDictionary(language: Language): LanguageDictionary | undefined {
  return loaded[language];
}

// Returns the same promise for concurrent callers so React's use() can suspend on it.
export function loadDictionary(language: Language): Promise<LanguageDictionary> {
  const ready = loaded[language];
  if (ready) return Promise.resolve(ready);
  pending[language] ??= loaders[language]().then(
    (mod) => (loaded[language] = mod.default),
    (error: unknown) => {
      delete pending[language];
      throw error;
    },
  );
  return pending[language];
}

// Tests and preloaded builds can provide a dictionary synchronously.
export function registerDictionary(language: Language, dictionary: LanguageDictionary) {
  loaded[language] = dictionary;
}
