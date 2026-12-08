import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { useLanguageStore } from "@/store/languageStore";
import { registerDictionary } from "@/i18n/catalog";
import en from "@/i18n/locales/en";
import th from "@/i18n/locales/th";

// The app loads one language on demand; tests have both ready synchronously.
registerDictionary("en", en);
registerDictionary("th", th);

// The app defaults to Thai, but every existing test asserts on English UI
// text — force English globally so the i18n migration doesn't require
// rewriting hundreds of existing assertions. Tests that specifically
// exercise the language toggle set their own state.
beforeEach(() => {
  useLanguageStore.setState({ language: "en" });
});

afterEach(() => {
  cleanup();
});
