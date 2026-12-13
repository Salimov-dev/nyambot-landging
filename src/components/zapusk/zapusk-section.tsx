"use client";

import { useState } from "react";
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
        <BriefArea />
      </div>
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
