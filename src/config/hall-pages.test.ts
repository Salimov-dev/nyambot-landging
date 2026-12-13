import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const RU_LOCALE = resolve(
  import.meta.dirname,
  "../../public/locales/ru/landing.json",
);

const collectStrings = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object")
    return Object.values(value).flatMap(collectStrings);
  return [];
};

const sentences = collectStrings(
  JSON.parse(readFileSync(RU_LOCALE, "utf8")),
).flatMap((text) => text.split(/(?<=[.!?;])\s+/u));

describe("«Работа с залом» и модули на главной", () => {
  it("не обещаем блюда к брони и заказ в зале ко времени", () => {
    const hiddenScenarios =
      /блюд\S*\s+к\s+брони|бронь\s+с\s+блюдами|предзаказ\s+(?:блюд\s+)?к\s+брони|в\s+зале\s+ко\s+времени|бизнес-ланч\s+(?:готов|к\s+приходу)|заказ\s+к\s+приходу/iu;
    expect(
      sentences.filter((sentence) => hiddenScenarios.test(sentence)),
    ).toEqual([]);
  });

  it("причину цены «ИИ в чате» не называем", () => {
    const reason = /токен|нейросет|языков\S* модел|GPT|вендор/iu;
    const aiSentences = sentences.filter((sentence) =>
      /(?<!\p{L})ИИ(?!\p{L})/u.test(sentence),
    );
    expect(aiSentences.length).toBeGreaterThan(0);
    expect(aiSentences.filter((sentence) => reason.test(sentence))).toEqual([]);
  });

  it("заказ со стола больше не «пока не принимаем»", () => {
    expect(sentences.join(" ")).not.toMatch(/пока не принимаем/u);
  });

  /* Модули — через выгоду ресторатора, а не оправданием цены и не
     подсказкой «можно и без» (Руслан 24.10.2026) */
  it("о модулях — без «по желанию», «за доплату» и «можно и без модуля»", () => {
    const excuse =
      /по желанию|за доплату|нужно не всем|отдельно от (?:неё|нее|лицензии)\S* не прода|без модуля|работает и без/iu;
    expect(sentences.filter((sentence) => excuse.test(sentence))).toEqual([]);
  });
});
