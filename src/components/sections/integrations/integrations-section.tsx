"use client";

import { ArticleLinks } from "../article-links";

import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import Image from "next/image";
import { Button, Typography } from "antd";
import { useScrollAnimation } from "@/hooks/use-scroll-animation.hook";
import { theme } from "@/config/theme";
import { LINKS } from "@/config/links.config";
import { CheckIcon } from "@/components/ui/icons/icons";
import {
  StepVideo,
  playVideoFrom,
} from "@/components/ui/step-video/step-video";
import styles from "./integrations-section.module.css";
import { INTEGRATIONS_VIDEO, VideoCash } from "./integrations-video.config";

const { Title, Text } = Typography;

const VIDEO_CASHES: ReadonlySet<string> = new Set(Object.values(VideoCash));
const isVideoCash = (id: string): id is VideoCash => VIDEO_CASHES.has(id);

/** 🔴 Подписи ролей под логотипами сняты 14.09.2026: «интеграция с кассой» под
 *  логотипом iiko ничего не добавляет — логотип и так узнаётся, — зато делает
 *  колонки разной высоты, и ряд карточек разъезжается по вертикали. */
const LOGOS = [
  { id: "iiko", src: "/images/integrations/iiko.png" },
  { id: "rkeeper", src: "/images/integrations/r-keeper.png" },
  { id: "rkDelivery", src: "/images/integrations/rk-delivery-card.png" },
  // Логотип ЮKassa ведёт на регистрацию магазина по реферальной ссылке
  // Нямбота (Руслан 23.10.2026)
  {
    id: "yookassa",
    src: "/images/integrations/ukassa.png",
    href: LINKS.yookassaReferral,
  },
  { id: "yandexPay", src: "/images/integrations/y-pay.png" },
  { id: "yandexDelivery", src: "/images/integrations/y-delivery.png" },
] as const;

export function IntegrationsSection() {
  const { t } = useTranslation("landing");
  const { ref, isInView } = useScrollAnimation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeCash, setActiveCash] = useState<VideoCash | null>(
    VideoCash.iiko,
  );
  const onCashChange = useCallback(
    (cash: VideoCash | null) => setActiveCash(cash),
    [],
  );

  return (
    <section
      id={LINKS.anchors.integrations.slice(1)}
      className={styles.section}
    >
      <div className={styles.inner}>
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 32 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className={styles.header}
        >
          <Text
            style={{
              color: theme.colors.accent,
              fontSize: 14,
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            {t("integrations.label")}
          </Text>
          <Title
            level={2}
            className={styles.title}
            style={{
              color: theme.colors.textPrimary,
              fontSize: "clamp(24px, 3.5vw, 38px)",
              fontWeight: 800,
              margin: "12px 0 0",
            }}
          >
            {t("integrations.title")}
          </Title>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontSize: 16,
              lineHeight: 1.6,
              display: "block",
              marginTop: 12,
            }}
          >
            {t("integrations.subtitle")}
          </Text>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className={styles.logos}
        >
          {LOGOS.map((logo) => {
            const image = (
              <Image
                src={logo.src}
                alt={t(`integrations.items.${logo.id}`)}
                width={940}
                height={404}
                sizes="200px"
                className={styles.logoImage}
              />
            );
            // Логотип кассы из ролика подсвечен, пока идёт её часть; нажатие —
            // переход к ней
            const cash = isVideoCash(logo.id) ? logo.id : null;
            return (
              <div key={logo.id} className={styles.logoItem}>
                {cash ? (
                  <button
                    type="button"
                    className={`${styles.logoCard} ${styles.logoButton} ${
                      activeCash === cash ? styles.logoCardActive : ""
                    }`}
                    aria-pressed={activeCash === cash}
                    onClick={() =>
                      playVideoFrom(
                        videoRef.current,
                        INTEGRATIONS_VIDEO.start[cash],
                      )
                    }
                  >
                    {image}
                  </button>
                ) : "href" in logo ? (
                  <a
                    href={logo.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${styles.logoCard} ${styles.logoLink}`}
                  >
                    {image}
                  </a>
                ) : (
                  <div className={styles.logoCard}>{image}</div>
                )}
              </div>
            );
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.12 }}
        >
          <StepVideo
            src={INTEGRATIONS_VIDEO.src}
            poster={INTEGRATIONS_VIDEO.poster}
            steps={INTEGRATIONS_VIDEO.steps}
            videoRef={videoRef}
            onGroupChange={onCashChange}
            className={styles.videoWrap}
          />
        </motion.div>

        <div className={styles.cashDetails}>
          {[VideoCash.iiko, VideoCash.rkeeper].map((cash) => (
            <article key={cash} id={cash} className={styles.cashCard}>
              <Title level={3}>{t(`integrations.items.${cash}`)}</Title>
              <p>
                {t(`integrations.connection.${cash}.details`, {
                  defaultValue: "",
                })}
              </p>
              <Button type="primary" href={LINKS.anchors.launch}>
                {t(`integrations.connection.${cash}.action`, {
                  defaultValue: t("nav.launch"),
                })}
              </Button>
            </article>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className={styles.noPosRow}
        >
          <span className={styles.noPos}>
            <CheckIcon size={16} />
            {t("integrations.noPos")}
          </span>
        </motion.div>
        <ArticleLinks topic="integrations" />
      </div>
    </section>
  );
}
