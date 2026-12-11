import type { ReactNode } from 'react';
import { GlassChip } from '@/components/ui/GlassChip';
import { IconButton } from '@/components/ui/IconButton';
import styles from './EntityCard.module.scss';

type EntityCardProps = {
  title: string;
  /** Мініілюстрація (SVG будиночка чи реактора) */
  illustration: ReactNode;
  chip: string;
  /** Рядок показників під назвою */
  meta?: ReactNode;
  /** Кільце K або смужка завантаження */
  indicator?: ReactNode;
  /** Кнопки «Клонувати», «Видалити» */
  actions?: ReactNode;
  active?: boolean;
  onOpen: () => void;
  openLabel: string;
};

/** Картка господарства / реактора (DESIGN.md 5.4). */
export const EntityCard = ({
  title,
  illustration,
  chip,
  meta,
  indicator,
  actions,
  active = false,
  onOpen,
  openLabel,
}: EntityCardProps) => (
  <article className={`${styles.card} ${active ? styles.active : ''}`}>
    <div className={styles.media}>
      <button
        type="button"
        className={styles.mediaButton}
        onClick={onOpen}
        tabIndex={-1}
        aria-hidden
      >
        {illustration}
      </button>
      <span className={styles.chip}>
        <GlassChip>{chip}</GlassChip>
      </span>
      <span className={styles.open}>
        <IconButton icon="arrowUpRight" label={openLabel} onClick={onOpen} />
      </span>
    </div>
    <div className={styles.info}>
      <div className={styles.text}>
        <h3 className={styles.title} title={title}>
          {title}
        </h3>
        {meta && <div className={styles.meta}>{meta}</div>}
      </div>
      {indicator && <div className={styles.indicator}>{indicator}</div>}
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
  </article>
);
