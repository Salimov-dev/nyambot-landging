import { afterEach, describe, expect, it, vi } from "vitest";
import {
  landingLaunchHref,
  landingPageSlug,
  reachGoal,
  readLandingFrom,
} from "./metrika";

vi.mock("./analytics.config", () => ({
  ANALYTICS_CONFIG: { yandexMetrikaId: "101" },
}));

describe("цели первого экрана", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(["click_max_demo", "click_tg_bot"] as const)(
    "%s отправляет одну цель мессенджера и одну общую",
    (goal) => {
      const ym = vi.fn();
      vi.stubGlobal("window", { ym });
      const params = { from: "hero" };
      reachGoal(goal, params);
      expect(ym.mock.calls).toEqual([
        [101, "reachGoal", goal, params],
        [101, "reachGoal", "click_messenger_demo", params],
      ]);
    },
  );

  it("переход к форме и принятая заявка учитываются раздельно", () => {
    const ym = vi.fn();
    vi.stubGlobal("window", { ym });
    reachGoal("click_trial", { to: "zapusk" });
    expect(ym.mock.calls).toEqual([
      [101, "reachGoal", "click_trial", { to: "zapusk" }],
    ]);
    reachGoal("lead_form");
    expect(ym.mock.calls[1]).toEqual([
      101,
      "reachGoal",
      "lead_form",
      undefined,
    ]);
    expect(ym).toHaveBeenCalledTimes(2);
  });
});

describe("источник заявки в целях Метрики", () => {
  it("slug — адрес страницы без «/»", () => {
    expect(landingPageSlug("/blog-kak-rabotaet")).toBe("blog-kak-rabotaet");
  });

  it("корень и вложенные адреса — без страницы", () => {
    expect(landingPageSlug("/")).toBeNull();
    expect(landingPageSlug("/a/b")).toBeNull();
  });

  it("from читается из адреса главной", () => {
    expect(readLandingFrom("?from=blog-kak-rabotaet")).toBe(
      "blog-kak-rabotaet",
    );
    expect(readLandingFrom("?utm_source=yandex&from=blog")).toBe("blog");
  });

  it("ссылка из блога прокручивает главную к форме и сохраняет источник", () => {
    const page = landingPageSlug("blog-kak-rabotaet");
    const href = landingLaunchHref(page);
    expect(href).toBe("/?from=blog-kak-rabotaet#zayavka");
    expect(readLandingFrom(new URL(href, "https://nyambot.ru").search)).toBe(
      page,
    );
    expect(landingLaunchHref(null)).toBe("/#zayavka");
  });

  it("кривое или пустое from — без страницы", () => {
    expect(readLandingFrom("")).toBeNull();
    expect(readLandingFrom("?from=")).toBeNull();
    expect(readLandingFrom("?from=<script>")).toBeNull();
    expect(readLandingFrom("?from=" + "a".repeat(60))).toBeNull();
  });
});
