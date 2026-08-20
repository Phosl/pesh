import type { Locale, LocalizedWork } from "@/domain/content";

import { SectionReveal } from "@/components/motion/section-reveal";
import { WorkCard } from "./work-card";
import styles from "./works.module.scss";

export function WorkGrid({ locale, works }: { locale: Locale; works: readonly LocalizedWork[] }) {
  return (
    <div className={styles.grid}>
      {works.map((work, index) => (
        <SectionReveal key={work.id} className={styles.gridItem}>
          <WorkCard locale={locale} work={work} index={index} />
        </SectionReveal>
      ))}
    </div>
  );
}
