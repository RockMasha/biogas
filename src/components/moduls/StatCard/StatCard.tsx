import type { ReactNode } from 'react';
import type { FormattedParts } from '@/shared/helpers/format';
import { useAnimatedNumber } from '@/shared/hooks/useAnimatedNumber';
import styles from './StatCard.module.scss';

type StatCardProps = {
  label: ReactNode;
  value: number | null;
  /** Перетворює число на текст і одиницю (format.ts) */
  format: (value: number | null) => FormattedParts;
  /** metric — велике число Oswald; row — компактний рядок */
  size?: 'metric' | 'row';
  hint?: ReactNode;
  /** Колір маркера даних (CSS-змінна --data-*) */
  accent?: string;
};

export const StatCard = ({ label, value, format, size = 'row', hint, accent }: StatCardProps) => {
  const shown = useAnimatedNumber(value);
  const parts = format(shown);
  return (
    <div className={`${styles.card} ${styles[size]}`}>
      <dt className={styles.label}>
        {accent && <span className={styles.marker} style={{ background: accent }} aria-hidden />}
        {label}
      </dt>
      <dd className={styles.value}>
        <span className={styles.number}>{parts.value}</span>
        {parts.unit && <span className={styles.unit}>{parts.unit}</span>}
        {hint && <span className={styles.hint}>{hint}</span>}
      </dd>
    </div>
  );
};
