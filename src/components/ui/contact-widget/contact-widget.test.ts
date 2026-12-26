import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  pathname: "/",
  reachGoal: vi.fn(),
  fetch: vi.fn(),
}));

const dict = JSON.parse(
  readFileSync(
    resolve(import.meta.dirname, "../../../../public/locales/ru/landing.json"),
    "utf8",
  ),
) as { contactWidget: Record<string, string> };

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) =>
      dict.contactWidget[key.replace(/^contactWidget\./, "")] ?? key,
  }),
}));
vi.mock("next/navigation", () => ({
  usePathname: () => mocks.pathname,
}));
vi.mock("@/config/metrika", () => ({
  reachGoal: (...args: unknown[]) => mocks.reachGoal(...args),
}));
vi.mock("next/image", () => ({
  default: (props: {
    src: string;
    alt?: string;
    width?: number;
    height?: number;
  }) =>
    createElement("img", {
      src: props.src,
      alt: props.alt ?? "",
      width: props.width,
      height: props.height,
    }),
}));

import { ContactWidget } from "./contact-widget";

describe("ContactWidget: разметка согласованного вида и защита Вебвизора", () => {
  beforeEach(() => {
    mocks.pathname = "/";
    mocks.reachGoal.mockClear();
    mocks.fetch.mockClear();
    vi.stubGlobal("fetch", mocks.fetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("на главной открыт панелью, фото, приветствие и поле; весь текст, ввод, история и форма закрыты от Вебвизора", () => {
    const html = renderToStaticMarkup(
      createElement(ContactWidget) as ReactNode,
    );
    expect(html).toContain('role="dialog"');
    expect(html).toContain("/images/ruslan-chat.png");
    expect(html).toContain("Привет! Я Руслан");
    expect(html).toContain("Ваш вопрос");
    expect(html).toContain("Другие способы связи");
    expect(html).not.toContain("Ответ можно прочитать");

    const panel = html.match(/<div[^>]*role="dialog"[^>]*>/)?.[0] ?? "";
    expect(panel).toContain("ym-hide-content");
    const form = html.match(/<form[^>]*>/)?.[0] ?? "";
    expect(form).toContain("ym-disable-submit");
    const input = html.match(/<input[^>]*>/)?.[0] ?? "";
    expect(input).toContain("ym-disable-keys");

    // SSR не обращается к API и не отправляет цели аналитики с перепиской.
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(mocks.reachGoal).not.toHaveBeenCalled();
  });

  it("на служебной странице панель автоматически не открыта", () => {
    mocks.pathname = "/zapusk";
    const html = renderToStaticMarkup(
      createElement(ContactWidget) as ReactNode,
    );
    expect(html).not.toContain('role="dialog"');
    expect(html).toContain('aria-expanded="false"');
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
});
