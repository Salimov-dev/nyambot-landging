"use client";

import { useTranslation } from "react-i18next";
import { typograph } from "@/lib/typography/typograph";
import {
  isPhoneVisual,
  type ILandingPageContent,
} from "@/config/landing-pages.config";
import { LinkedText } from "./linked-text";
import { PageVisual } from "./page-visual";
import { LandingBlock } from "./landing-block";
import { HomeSections } from "./home-sections";
import { FreeReviewSection } from "@/components/sections/free-review/free-review-section";
import { DemoQrBlock } from "@/components/sections/try-demo/demo-qr-block";
import { landingPageSlug } from "@/config/metrika";
import { LandingPageCta } from "./landing-page-cta";
import { LandingPageShell } from "./landing-page-shell";
import {
  LOCALIZED_LANDING_PATHS,
  type LandingPageTranslation,
} from "@/config/landing-page-locales";
import { hasOwnTranslation } from "@/hooks/use-has-translation.hook";
import {
  LANDING_SCENARIOS,
  SCENARIO_ID,
  type ScenarioCopy,
} from "@/config/landing-scenarios.config";
import { ShortsSection } from "@/components/sections/shorts/shorts-section";
import { LandingScenario } from "./landing-scenario";
import scenarioStyles from "./landing-scenario.module.css";
import styles from "./landing-page.module.css";

const PAGE_TEXT = {
  notNeededTitle: "Не нужно",
  guideTitle: "Как это настроить",
  faqTitle: "Частые вопросы",
} as const;

type IProps = {
  content: ILandingPageContent;
};

/**
 * Посадочная страница под поисковый запрос.
 *
 * Вёрстка своя, без компонентов Ant: у страницы одна задача — быстро
 * показаться человеку из выдачи, а стили Ant приезжают вместе с JS. Шапка и
 * подвал — общий каркас `LandingPageShell`.
 */
