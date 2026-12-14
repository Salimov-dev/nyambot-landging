import { SocialLinks } from "@/components/ui/social-links/social-links";
import styles from "./social-section.module.css";

export function SocialSection() {
  return (
    <section id="social" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.group}>
          <SocialLinks />
        </div>
      </div>
    </section>
  );
}
