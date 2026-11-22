import type { Metadata } from "next";
import { BRAND_CONFIG } from "@/config/brand.config";

/**
 * Мета-теги главной страницы. Живут отдельно от layout, потому что тем же
 * набором пользуются юридические страницы: Next заменяет блок `openGraph`
 * целиком, а не по полям, — переопределяя заголовок, страница обязана
 * заново перечислить картинку и остальное, иначе превью ссылки опустеет.
 *
 * Заголовок и описание держим в пределах того, что показывают выдачи:
 * title ≈ 70 символов, description ≈ 230 — длинный текст всё равно
 * обрезается, а обрезанный теряет УТП в середине.
 *
 * 🔴 Правила текста, выведенные из разбора выдачи (22.08.2026):
 * — про еду сказано ДО тире: в выдаче картинки нет, предмет называет заголовок;
 * — приложение для сотрудников идёт ПЕРЕД кассами: обратный порядок читается
 *   тем, у кого кассы нет, как список требований к нему;
 * — «Телеграм» кириллицей и БЕЗ склонения — всегда «Телеграм», не
 *   «Телеграма»/«Телеграме»: так пишет сам ресторатор, и Яндекс
 *   подсвечивает совпадение в выдаче;
 * — `keywords` не задаём: ни Яндекс, ни Google их не учитывают.
 */
export const SEO_CONFIG = {
  title: "Заказы для кафе и ресторанов в MAX и Телеграм — Нямбот",
  description:
    "Нямбот — приём заказов на доставку, самовывоз и со стола по QR. Гости заказывают в MAX или Телеграм, ресторан получает заказы в одной системе. Настроим и запустим бесплатно.",
  ogImage: "/images/og-cover.png",
  ogImageAlt:
    "Нямбот — заказы в MAX и Телеграм. Витрина Нямбота на экране телефона",
  ogImageWidth: 1200,
  ogImageHeight: 630,
} as const;

type IPageMetadataParams = {
  /** Полный заголовок страницы — подставляется как есть, без шаблона layout. */
  title: string;
  description: string;
  /** Путь от корня сайта: "/" для главной, "/legal/offer" для документа. */
  path: string;
};

/**
 * Собирает адрес страницы вместе с превью ссылки. Нужен потому, что Next
 * заменяет блоки `openGraph` и `twitter` целиком: страница, объявившая свой
 * заголовок, обязана заново перечислить картинку и остальные поля — иначе
 * они просто пропадут из разметки.
 */
export const createPageMetadata = ({
  title,
  description,
  path,
}: IPageMetadataParams): Metadata => ({
  title: { absolute: title },
  description,
  alternates: { canonical: path },
  openGraph: {
    siteName: BRAND_CONFIG.siteName,
    type: "website",
    locale: "ru_RU",
    url: path,
    title,
    description,
    images: [
      {
        url: SEO_CONFIG.ogImage,
        width: SEO_CONFIG.ogImageWidth,
        height: SEO_CONFIG.ogImageHeight,
        alt: SEO_CONFIG.ogImageAlt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [SEO_CONFIG.ogImage],
  },
});
