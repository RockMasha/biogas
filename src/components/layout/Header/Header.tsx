import type { ReactNode } from 'react';
import styles from './Header.module.scss';

type HeaderProps = {
  /** Перемикачі періоду й сезону */
  controls?: ReactNode;
};

/** Шапка: назва (для скрінрідерів), підзаголовок і групи плашок періоду/сезону. */
export const Header = ({ controls }: HeaderProps) => (
  <header className={styles.header}>
    <h1 className={styles.srTitle}>BioGrid UA</h1>
    <p className={styles.subtitle}>BioGrid UA · цифрова модель біогазової системи господарств</p>
    {controls && <div className={styles.controls}>{controls}</div>}
  </header>
);
