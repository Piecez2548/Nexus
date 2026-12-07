import { create } from "zustand";
import { persist } from "zustand/middleware";

import { getDictionary, loadDictionary } from "@/i18n/catalog";

export type Language = "en" | "th";

interface LanguageState {
  language: Language;
  setLanguage: (language: Language) => void;
}

// Defaults to Thai — the app's primary audience — but every string is
// available in both languages so switching is total (no page reload, nothing
// left behind in the other language). The new language's dictionary loads
// first, so screens never render with missing strings.
export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: "th",
      setLanguage: (language) => {
        if (getDictionary(language)) {
          set({ language });
          return;
        }
        void loadDictionary(language).then(
          () => set({ language }),
          () => undefined, // Offline without the chunk: stay on the current language.
        );
      },
    }),
    { name: "nexus-language" }
  )
);
