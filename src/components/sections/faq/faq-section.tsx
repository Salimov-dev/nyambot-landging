"use client";

import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Collapse, Flex, Typography } from "antd";
import type { CollapseProps } from "antd";
import { useScrollAnimation } from "@/hooks/use-scroll-animation.hook";
import { LINKS } from "@/config/links.config";
import { LANDING_EVENT, reachGoal, trackLandingEvent } from "@/config/metrika";
import { theme } from "@/config/theme";
import ruLanding from "../../../../public/locales/ru/landing.json";
import styles from "./faq-section.module.css";

/** Откуда пришла цель Метрики: отличает FAQ от подвала и кнопки связи. */
const GOAL_SOURCE = { from: "faq" } as const;

const { Title, Text } = Typography;

/**
 * 🔴 Вопросы берутся из словаря ЦЕЛИКОМ, а не по списку ключей.
 *
 * Список ключей здесь был забит руками и остановился на девятом вопросе, пока
 * словарь дорос до шестнадцати: семь ответов были написаны, переведены и не
 * показывались никому, хотя разметка отдавала их поисковикам.
 *
 * Главная и разметка FAQPage используют один словарь.
 */
const FAQ_COUNT = (ruLanding.faq.items as unknown[]).length;

export function FaqSection() {
  const { t } = useTranslation("landing");
  const { ref, isInView } = useScrollAnimation();

  const items: CollapseProps["items"] = Array.from(
    { length: FAQ_COUNT },
    (_, i) => `faq.items.${i}`,
  ).map((key, i) => ({
    key: String(i),
    label: (
      <Text
        style={{
          color: theme.colors.textPrimary,
          fontSize: 16,
          fontWeight: 600,
        }}
      >
        {t(`${key}.question`)}
      </Text>
    ),
    children: (
      <Text
        style={{
          color: theme.colors.textSecondary,
          fontSize: 15,
          lineHeight: 1.7,
        }}
      >
        {t(`${key}.answer`)}
      </Text>
    ),
  }));

  return (
    <section id="faq" className={styles.section}>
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
            {t("faq.label")}
          </Text>
          <Title
            level={2}
            style={{
              color: theme.colors.textPrimary,
              fontSize: "clamp(28px, 4vw, 44px)",
              fontWeight: 800,
              margin: "12px 0 0",
            }}
          >
            {t("faq.title")}
          </Title>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
          className={styles.collapseWrapper}
        >
          <Collapse
            items={items}
            accordion
            ghost
            expandIconPlacement="end"
            className={styles.collapse}
            onChange={([question]) => {
              if (question)
                trackLandingEvent(LANDING_EVENT.ACTION, {
                  faq_open: String(question),
                });
            }}
          />
        </motion.div>

        {/* Support CTA */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Flex
            justify="center"
            align="center"
            gap={8}
            className={styles.supportHint}
          >
            <Text style={{ color: theme.colors.textTertiary, fontSize: 14 }}>
              {t("faq.notFound")}
            </Text>
            <Flex align="center" justify="center" gap={8} wrap>
              <Text style={{ color: theme.colors.textTertiary, fontSize: 14 }}>
                {t("faq.askSupport")}
              </Text>
              {/* MAX раньше Телеграма — правило продукта */}
              <a
                href={LINKS.support.max}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.supportLink}
                onClick={() => reachGoal("click_max_support", GOAL_SOURCE)}
              >
                {t("contactWidget.max")}
              </a>
              <a
                href={LINKS.support.telegram}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.supportLink}
                onClick={() => reachGoal("click_tg_support", GOAL_SOURCE)}
              >
                {t("contactWidget.telegram")}
              </a>
            </Flex>
          </Flex>
        </motion.div>
      </div>
    </section>
  );
}
