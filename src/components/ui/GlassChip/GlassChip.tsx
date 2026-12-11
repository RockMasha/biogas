import type { ReactNode } from 'react';
import styles from './GlassChip.module.scss';

type GlassChipProps = {
  children: ReactNode;
  tone?: 'glass' | 'overlay';
};

/** Скляна мітка поверх ілюстрації (DESIGN.md 5.2). */
export const GlassChip = ({ children, tone = 'glass' }: GlassChipProps) => (
  <span className={`${styles.chip} ${styles[tone]}`}>{children}</span>
);