export function LandingPage({ content: source }: IProps) {
  const { t, i18n } = useTranslation("landing");
  const page = landingPageSlug(source.path);
  const languageSwitcher = LOCALIZED_LANDING_PATHS.some(
    (path) => path === source.path,
  );
  const translationKey = `detail.pages.${page}`;
  const copy = hasOwnTranslation(i18n, `${translationKey}.heading`)
    ? (t(translationKey, { returnObjects: true }) as LandingPageTranslation)
    : null;
  const scenario = LANDING_SCENARIOS[source.path];
  const scenarioKey = scenario?.key;
  const scenarioLanguage = copy ? "en" : "ru";
  const scenarioCopy = scenario
    ? (t(`scenarios.pages.${scenario.key}`, {
        returnObjects: true,
        lng: scenarioLanguage,
      }) as ScenarioCopy)
    : undefined;
  const content = copy
    ? {
        ...source,
        label: copy.label,
        heading: copy.heading,
        lead: copy.lead,
        blocks: source.blocks.map((block) => {
          const translated =
            block.scene && Object.hasOwn(copy.blocks, block.scene)
              ? copy.blocks[block.scene]
              : undefined;
          if (!translated) return block;
          return {
            ...block,
            title: translated.title,
            text: translated.text,
            points: undefined,
            link: block.link && {
              ...block.link,
              label: translated.link ?? t("detail.ui.more"),
            },
          };
        }),
        notNeeded: undefined,
        faq: copy.faq,
        guide: { ...source.guide, label: copy.guide },
      }
    : source;
  /* Разметка вопросов — за расширенным сниппетом в выдаче. Берётся из тех же
     текстов, что видит человек: расхождение поисковики считают обманом. */
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  const phoneVisual = content.visual && isPhoneVisual(content.visual);

  return (
    <LandingPageShell
      languageSwitcher={languageSwitcher}
      blogLabel={scenario ? t("nav.blog") : undefined}
      lang={copy ? i18n.resolvedLanguage : undefined}
      translation={
        copy
          ? {
              home: t("detail.ui.home"),
              rights: t("footer.allRights"),
              legal: t("footer.offer"),
            }
          : undefined
      }
    >
      <main className={styles.main}>
        {/* Живой первый экран (Руслан 06.10.2026): телефон — рядом с
            заголовком, широкий ролик — под кнопками */}
        <div
          className={phoneVisual ? styles.intro : undefined}
          data-analytics-section="intro"
        >
          <div>
            <span className={styles.label}>{content.label}</span>
            <h1 className={styles.heading}>{typograph(content.heading)}</h1>
            <p className={styles.lead}>{typograph(content.lead)}</p>

            <LandingPageCta
              page={page}
              localized={Boolean(copy)}
              compactHome={languageSwitcher}
              primaryLabel={
                scenarioKey === "orders" || scenarioKey === "delivery"
                  ? t(`launchByPage.${scenarioKey}`)
                  : undefined
              }
            />
            {scenario ? (
              <a className={scenarioStyles.jump} href={`#${SCENARIO_ID}`}>
                {t("scenarios.jump", { lng: scenarioLanguage })}
              </a>
            ) : null}
          </div>
          {phoneVisual && content.visual ? (
            <PageVisual visual={content.visual} />
          ) : null}
        </div>

        {content.visual && !phoneVisual ? (
          <PageVisual visual={content.visual} />
        ) : null}

        {/* Страницы про общий QR-код и брендирование показывают сам код:
            навести телефон убедительнее любого описания */}
        {content.demoQr ? <DemoQrBlock showMore={false} inPage /> : null}

        {scenario && scenarioCopy ? (
          <LandingScenario
            copy={scenarioCopy}
            related={scenario.related}
            article={scenario.article}
            page={page}
            language={scenarioLanguage}
          />
        ) : null}

        <div className={styles.blocks}>
          {content.blocks.map((block, index) => (
            <LandingBlock
              key={block.title}
              block={block}
              index={index}
              page={page}
              modulePriceLabels={
                copy
                  ? {
                      perMonth: t("pricing.modules.perMonth"),
                      term: t("pricing.modules.term"),
                    }
                  : undefined
              }
            />
          ))}
        </div>

        {content.notNeeded ? (
          <section className={styles.notNeeded}>
            <h2 className={styles.sectionTitle}>{PAGE_TEXT.notNeededTitle}</h2>
            <ul className={styles.notNeededList}>
              {content.notNeeded.map((item) => (
                <li key={item} className={styles.notNeededItem}>
                  {typograph(item)}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>

      {content.homeSections?.length ? (
        <HomeSections sections={content.homeSections} />
      ) : null}

      {scenario ? (
        <ShortsSection selection={scenario.shorts} page={page ?? undefined} />
      ) : null}

      <div className={`${styles.main} ${styles.mainTail}`}>
        {/* Бесплатный запуск — на каждой посадочной, как на главной: страница
            отвечает на запрос, а блок даёт следующий шаг (28.09.2026) */}
        <FreeReviewSection embedded page={page} />

        <section className={styles.faq} data-analytics-section="faq">
          <h2 className={styles.sectionTitle}>
            {copy ? t("detail.ui.faq") : PAGE_TEXT.faqTitle}
          </h2>
          <div className={styles.faqList}>
            {content.faq.map((item) => (
              <div key={item.question} className={styles.faqItem}>
                <h3 className={styles.faqQuestion}>
                  {typograph(item.question)}
                </h3>
                <p className={styles.faqAnswer}>
                  <LinkedText text={item.answer} />
                </p>
              </div>
            ))}
          </div>
        </section>

        <a
          href={content.guide.href}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.guideCard}
        >
          <span className={styles.guideLabel}>
            {copy ? t("detail.ui.guide") : PAGE_TEXT.guideTitle}
          </span>
          <span className={styles.guideText}>
            {typograph(content.guide.label)}
          </span>
          <span className={styles.guideArrow} aria-hidden="true">
            →
          </span>
        </a>

        <LandingPageCta page={page} localized={Boolean(copy)} bottom />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </LandingPageShell>
  );
}
