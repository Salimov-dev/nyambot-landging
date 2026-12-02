"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Button, Flex, Typography } from "antd";
import { PhoneMockup } from "@/components/ui/phone-mockup/phone-mockup";
import { LINKS } from "@/config/links.config";
import { reachGoal } from "@/config/metrika";
import { useHasTranslation } from "@/hooks/use-has-translation.hook";
import { theme } from "@/config/theme";
import {
  getSkolkovoLogo,
  getSkolkovoLogoSize,
  SKOLKOVO_LOGO_KIND,
} from "@/config/skolkovo.config";
import { CheckIcon, QrCodeIcon } from "@/components/ui/icons/icons";
import { TypedAccent, splitAccent } from "./typed-accent";
import { isSolutionVisible } from "@/config/solutions-navigation.config";
import styles from "./hero-section.module.css";

const { Title, Text } = Typography;

const SCENARIOS = [
  {
    id: "messengers",
    href: LINKS.pages.messengers,
    label: "hero.scenarios.messengers",
  },
  {
    id: "ownChannels",
    href: LINKS.pages.ownChannels,
    label: "hero.scenarios.delivery",
  },
  {
    id: "miniapp",
    href: LINKS.pages.miniapp,
    label: "scenarios.pages.miniapp.nav",
  },
  { id: "hall", href: LINKS.pages.hall, label: "hero.scenarios.hall" },
] as const;

export function HeroSection() {
  const { t, i18n } = useTranslation("landing");
  const hasScenarios = useHasTranslation("hero.scenarios.messengers");
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleParts = splitAccent(t("hero.title"));
  const skolkovoLogo = getSkolkovoLogo(
    i18n.language,
    SKOLKOVO_LOGO_KIND.HORIZONTAL,
  );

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
              <Title level={1} className={styles.title}>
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

            {/* Основная дорога — запуск нашими руками на `/zapusk`, вторая
                кнопка — демо (Руслан 11.10.2026: живое демо убеждает раньше
                выбора). «Настрою сам» с сайта убрана 17.10.2026 —
                саморегистрация в СРМ закрыта */}
            <div>
              <Flex gap={12} wrap className={styles.ctaRow}>
                <Button
                  type="primary"
                  size="large"
                  href={LINKS.pages.zapusk}
                  className={styles.primaryBtn}
                  onClick={() => reachGoal("click_trial", { to: "zapusk" })}
                >
                  {t("hero.cta")}
                </Button>
                <Button
                  type="default"
                  size="large"
                  href={LINKS.anchors.tryDemo}
                  className={styles.secondaryBtn}
                  onClick={() => reachGoal("click_features")}
                >
                  {t("hero.ctaSecondary")}
                </Button>
              </Flex>
            </div>

            {hasScenarios ? (
              <nav className={styles.scenarios} aria-label={t("nav.solutions")}>
                {SCENARIOS.filter(({ href }) =>
                  isSolutionVisible(href, i18n.language),
                ).map(({ id, href, label }) => (
                  <Link
                    key={id}
                    href={href}
                    onClick={() =>
                      reachGoal("click_solution", { page: id, from: "hero" })
                    }
                  >
                    {t(label)}
                    <span aria-hidden="true">→</span>
                  </Link>
                ))}
              </nav>
            ) : null}

            <div>
              <Flex gap={10} wrap className={styles.pills}>
                <span className={styles.trialPill}>
                  <CheckIcon size={16} />
                  {t("hero.trial")}
                </span>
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
              </Flex>
            </div>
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
