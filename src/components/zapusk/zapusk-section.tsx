"use client";

import { useEffect, useState } from "react";
import { Button, Modal } from "antd";
import { typograph } from "@/lib/typography/typograph";
import { LINKS } from "@/config/links.config";
import { LANDING_EVENT, trackLandingEvent } from "@/config/metrika";
import { ZAPUSK_HOW, ZAPUSK_SECTION } from "@/config/zapusk-page.config";
import { BriefArea } from "./brief/brief-area";
import { StepsCard } from "./brief/steps-card";
import styles from "./zapusk.module.css";

export function ZapuskSection() {
  const [howOpen, setHowOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  useEffect(() => {
    function openFromLink(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>("a[href]");
      if (link?.getAttribute("href") !== LINKS.anchors.launch || link.target)
        return;
      event.preventDefault();
      setFormOpen(true);
    }

    document.addEventListener("click", openFromLink);
    return () => document.removeEventListener("click", openFromLink);
  }, []);

  return (
    <section
      className={styles.section}
      id={LINKS.anchors.launch.slice(1)}
      aria-labelledby="launch-heading"
      data-analytics-section="launch-form"
      lang="ru"
    >
      <div className={styles.inner}>
        <div className={styles.intro}>
          <span className={styles.label}>{ZAPUSK_SECTION.label}</span>
          <h2 className={styles.heading} id="launch-heading">
            {typograph(ZAPUSK_SECTION.heading)}
          </h2>
          <p className={styles.lead}>{typograph(ZAPUSK_SECTION.lead)}</p>
          <div className={styles.actions}>
            <Button
              type="primary"
              size="large"
              onClick={() => setFormOpen(true)}
            >
              {ZAPUSK_SECTION.action}
            </Button>
            <Button
              size="large"
              onClick={() => {
                trackLandingEvent(LANDING_EVENT.ACTION, "launch_how_open");
                setHowOpen(true);
              }}
            >
              {ZAPUSK_HOW.title}
            </Button>
          </div>
        </div>
      </div>
      <Modal
        open={formOpen}
        onCancel={() => setFormOpen(false)}
        title={
          <span className={styles.formTitle}>{ZAPUSK_SECTION.action}</span>
        }
        footer={null}
        centered
        width={600}
        classNames={{ body: styles.modalBody }}
      >
        <BriefArea inDialog />
      </Modal>
      <Modal
        open={howOpen}
        title={ZAPUSK_HOW.title}
        onCancel={() => setHowOpen(false)}
        footer={null}
        centered
        width={760}
        classNames={{ body: styles.modalBody }}
      >
        <StepsCard content={ZAPUSK_HOW} inDialog />
      </Modal>
    </section>
  );
}
