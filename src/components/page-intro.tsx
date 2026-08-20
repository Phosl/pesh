import styles from "./page-intro.module.scss";

interface PageIntroProps {
  eyebrow: string;
  title: string;
  intro: string;
}

export function PageIntro({ eyebrow, title, intro }: PageIntroProps) {
  return (
    <header className={styles.root}>
      <span className="eyebrow">{eyebrow}</span>
      <h1 className="display-title">{title}</h1>
      <p className="lede">{intro}</p>
    </header>
  );
}
