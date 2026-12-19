import styles from "./PageHeader.module.css";

export default function PageHeader({ eyebrow, title, actions }) {
  return (
    <header className={styles.header}>
      <div className={styles.titles}>
        {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
        <h1>{title}</h1>
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}
