import { expect, it } from "vitest";
import type { BlogSummary } from "./blog.data";
import { relatedPosts } from "./related";

const entry = (
  slug: string,
  relatedPath: string | null = null,
): BlogSummary => ({
  slug,
  title: slug,
  summary: slug,
  cover: null,
  coverAlt: null,
  relatedPath,
  shortIds: [],
  editorialDate: "2026-12-01",
  publishedAt: "2026-12-01",
  updatedAt: "2026-12-01",
});

it("links published articles on the same topic first and skips self", () => {
  const article = entry("zakazy-v-messendzherah");
  const max = entry("bot-dlya-dostavki-edy-v-max");
  const telegram = entry("bot-dlya-dostavki-edy-v-telegram");
  const other = entry("other");
  const list = [article, other, entry("second"), max, telegram];
  expect(relatedPosts(article, list)).toEqual([max, telegram, other]);
  expect(list[0]).toBe(article);
  expect(relatedPosts(article, [article, telegram])).toEqual([telegram]);
});

it("falls back to a shared section then publication order", () => {
  const article = entry("new", "/old");
  const shared = entry("example", "/old");
  const first = entry("first");
  expect(relatedPosts(article, [first, shared])).toEqual([shared, first]);
});

it.each([
  ["bot-dlya-piccerii", "mini-prilozhenie-piccy-i-rollov"],
  ["bot-dlya-dostavki-sushi-i-rollov", "dobavka-i-srednii-chek"],
  ["bot-dlya-kofeini", "mini-prilozhenie-kofeini"],
  ["bot-dlya-zakaza-obedov-v-ofis", "obedy-v-ofis"],
  ["svoya-dostavka-bez-komissii", "dostavka-svoi-kurery"],
  ["qr-menyu-dlya-restorana", "zakaz-so-stola-po-qr"],
])("pairs %s with %s before unrelated posts", (slug, topic) => {
  const article = entry(slug);
  const related = entry(topic);
  expect(relatedPosts(article, [entry("other"), article, related])[0]).toBe(
    related,
  );
});
