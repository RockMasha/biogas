import type { CSSProperties } from 'react';
import { formatShare } from '@/shared/helpers/format';
import { clamp01 } from '@/shared/helpers/scale';
import styles from './ProgressBar.module.scss';

type ProgressBarProps = {
  /** Частка 0–1 (може бути > 1 — переповнення); null — немає даних */
  share: number | null;
  label: string;
};

/** Тонка смужка завантаження реактора (DESIGN.md 5.4). Понад 100 % — червона. */
export const ProgressBar = ({ share, label }: ProgressBarProps) => {
  const overflow = share !== null && share > 1;
  const fill = share === null ? 0 : clamp01(share);
  return (
    <div
      className={`${styles.bar} ${overflow ? styles.overflow : ''}`}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={1}
      aria-valuenow={share ?? undefined}
      aria-valuetext={`${label}: ${formatShare(share)}`}
    >
      <span className={styles.fill} style={{ '--bar-fill': fill } as CSSProperties} />
    </div>
  );
};
