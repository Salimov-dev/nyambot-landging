const HOME_SHORT_IDS = [
  "overview",
  "pos",
  "table-qr",
  "ai-search",
  "office-lunches",
  "guest-marketing",
  "restaurant-chain",
] as const;

const SCENARIO_SHORT_IDS = [
  "direct-orders",
  "menu-in-chat",
  "packaging-qr",
  "branded-menu",
  "repeat-order",
  "online-payment",
  "table-additions",
  "branch-picker",
  "kitchen-queue",
  "delivery-pickup",
  "order-status",
] as const;

export type ShortId =
  | (typeof HOME_SHORT_IDS)[number]
  | (typeof SCENARIO_SHORT_IDS)[number];
export type ShortSelection = readonly [ShortId, ...ShortId[]];

export const HOME_SHORTS: ShortSelection = HOME_SHORT_IDS;
const homeShortIds: ReadonlySet<ShortId> = new Set(HOME_SHORT_IDS);
const shortIds: ReadonlySet<string> = new Set([
  ...HOME_SHORT_IDS,
  ...SCENARIO_SHORT_IDS,
]);

export function isShortId(id: string): id is ShortId {
  return shortIds.has(id);
}

export function getShortVideo(id: ShortId) {
  const homeShort = homeShortIds.has(id);
  const directory = homeShort
    ? "/videos/home/shorts"
    : "/videos/stranicy/shorts";
  const translationKey = homeShort ? "shorts.videos" : "scenarios.shorts";

  return {
    id,
    title: `${translationKey}.${id}`,
    src: `${directory}/${id}.mp4`,
    poster: `${directory}/${id}.webp`,
  };
}
