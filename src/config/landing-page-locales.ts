import az from "../../public/locales/az/pages.json";
import be from "../../public/locales/be/pages.json";
import en from "../../public/locales/en/pages.json";
import ky from "../../public/locales/ky/pages.json";
import tg from "../../public/locales/tg/pages.json";
import uz from "../../public/locales/uz/pages.json";
import { LINKS } from "./links.config";

export const LOCALIZED_LANDING_PATHS = [
  LINKS.pages.messengers,
  LINKS.pages.ownChannels,
  LINKS.pages.hall,
  LINKS.pages.electronicMenu,
  LINKS.pages.iiko,
  LINKS.pages.rkeeper,
] as const;

export type LandingPageTranslation = {
  label: string;
  heading: string;
  lead: string;
  blocks: Record<string, { title: string; text: string; link?: string }>;
  guide: string;
  faq: readonly { question: string; answer: string }[];
};

type LandingPageUi = Record<
  "home" | "faq" | "guide" | "more" | "demo_max" | "demo_telegram",
  string
>;

type LandingPath = (typeof LOCALIZED_LANDING_PATHS)[number];
type LandingPageKey = LandingPath extends `/${infer Slug}` ? Slug : never;

export const landingPageTranslations = {
  az,
  be,
  en,
  ky,
  tg,
  uz,
} satisfies Record<
  string,
  {
    pages: Record<LandingPageKey, LandingPageTranslation>;
    ui: LandingPageUi;
  }
>;
