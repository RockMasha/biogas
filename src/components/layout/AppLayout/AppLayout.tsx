import type { ReactNode } from 'react';
import styles from './AppLayout.module.scss';

type AppLayoutProps = {
  floating?: ReactNode;
  header: ReactNode;
  left: ReactNode;
  center: ReactNode;
  right: ReactNode;
  footer: ReactNode;
  /** Плаваючий перемикач подань, бічна панель редактора тощо */
  overlays?: ReactNode;
};

/** Три зони: господарства й реактори | подання | результати (DESIGN.md, розділ 6). */
export const AppLayout = ({
  floating,
  header,
  left,
  center,
  right,
  footer,
  overlays,
}: AppLayoutProps) => (
  <div className={styles.app}>
    {floating}
    {header}
    <main className={styles.zones}>
      <section className={styles.left} aria-label="Господарства та реактори">
        {left}
      </section>
      <section className={styles.center} aria-label="Подання системи">
        {center}
      </section>
      <section className={styles.right} aria-label="Результати системи">
        {right}
      </section>
    </main>
    {footer}
    {overlays}
  </div>
);
