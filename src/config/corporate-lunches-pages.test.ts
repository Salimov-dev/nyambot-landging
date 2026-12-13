import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import ruLanding from "../../public/locales/ru/landing.json";

describe("корпоративные обеды на главной", () => {
  it("секция главной стоит непосредственно после работы с залом", () => {
    const home = readFileSync(
      resolve(import.meta.dirname, "../app/page.tsx"),
      "utf8",
    );
    expect(home).toMatch(/<HallSection\s*\/>\s*<CorporateSection\s*\/>/u);
  });

  it("цена модуля подставляется из каталога, доставка сотруднику стоит 0 ₽", () => {
    expect(ruLanding.corporateBlock.price).toContain("{{price}} ₽");
    expect(ruLanding.corporateBlock.points.order.text).toContain("0 ₽");
  });
});
