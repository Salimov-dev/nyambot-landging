"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LINKS } from "@/config/links.config";
import { landingLaunchHref, reachGoal } from "@/config/metrika";
import styles from "./landing-page.module.css";

const CTA_TEXT = {
  /** Одна дорога, как на главной: запуск нашими руками. «Настрою сам» на
   *  регистрацию убрана — саморегистрация в СРМ закрыта (Руслан 17.10.2026). */
  primary: "Запустим за тебя бесплатно",
  /** MAX стоит первым везде в продукте — здесь тоже. */
  demoMax: "Демо в MAX",
  demoTelegram: "Демо в Телеграм",
  /** Отсюда человек уходит смотреть продукт целиком: посадочная отвечает на
   *  один запрос, а тарифы, возможности и вопросы живут на главной. */
  home: "Все возможности Нямбота",
  returnHome: "На главную",
  /** Условия под кнопками — те же, что пилюля первого экрана главной. */
  trial: "Цены открыты · без процента с заказа · QR-код на столах",
} as const;

type IProps = {
  /** Slug страницы («rabota-s-zalom») — в цели и в адрес `/zapusk`; нет — без него. */
  page: string | null;
  localized?: boolean;
  compactHome?: boolean;
  primaryLabel?: string;
  bottom?: boolean;
};

/** Кнопки посадочной страницы: те же цели Метрики, что на главной, плюс
 *  страница — иначе конверсии этих страниц не отличить друг от друга. */
export function LandingPageCta({
  page,
  localized = false,
  compactHome = false,
  primaryLabel,
  bottom = false,
}: IProps) {
  const { t } = useTranslation("landing");
  const pageParam = page ? { page } : {};
  return (
    <div
      className={styles.ctaBlock}
      data-analytics-section={bottom ? "bottom-cta" : undefined}
    >
      <div className={styles.ctaRow}>
        <Link
          href={landingLaunchHref(page)}
          className={styles.primaryBtn}
          onClick={() =>
            reachGoal("click_trial", {
              to: "zapusk",
              placement: bottom ? "bottom" : "intro",
              ...pageParam,
            })
          }
        >
          {primaryLabel ?? (localized ? t("hero.cta") : CTA_TEXT.primary)}
        </Link>
        <a
          href={LINKS.demo.fromLanding.max}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.secondaryBtn}
          onClick={() => reachGoal("click_max_demo", pageParam)}
        >
          {localized ? t("detail.ui.demo_max") : CTA_TEXT.demoMax}
        </a>
        <a
          href={LINKS.demo.fromLanding.telegram}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.secondaryBtn}
          onClick={() => reachGoal("click_tg_bot", pageParam)}
        >
          {localized ? t("detail.ui.demo_telegram") : CTA_TEXT.demoTelegram}
        </a>
        <Link href="/" className={styles.tertiaryBtn}>
          {compactHome && (
            <span className={styles.homeCompact}>
              <span className={styles.tertiaryArrow} aria-hidden="true">
                ←
              </span>
              {localized ? t("detail.ui.home") : CTA_TEXT.returnHome}
            </span>
          )}
          <span className={styles.homeDetails}>
            {localized ? t("detail.ui.home") : CTA_TEXT.home}
            <span className={styles.tertiaryArrow} aria-hidden="true">
              →
            </span>
          </span>
        </Link>
      </div>
      <p className={styles.trial}>
        {localized ? t("hero.trial") : CTA_TEXT.trial}
      </p>
    </div>
  );
}
