"use client";

import { ArticleLinks } from "../article-links";

import { Button, Typography } from "antd";
import { useTranslation } from "react-i18next";
import { LINKS } from "@/config/links.config";
import styles from "./delivery-section.module.css";

export function DeliverySection() {
  const { t } = useTranslation("landing");

  return (
    <section
      id={LINKS.anchors.delivery.slice(1)}
      className={styles.section}
      aria-labelledby="delivery-title"
    >
      <div className={styles.card}>
        <div className={styles.copy}>
          <Typography.Title level={2} id="delivery-title">
            {t("komanda.ownDeliveryTitle")}
          </Typography.Title>
          <p>{t("komanda.ownDeliveryText")}</p>
        </div>
        <Button
          type="primary"
          size="large"
          className={styles.action}
          href={LINKS.anchors.launch}
        >
          {t("komanda.ownDeliveryAction")}
        </Button>
      </div>
      <ArticleLinks topic="delivery" />
    </section>
  );
}
