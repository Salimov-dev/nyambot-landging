"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LINKS } from "@/config/links.config";
import styles from "./article-links.module.css";

const ARTICLES = {
  vitrina: [
    ["bot-dlya-dostavki-edy-v-max", "Доставка еды в MAX"],
    ["bot-dlya-dostavki-edy-v-telegram", "Заказы в Телеграм"],
    ["dobavka-i-srednii-chek", "Добавки и средний чек"],
  ],
  hall: [
    ["qr-menyu-dlya-restorana", "Как оценить выгоду от QR-меню"],
    ["zakaz-so-stola-po-qr", "Заказ со стола в кассу"],
  ],
  integrations: [
    ["mini-prilozhenie-iiko", "Заказы в iiko"],
    ["mini-prilozhenie-rkeeper", "Комбо и добавки в R-Keeper"],
    ["online-oplata", "Онлайн-оплата самовывоза"],
  ],
  delivery: [
    ["dostavka-svoi-kurery", "Свои курьеры и Яндекс Доставка"],
    ["svoya-dostavka-bez-komissii", "Экономика доставки"],
  ],
  corporate: [
    ["bot-dlya-zakaza-obedov-v-ofis", "Сколько обедов окупят рейс в офис"],
  ],
  "for-whom": [
    ["bot-dlya-piccerii", "Ужин на компанию в пиццерии"],
    ["bot-dlya-dostavki-sushi-i-rollov", "Доставка роллов"],
    ["bot-dlya-kofeini", "Утренний чек кофейни"],
  ],
} as const;

export function ArticleLinks({ topic }: { topic: keyof typeof ARTICLES }) {
  const { i18n } = useTranslation("landing");
  if (i18n.language.split("-")[0] !== "ru") return null;
  return (
    <div className={styles.links}>
      {ARTICLES[topic].map(([slug, title]) => (
        <Link key={slug} prefetch={false} href={`${LINKS.pages.blog}/${slug}`}>
          {title} <span aria-hidden="true">→</span>
        </Link>
      ))}
    </div>
  );
}
