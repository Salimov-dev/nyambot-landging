import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LINKS } from "@/config/links.config";
import { LANDING_EVENT, trackLandingEvent } from "@/config/metrika";
import {
  SCENARIO_ID,
  type ScenarioCopy,
} from "@/config/landing-scenarios.config";
import { typograph } from "@/lib/typography/typograph";
import styles from "./landing-scenario.module.css";

const CALCULATOR_DEFAULTS = {
  turnover: "300000",
  commission: "25",
  aggregatorExtras: "0",
  delivery: "30000",
  operating: "12000",
};

const CALCULATOR_FIELDS = [
  "turnover",
  "commission",
  "aggregatorExtras",
  "delivery",
  "operating",
] as const;

function numericInput(value: string) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : 0;
}

function ChannelCalculator({ language }: { language: "ru" | "en" }) {
  const { t, i18n } = useTranslation("landing", {
    keyPrefix: "scenarios.calculator",
    lng: language,
  });
  const [values, setValues] = useState(CALCULATOR_DEFAULTS);
  const edited = useRef(false);
  const commission = Math.min(100, numericInput(values.commission));
  const aggregator =
    (numericInput(values.turnover) * commission) / 100 +
    numericInput(values.aggregatorExtras);
  const direct = numericInput(values.delivery) + numericInput(values.operating);
  const format = new Intl.NumberFormat(i18n.resolvedLanguage, {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });

  return (
    <div className={styles.calculator} data-analytics-section="calculator">
      <h3>{t("title")}</h3>
      <p>{t("intro")}</p>
      <div className={styles.inputs}>
        {CALCULATOR_FIELDS.map((field) => (
          <label key={field}>
            {t(field)}
            <input
              type="number"
              min={0}
              max={field === "commission" ? 100 : undefined}
              inputMode="decimal"
              step="any"
              value={values[field]}
              onChange={({ currentTarget }) => {
                if (!edited.current) {
                  edited.current = true;
                  trackLandingEvent(LANDING_EVENT.ACTION, "calculator_edit");
                }
                const { value } = currentTarget;
                setValues((previous) => ({ ...previous, [field]: value }));
              }}
            />
          </label>
        ))}
      </div>
      <dl className={styles.results} aria-live="polite">
        {(
          [
            ["aggregator", aggregator],
            ["direct", direct],
            ["difference", aggregator - direct],
          ] as const
        ).map(([key, result]) => (
          <div key={key}>
            <dt>{t(key)}</dt>
            <dd>{format.format(result)}</dd>
          </div>
        ))}
      </dl>
      <p className={styles.calculatorNote}>{t("note")}</p>
    </div>
  );
}

export function LandingScenario({
  copy,
  related,
  calculator,
  article,
  launchUrl,
  language,
}: {
  copy: ScenarioCopy;
  related: readonly string[];
  calculator?: true;
  article?: string;
  launchUrl: string;
  language: "ru" | "en";
}) {
  const { t } = useTranslation("landing", { lng: language });
  return (
    <section
      className={styles.scenario}
      id={SCENARIO_ID}
      lang={language}
      aria-labelledby="scenario-heading"
    >
      <h2 id="scenario-heading">{typograph(copy.title)}</h2>
      <p className={styles.answer}>{typograph(copy.answer)}</p>
      <ol className={styles.steps}>
        {copy.steps.map((step) => (
          <li key={step.title}>
            <h3>{typograph(step.title)}</h3>
            <p>{typograph(step.text)}</p>
          </li>
        ))}
      </ol>
      {copy.options ? (
        <div className={styles.options}>
          <h3>{typograph(copy.options.title)}</h3>
          <dl>
            {copy.options.items.map((item) => (
              <div key={item.title}>
                <dt>{typograph(item.title)}</dt>
                <dd>{typograph(item.text)}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
      {calculator ? <ChannelCalculator language={language} /> : null}
      {copy.note ? <p className={styles.note}>{typograph(copy.note)}</p> : null}
      <div className={styles.actions}>
        <Link className={styles.primary} href={LINKS.demo.chooser}>
          {t("scenarios.demo")}
        </Link>
        <Link className={styles.secondary} href={launchUrl}>
          {t("scenarios.launch")}
        </Link>
      </div>
      <ul className={styles.related}>
        {related.map((href, index) => (
          <li key={href}>
            <Link href={href}>{typograph(copy.links[index])}</Link>
          </li>
        ))}
        {article ? (
          <li>
            <Link href={`/blog/${article}`}>{t("scenarios.readArticle")}</Link>
          </li>
        ) : null}
        <li>
          <Link href="/blog">{t("scenarios.blog")}</Link>
        </li>
      </ul>
    </section>
  );
}
