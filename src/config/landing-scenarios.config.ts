import type { ShortSelection } from "@/components/sections/shorts/shorts-section.config";
import ru from "../../public/locales/ru/scenarios.json";
import { LINKS } from "./links.config";

type ScenarioKey = keyof typeof ru.pages;

type ScenarioItem = { title: string; text: string };

export type ScenarioCopy = {
  title: string;
  answer: string;
  steps: readonly ScenarioItem[];
  links: readonly string[];
  note?: string;
  options?: { title: string; items: readonly ScenarioItem[] };
};

type LandingScenarioConfig = {
  key: ScenarioKey;
  related: readonly string[];
  shorts: ShortSelection;
  calculator?: true;
  article?: string;
};

export const SCENARIO_ID = "primer";

const page = LINKS.pages;
const GUIDE = LINKS.docs;
const scenarioHref = (pathname: string) => `${pathname}#${SCENARIO_ID}`;

export const LANDING_SCENARIOS: Partial<Record<string, LandingScenarioConfig>> =
  {
    [page.miniapp]: {
      key: "miniapp",
      related: [
        scenarioHref(page.messengers),
        scenarioHref(page.hall),
        scenarioHref(page.integrations),
      ],
      shorts: ["menu-in-chat", "direct-orders", "table-qr"],
      article: "chem-otlichaetsya-nyambot",
    },
    [page.messengers]: {
      key: "orders",
      related: [
        scenarioHref(page.iiko),
        scenarioHref(page.rkeeper),
        scenarioHref(page.komanda),
      ],
      shorts: ["direct-orders", "menu-in-chat", "order-status"],
      article: "zakazy-v-messendzherah",
    },
    [page.iiko]: {
      key: "iiko",
      related: [
        `${GUIDE}/integrations/iiko/setup`,
        scenarioHref(page.messengers),
      ],
      shorts: ["pos", "direct-orders", "online-payment"],
      article: "mini-prilozhenie-iiko",
    },
    [page.rkeeper]: {
      key: "rkeeper",
      related: [
        `${GUIDE}/integrations/rkeeper/setup`,
        scenarioHref(page.messengers),
      ],
      shorts: ["pos", "direct-orders", "order-status"],
      article: "mini-prilozhenie-rkeeper",
    },
    [page.hall]: {
      key: "table",
      related: [
        scenarioHref(page.electronicMenu),
        `${GUIDE}/modules/hall/start`,
        scenarioHref(page.tableBooking),
      ],
      shorts: ["table-qr", "table-additions", "kitchen-queue"],
      article: "zakaz-so-stola-po-qr",
    },
    [page.ownChannels]: {
      key: "delivery",
      related: [scenarioHref(page.qrCode), scenarioHref(page.messengers)],
      shorts: ["delivery-pickup", "packaging-qr", "direct-orders"],
      calculator: true,
      article: "dostavka-i-samovyvoz",
    },
    [page.electronicMenu]: {
      key: "menu",
      related: [scenarioHref(page.hall), scenarioHref(page.qrCode)],
      shorts: ["menu-in-chat", "table-qr", "branded-menu"],
      article: "pervyi-ekran-i-menyu",
    },
    [page.qrCode]: {
      key: "qr",
      related: [scenarioHref(page.ownChannels), scenarioHref(page.hall)],
      shorts: ["packaging-qr", "direct-orders", "table-qr"],
      article: "odin-qr-kod-max-telegram",
    },
    [page.tableBooking]: {
      key: "booking",
      related: [scenarioHref(page.hall), `${GUIDE}/modules/hall/start`],
      shorts: ["table-qr", "table-additions", "menu-in-chat"],
    },
    [page.loyalty]: {
      key: "loyalty",
      related: [scenarioHref(page.messengers), scenarioHref(page.iiko)],
      shorts: ["repeat-order", "guest-marketing", "packaging-qr"],
      article: "bally-i-povtornyi-zakaz",
    },
    [page.network]: {
      key: "network",
      related: [scenarioHref(page.branding), scenarioHref(page.komanda)],
      shorts: ["branch-picker", "restaurant-chain", "branded-menu"],
      article: "upravlenie-tochkami",
    },
    [page.corporateLunches]: {
      key: "lunch",
      related: [scenarioHref(page.komanda), scenarioHref(page.ownChannels)],
      shorts: ["office-lunches", "kitchen-queue", "delivery-pickup"],
      article: "obedy-v-ofis",
    },
    [page.integrations]: {
      key: "integrations",
      related: [
        scenarioHref(page.iiko),
        scenarioHref(page.rkeeper),
        scenarioHref(page.komanda),
      ],
      shorts: ["pos", "online-payment", "delivery-pickup"],
      article: "integracii-iiko-rkeeper",
    },
    [page.faq]: {
      key: "questions",
      related: [scenarioHref(page.integrations), `${GUIDE}/launch`],
      shorts: ["overview", "direct-orders", "pos"],
    },
    [page.security]: {
      key: "security",
      related: [`${GUIDE}/launch`, LINKS.legal.privacy],
      shorts: ["overview", "online-payment", "order-status"],
    },
    [page.branding]: {
      key: "branding",
      related: [scenarioHref(page.qrCode), scenarioHref(page.network)],
      shorts: ["branded-menu", "menu-in-chat", "packaging-qr"],
      article: "brendirovanie",
    },
    [page.komanda]: {
      key: "team",
      related: [scenarioHref(page.messengers), scenarioHref(page.ownChannels)],
      shorts: ["kitchen-queue", "order-status", "delivery-pickup"],
      article: "ochered-kuhni",
    },
    [page.modules]: {
      key: "modules",
      related: [scenarioHref(page.hall), scenarioHref(page.tableBooking)],
      shorts: ["table-qr", "ai-search", "table-additions"],
    },
  };
