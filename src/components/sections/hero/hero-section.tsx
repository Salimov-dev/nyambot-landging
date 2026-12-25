"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { Button, Flex, Typography } from "antd";
import { PhoneMockup } from "@/components/ui/phone-mockup/phone-mockup";
import { LINKS } from "@/config/links.config";
import { ANNUAL_PRICING_PLAN } from "@/config/pricing.config";
import { reachGoal } from "@/config/metrika";
import { theme } from "@/config/theme";
import {
  getSkolkovoLogo,
  getSkolkovoLogoSize,
  SKOLKOVO_LOGO_KIND,
} from "@/config/skolkovo.config";
import { QrCodeIcon } from "@/components/ui/icons/icons";
import { MaxIcon } from "@/components/ui/messenger-icons/max-icon";
import { TelegramIcon } from "@/components/ui/messenger-icons/telegram-icon";
import { TypedAccent, splitAccent } from "./typed-accent";
import styles from "./hero-section.module.css";

const { Title, Text } = Typography;

export function HeroSection() {
  const { t, i18n } = useTranslation("landing");
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleParts = splitAccent(t("hero.title"));
  const skolkovoLogo = getSkolkovoLogo(
    i18n.language,
    SKOLKOVO_LOGO_KIND.HORIZONTAL,
  );

  useEffect(() => {
    function alignSection() {
      const target = document.getElementById(window.location.hash.slice(1));
      if (target)
        target.scrollIntoView({ block: "start", behavior: "instant" });
    }

    let active = true;
    if (window.location.hash && window.location.hash !== LINKS.anchors.launch) {
      void document.fonts.ready.then(() => {
        if (active) alignSection();
      });
    }
    window.addEventListener("hashchange", alignSection);
    return () => {
      active = false;
      window.removeEventListener("hashchange", alignSection);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          void video.play();
        } else {
          video.pause();
        }
      },
      { threshold: 0.3 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="hero" className={styles.section}>
      {/* Glow фон */}
      <div className={styles.glow} />

      <div className={styles.inner}>
        <Flex
          align="center"
          justify="space-between"
          gap={48}
          className={styles.content}
        >
          {/* Левая колонка — текст */}
          {/* 🔴 Первый экран НЕ анимируется. Варианты framer-motion писали
              в разметку opacity: 0, и заголовок с кнопками проявлялись только
              после загрузки бандла: платный клик из РСЯ упирался в пустой
              экран, а LCP отсчитывался от конца анимации. Секции ниже сгиба
              анимацию сохранили — на LCP они не влияют. */}
          <div className={styles.textCol}>
            {/* Надзаголовочной пилюли нет: она повторяла «бот на всю сеть» из
                заголовка, а вместе с пилюлей триала зажимала блок в две рамки.
                «Для одной точки и для сети» не потеряно — оно открывает
                подзаголовок, чтобы одиночная точка не решила, что сервис не про неё */}
            <div>
              <Title
                level={1}
                className={styles.title}
                lang={i18n.resolvedLanguage ?? i18n.language}
              >
                {titleParts ? (
                  <>
                    <span
                      dangerouslySetInnerHTML={{ __html: titleParts.before }}
                    />
                    <TypedAccent text={titleParts.accent} />
                    <span
                      dangerouslySetInnerHTML={{ __html: titleParts.after }}
                    />
                  </>
                ) : (
                  <span dangerouslySetInnerHTML={{ __html: t("hero.title") }} />
                )}
              </Title>
            </div>

            {/* Первый экран несёт одну мысль. Перечень интеграций отсюда убран:
                ресторатору без кассы он читался как список требований к нему —
                интеграции живут в своей секции с пометкой «по желанию» */}
            <div>
              <Text className={styles.subtitle}>{t("hero.subtitle")}</Text>
              {/* QR на столе — главное УТП зала: своей строкой, а не хвостом
                  абзаца, где оно терялось (Руслан 24.10.2026) */}
              <p className={styles.hallLine}>
                <QrCodeIcon size={20} />
                {t("hero.hall")}
              </p>
            </div>

            {/* Одна строка трёх коротких действий: заявка, демо в MAX, демо в Телеграм
                (решение Руслана 25.12.2026). «Настрою сам» с сайта убрана 17.10.2026 —
                саморегистрация в СРМ закрыта */}
            <div>
              <Flex className={styles.ctaRow}>
                <Button
                  type="primary"
                  href={LINKS.anchors.launch}
                  className={styles.ctaMainBtn}
                  onClick={() => reachGoal("click_trial", { to: "zapusk" })}
                >
                  {t("hero.ctaShort")}
                </Button>
                <Button
                  type="default"
                  href={LINKS.demo.fromLanding.max}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<MaxIcon size={18} />}
                  className={styles.ctaDemoBtn}
                  onClick={() => reachGoal("click_max_demo")}
                >
                  {t("hero.demoShortMax")}
                </Button>
                <Button
                  type="default"
                  href={LINKS.demo.fromLanding.telegram}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<TelegramIcon size={18} />}
                  className={styles.ctaDemoBtn}
                  onClick={() => reachGoal("click_tg_bot")}
                >
                  {t("hero.demoShortTg")}
                </Button>
              </Flex>
              <p className={styles.priceLine}>
                <a href={LINKS.anchors.pricing} className={styles.priceLink}>
                  {t("hero.priceNote", {
                    annual: ANNUAL_PRICING_PLAN.pricePerMonth.toLocaleString(
                      i18n.language,
                    ),
                    defaultValue: t("nav.pricing"),
                  })}
                  <span className={styles.noCommission}>
                    {t("hero.noCommission")}
                    <span aria-hidden="true"> →</span>
                  </span>
                </a>
              </p>
              <nav
                className={styles.scenarioNav}
                lang={i18n.resolvedLanguage ?? i18n.language}
                aria-label={t("hero.scenarios", {
                  defaultValue: "Product sections",
                })}
              >
                <a href={LINKS.anchors.hall} className={styles.scenarioLink}>
                  {t("hero.menu", { defaultValue: "QR" })}
                  <span aria-hidden="true">↓</span>
                </a>
                <a
                  href={LINKS.anchors.integrations}
                  className={styles.scenarioLink}
                >
                  {t("hero.cash", { defaultValue: "iiko / R-Keeper" })}
                  <span aria-hidden="true">↓</span>
                </a>
                <a
                  href={LINKS.anchors.delivery}
                  className={styles.scenarioLink}
                >
                  {t("hero.delivery", { defaultValue: "Delivery" })}
                  <span aria-hidden="true">↓</span>
                </a>
              </nav>
            </div>

            {/* Знак участника «Сколково» живёт в шапке, но на телефонах он
                    туда не помещается рядом с бургером — там показываем его
                    здесь, чтобы статус не пропал с первого экрана */}
            <a
              href={LINKS.skolkovo}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.skolkovoLink}
              aria-label={t("skolkovo.alt")}
            >
              {/* 44 px вместо минимальных 34: этот знак виден только на
                      телефонах, где экран узкий и мелкий логотип теряется */}
              <Image
                src={skolkovoLogo.src}
                alt={t("skolkovo.alt")}
                {...getSkolkovoLogoSize(skolkovoLogo, 44)}
                className={styles.skolkovoLogo}
              />
            </a>
          </div>

          {/* Правая колонка — телефон */}
          <div className={styles.phoneCol}>
            <div className={styles.phoneWrapper}>
              <div className={styles.phoneGlow} />
              <PhoneMockup>
                {/* autoPlay — чтобы ролик стартовал сам, не дожидаясь гидрации:
                    на медленном телефоне скрипт оживает через секунды, и гость
                    листал дальше, видя застывший первый кадр. Наблюдатель выше
                    только ставит на паузу за экраном и возобновляет */}
                <video
                  ref={videoRef}
                  src="/videos/home/hero/order-flow.mp4"
                  poster="/videos/home/hero/order-flow-poster.jpg"
                  className={styles.phoneScreenImage}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                />
              </PhoneMockup>
            </div>
          </div>
        </Flex>
      </div>
    </section>
  );
}
