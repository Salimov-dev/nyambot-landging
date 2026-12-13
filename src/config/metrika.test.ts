import { describe, expect, it } from "vitest";
import { landingLaunchHref, landingPageSlug, readLandingFrom } from "./metrika";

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
