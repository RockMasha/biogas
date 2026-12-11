import type { ReactNode } from 'react';
import styles from './Header.module.scss';

type HeaderProps = {
  /** Перемикачі періоду й сезону під вордмарком */
  controls?: ReactNode;
};

/** Шапка: великий вордмарк Oswald і групи плашок (DESIGN.md, розділ 6). */
export const Header = ({ controls }: HeaderProps) => (
  <header className={styles.header}>
    <h1 className={styles.wordmark}>
      BIOGRID UA
      <span className={styles.subtitle}>цифрова модель біогазової системи господарств</span>
    </h1>
    {controls && <div className={styles.controls}>{controls}</div>}
  </header>
);
