import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { landingPageTranslations } from "./landing-page-locales";

// ru
import ruLanding from "../../public/locales/ru/landing.json";
import ruScenarios from "../../public/locales/ru/scenarios.json";

// en
import enLanding from "../../public/locales/en/landing.json";
import enScenarios from "../../public/locales/en/scenarios.json";

// uz
import uzLanding from "../../public/locales/uz/landing.json";

// be
import beLanding from "../../public/locales/be/landing.json";

// tg
import tgLanding from "../../public/locales/tg/landing.json";

// ky
import kyLanding from "../../public/locales/ky/landing.json";

// az
import azLanding from "../../public/locales/az/landing.json";

export const SUPPORTED_LANGUAGES = [
  "ru",
  "en",
  "uz",
  "be",
  "tg",
  "ky",
  "az",
] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const DEFAULT_LANGUAGE: SupportedLanguage = "ru";

const resources = {
  ru: { landing: { ...ruLanding, scenarios: ruScenarios } },
  en: {
    landing: {
      ...enLanding,
      detail: landingPageTranslations.en,
      scenarios: enScenarios,
    },
  },
  uz: {
    landing: {
      ...uzLanding,
      detail: landingPageTranslations.uz,
      scenarios: enScenarios,
    },
  },
  be: {
    landing: {
      ...beLanding,
      detail: landingPageTranslations.be,
      scenarios: enScenarios,
    },
  },
  tg: {
    landing: {
      ...tgLanding,
      detail: landingPageTranslations.tg,
      scenarios: enScenarios,
    },
  },
  ky: {
    landing: {
      ...kyLanding,
      detail: landingPageTranslations.ky,
      scenarios: enScenarios,
    },
  },
  az: {
    landing: {
      ...azLanding,
      detail: landingPageTranslations.az,
      scenarios: enScenarios,
    },
  },
};

/**
 * 🔴 Словари передаются в init НАПРЯМУЮ, а не через resourcesToBackend.
 * Бекенд грузит перевод асинхронно, и на сервере он не успевает: страница
 * рендерилась с пустыми ключами, а робот Яндекса получал документ без единого
 * слова. Все семь словарей и так импортированы статически и лежат в бандле —
 * асинхронность здесь ничего не экономила.
 */
i18n.use(initReactI18next).init({
  resources,
  lng: DEFAULT_LANGUAGE,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: [...SUPPORTED_LANGUAGES],
  ns: ["landing"],
  defaultNS: "landing",
  interpolation: { escapeValue: false },
  load: "languageOnly",
  cleanCode: true,
});

export default i18n;
