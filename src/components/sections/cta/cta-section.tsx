"use client";

import { Button } from "antd";
import { useTranslation } from "react-i18next";
import { MessageIcon } from "@/components/ui/icons/icons";
import { LINKS } from "@/config/links.config";
import { reachGoal } from "@/config/metrika";
import styles from "./cta-section.module.css";

export function RepeatOrdersCard() {
  const { t } = useTranslation("landing");

  return (
    <section
      id="cta"
      className={styles.section}
      aria-labelledby="repeat-orders-title"
    >
      <div className={styles.card}>
        <div className={styles.icon} aria-hidden="true">
          <MessageIcon size={28} />
        </div>
        <div className={styles.copy}>
          <h2 id="repeat-orders-title">{t("cta.title")}</h2>
          <p>
            {t("whyNow.outcome")} {t("cta.subtitle")}
          </p>
        </div>
        <Button
          type="primary"
          size="large"
          href={LINKS.anchors.launch}
          className={styles.action}
          onClick={() => reachGoal("click_trial", { from: "repeat_orders" })}
        >
          {t("nav.launch")}
        </Button>
      </div>
    </section>
  );
}
