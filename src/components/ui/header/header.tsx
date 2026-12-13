"use client";

import Link from "next/link";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Flex, Typography } from "antd";
import { Logo } from "@/components/common/logo/logo";
import { LanguageSwitcher } from "@/components/ui/language-switcher/language-switcher";
import { useLandingStore } from "@/store/use-landing.store";
import { LINKS } from "@/config/links.config";
import { reachGoal } from "@/config/metrika";
import {
  getSkolkovoLogo,
  getSkolkovoLogoSize,
  SKOLKOVO_LOGO_KIND,
} from "@/config/skolkovo.config";
import styles from "./header.module.css";

const { Text } = Typography;
const MOBILE_MENU_ID = "main-mobile-menu";

/** Показы секций отмечает SectionViewTracker. */
const NAV_ITEMS = [
  { labelKey: "nav.pricing", href: "#pricing" },
  { labelKey: "nav.blog", href: LINKS.pages.blog },
  { labelKey: "nav.faq", href: "#faq" },
  { labelKey: "nav.launch", href: LINKS.anchors.launch },
] as const;

const trackLaunchClick = (href: string) => {
  if (href === LINKS.anchors.launch) {
    reachGoal("click_trial", { to: "zapusk", from: "header" });
  }
};

export function Header() {
  const { t, i18n } = useTranslation("landing");
  const { isMobileMenuOpen, openMobileMenu, closeMobileMenu } =
    useLandingStore();
  const skolkovoLogo = getSkolkovoLogo(
    i18n.language,
    SKOLKOVO_LOGO_KIND.HORIZONTAL,
  );

  return (
    <header className={styles.header}>
      <Flex align="center" gap={32} className={styles.inner}>
        <Link href="/" className={styles.logoLink}>
          <Logo size="md" />
        </Link>

        {/* Desktop nav */}
        <Flex align="center" gap={4} className={styles.nav}>
          {NAV_ITEMS.map((item) => {
            const NavLink = item.href.startsWith("#") ? "a" : Link;
            return (
              <NavLink
                key={item.href}
                href={item.href}
                className={styles.navLink}
                onClick={() => trackLaunchClick(item.href)}
              >
                <Text style={{ fontSize: 14, fontWeight: 500 }}>
                  {t(item.labelKey)}
                </Text>
              </NavLink>
            );
          })}
        </Flex>

        <Flex align="center" gap={8} className={styles.actions}>
          <Button
            type="text"
            href={LINKS.docs}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.docsBtn}
          >
            {t("nav.docs")}
          </Button>
          <Button
            type="primary"
            href={LINKS.crm}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.ctaBtn}
            size="middle"
            onClick={() => reachGoal("click_crm_login")}
          >
            {/* Короткое «CRM»: рядом со знаком Фонда кнопка «Открыть CRM» была
                с ним одной длины, и два блока сливались в один. В бургер-меню
                кнопка растянута на всю ширину — там остаётся полный текст */}
            {t("nav.crm")}
          </Button>

          {/* Переключатель языка стоит между кнопкой CRM и знаком Фонда
              намеренно: оранжевая кнопка и зелёный логотип вплотную сливались
              в одно цветное пятно, а плашка языка разбивает их нейтральным */}
          <LanguageSwitcher />

          {/* Статус участника «Сколково» — у правого края, максимально далеко от
              логотипа Нямбота: рядом с ним два знака читались как один составной
              бренд. Высота 34 px — минимум по Коммуникационному пакету Фонда,
              уменьшать нельзя, поэтому на телефонах знак показан внизу hero */}
          <a
            href={LINKS.skolkovo}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.skolkovoLink}
            aria-label={t("skolkovo.alt")}
          >
            <Image
              src={skolkovoLogo.src}
              alt={t("skolkovo.alt")}
              {...getSkolkovoLogoSize(skolkovoLogo, 34)}
              className={styles.skolkovoLogo}
              priority
            />
          </a>
        </Flex>

        {/* Mobile burger */}
        <button
          className={styles.burger}
          onClick={isMobileMenuOpen ? closeMobileMenu : openMobileMenu}
          aria-label="Меню"
          aria-expanded={isMobileMenuOpen}
          aria-controls={MOBILE_MENU_ID}
        >
          <span
            className={`${styles.burgerLine} ${isMobileMenuOpen ? styles.open : ""}`}
          />
          <span
            className={`${styles.burgerLine} ${isMobileMenuOpen ? styles.open : ""}`}
          />
          <span
            className={`${styles.burgerLine} ${isMobileMenuOpen ? styles.open : ""}`}
          />
        </button>
      </Flex>

      {/* Mobile menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id={MOBILE_MENU_ID}
            className={styles.mobileMenu}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.2 }}
          >
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={styles.mobileNavLink}
                onClick={() => {
                  trackLaunchClick(item.href);
                  closeMobileMenu();
                }}
              >
                <Text style={{ fontSize: 16, fontWeight: 500 }}>
                  {t(item.labelKey)}
                </Text>
              </a>
            ))}
            <a
              href={LINKS.docs}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mobileNavLink}
              onClick={closeMobileMenu}
            >
              <Text style={{ fontSize: 16, fontWeight: 500 }}>
                {t("nav.docs")}
              </Text>
            </a>
            <Button
              type="primary"
              href={LINKS.crm}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mobileCtaBtn}
              block
              size="large"
              onClick={() => reachGoal("click_crm_login")}
            >
              {t("nav.openCrm")}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
