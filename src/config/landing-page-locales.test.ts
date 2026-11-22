import { describe, expect, it } from "vitest";
import i18n, { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from "./i18n.config";
import {
  LOCALIZED_LANDING_PATHS,
  landingPageTranslations,
} from "./landing-page-locales";
import { LANDING_PAGES } from "./landing-pages.config";

describe("переводы главной и новых посадочных", () => {
  it.each(SUPPORTED_LANGUAGES)(
    "на главной все три сценария переведены для %s",
    (language) => {
      for (const scenario of ["messengers", "delivery", "hall"]) {
        expect(
          i18n.exists(`hero.scenarios.${scenario}`, {
            lng: language,
            fallbackLng: false,
          }),
        ).toBe(true);
      }
    },
  );

  const translations = Object.entries(landingPageTranslations);

  it("переводы покрывают все языки кроме русского исходника", () => {
    expect(translations.map(([language]) => language).toSorted()).toEqual(
      SUPPORTED_LANGUAGES.filter(
        (language) => language !== DEFAULT_LANGUAGE,
      ).toSorted(),
    );
  });

  it.each(translations)("каждая карточка имеет перевод для %s", (_, locale) => {
    for (const path of LOCALIZED_LANDING_PATHS) {
      const source = Object.values(LANDING_PAGES).find(
        (item) => item.path === path,
      );
      const slug = path.slice(1);
      const translation = Object.entries(locale.pages).find(
        ([key]) => key === slug,
      )?.[1];

      expect(source, path).toBeDefined();
      expect(translation, path).toBeDefined();
      const scenes = source?.blocks.map((block) => block.scene).toSorted();
      expect(Object.keys(translation?.blocks ?? {}).toSorted(), path).toEqual(
        scenes,
      );
      expect(translation?.faq.length, path).toBeGreaterThan(0);
    }
  });
});
