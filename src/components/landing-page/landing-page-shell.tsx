import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { BRAND_CONFIG } from "@/config/brand.config";
import { LINKS } from "@/config/links.config";
import { StructuredData } from "@/components/common/structured-data/structured-data";
import styles from "./landing-page.module.css";

const SHELL_TEXT = {
  home: "На главную",
  legal: "Публичная оферта",
  rights: "Все права защищены",
} as const;

/** Общий каркас страниц блога с возвратом на главную. */
export function LandingPageShell({
  children,
  frameClassName,
  lang,
}: {
  children: ReactNode;
  frameClassName?: string;
  lang?: string;
}) {
  return (
    <div className={styles.page} lang={lang}>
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
        <Link href="/" className={styles.homeLink}>
          <span aria-hidden="true">←</span> {SHELL_TEXT.home}
        </Link>
      </header>

      {children}

      <footer
        className={[styles.footer, frameClassName].filter(Boolean).join(" ")}
      >
        <span>
          © {new Date().getFullYear()} {BRAND_CONFIG.name} · {SHELL_TEXT.rights}
        </span>
        <Link href={LINKS.legal.offer} className={styles.footerLink}>
          {SHELL_TEXT.legal}
        </Link>
      </footer>
    </div>
  );
}
