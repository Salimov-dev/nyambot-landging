import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { BRAND_CONFIG } from "@/config/brand.config";
import { LINKS } from "@/config/links.config";
import { StructuredData } from "@/components/common/structured-data/structured-data";
import { LanguageSwitcher } from "@/components/ui/language-switcher/language-switcher";
import styles from "./landing-page.module.css";

const SHELL_TEXT = {
  home: "На главную",
  legal: "Публичная оферта",
  rights: "Все права защищены",
} as const;

/**
 * Каркас отдельной страницы лендинга: свечение, шапка с возвратом на главную
 * и подвал. Общий у посадочных под запросы и у страницы заявки `/zapusk` —
 * страница должна читаться как часть сайта, а не как отдельный документ.
 *
 * Шапка своя, а не главная: у главной пункты меню — якоря вида «#pricing», и
 * на отдельной странице они вели бы в никуда.
 */
export function LandingPageShell({
  children,
  wide = false,
  languageSwitcher = false,
  translation = SHELL_TEXT,
  blogLabel,
  frameClassName,
  lang,
}: {
  children: ReactNode;
  /** Шире обычной посадочной: страница с формой рядом с текстом. */
  wide?: boolean;
  languageSwitcher?: boolean;
  translation?: { home: string; rights: string; legal: string };
  blogLabel?: string;
  frameClassName?: string;
  lang?: string;
}) {
  return (
    <div
      className={wide ? `${styles.page} ${styles.pageWide}` : styles.page}
      lang={lang}
    >
      <StructuredData />
      <div className={styles.glow} />

      <header
        className={[styles.header, frameClassName].filter(Boolean).join(" ")}
      >
        <Link href="/" className={styles.logo}>
          {frameClassName ? (
            <Image src={BRAND_CONFIG.logoFile} alt="" width={28} height={28} />
          ) : null}
          {BRAND_CONFIG.name}
        </Link>
        {/* Возврат на главную — кнопка со стрелкой, а не слово в углу:
            словом «Главная» его не замечали */}
        <div
          className={
            languageSwitcher || blogLabel ? styles.headerActions : undefined
          }
        >
          {blogLabel ? (
            <Link href={LINKS.pages.blog} className={styles.blogLink}>
              {blogLabel}
            </Link>
          ) : null}
          <Link href="/" className={styles.homeLink}>
            <span aria-hidden="true">←</span> {translation.home}
          </Link>
          {languageSwitcher ? <LanguageSwitcher /> : null}
        </div>
      </header>

      {children}

      <footer
        className={[styles.footer, frameClassName].filter(Boolean).join(" ")}
      >
        <span>
          © {new Date().getFullYear()} {BRAND_CONFIG.name} ·{" "}
          {translation.rights}
        </span>
        <Link href={LINKS.legal.offer} className={styles.footerLink}>
          {translation.legal}
        </Link>
      </footer>
    </div>
  );
}
