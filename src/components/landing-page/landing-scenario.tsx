import Link from "next/link";
import { useTranslation } from "react-i18next";
import { LINKS } from "@/config/links.config";
import { landingLaunchHref, reachGoal } from "@/config/metrika";
import {
  SCENARIO_ID,
  type ScenarioCopy,
} from "@/config/landing-scenarios.config";
import { typograph } from "@/lib/typography/typograph";
import styles from "./landing-scenario.module.css";

export function LandingScenario({
  copy,
  related,
  article,
  page,
  language,
}: {
  copy: ScenarioCopy;
  related: readonly string[];
  article?: string;
  page: string | null;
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
      {copy.note ? <p className={styles.note}>{typograph(copy.note)}</p> : null}
      <div className={styles.actions}>
        <Link className={styles.primary} href={LINKS.demo.chooser}>
          {t("scenarios.demo")}
        </Link>
        <Link
          className={styles.secondary}
          href={landingLaunchHref(page)}
          onClick={() =>
            reachGoal("click_trial", {
              to: "zapusk",
              placement: "scenario",
              ...(page ? { page } : {}),
            })
          }
        >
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
