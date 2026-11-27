import { SocialLinks } from "@/components/ui/social-links/social-links";
import styles from "./social-section.module.css";

export function SocialSection() {
  return (
    <section id="social" className={styles.section} tabIndex={-1}>
      <div className={styles.inner}>
        <div className={styles.group}>
          <span
            className={styles.highlight}
            aria-hidden="true"
            data-social-highlight
          />
          <SocialLinks />
        </div>
      </div>
    </section>
  );
}
