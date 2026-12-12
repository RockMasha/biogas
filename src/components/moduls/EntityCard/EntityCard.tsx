import type { CSSProperties, ReactNode } from 'react';
import { IconButton } from '@/components/ui/IconButton';
import styles from './EntityCard.module.scss';

type EntityCardProps = {
  title: string;
  /** Короткий опис під назвою: види тварин або «тип · режим · розмір» */
  subtitle: string;
  /** Колір сутності (господарства) — кружечок біля назви */
  color?: string;
  /** Рядок показників */
  meta?: ReactNode;
  /** Кільце K або смужка завантаження */
  indicator?: ReactNode;
  /** Кнопки «Клонувати», «Видалити» */
  actions?: ReactNode;
  active?: boolean;
  onOpen: () => void;
  openLabel: string;
};

/** Картка господарства / реактора (DESIGN.md 5.4): без ілюстрації, лише дані. */
export const EntityCard = ({
  title,
  subtitle,
  color,
  meta,
  indicator,
  actions,
  active = false,
  onOpen,
  openLabel,
}: EntityCardProps) => (
  <article className={`${styles.card} ${active ? styles.active : ''}`}>
    <div className={styles.body}>
      <div className={styles.text}>
        <h3 className={styles.title} title={title}>
          {color && (
            <span className={styles.dot} style={{ '--dot': color } as CSSProperties} aria-hidden />
          )}
          <span className={styles.name}>{title}</span>
        </h3>
        <p className={styles.subtitle} title={subtitle}>
          {subtitle}
        </p>
        {meta && <div className={styles.meta}>{meta}</div>}
      </div>
      {indicator && <div className={styles.indicator}>{indicator}</div>}
      <span className={styles.open}>
        <IconButton icon="arrowUpRight" label={openLabel} onClick={onOpen} />
      </span>
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
  </article>
);
