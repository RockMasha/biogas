import type { CSSProperties, ReactNode, Ref } from 'react';
import styles from './ChartCard.module.scss';

export type LegendItem = {
  id: string;
  label: string;
  color: string;
  /** Значення поруч із назвою (необовʼязково) */
  value?: string;
  /** line/dashed — вертикальна риска, ceiling — горизонтальна пунктирна межа (стеля) */
  shape?: 'fill' | 'line' | 'dashed' | 'ceiling';
};

type ChartCardProps = {
  title: string;
  subtitle?: string;
  /** Кнопка експорту тощо — у правому верхньому куті */
  actions?: ReactNode;
  legend?: readonly LegendItem[];
  /** Підказка, коли графік порожній чи неактуальний */
  note?: ReactNode;
  children: ReactNode;
  ref?: Ref<HTMLElement>;
};

/** Контейнер графіка: заголовок, експорт, легенда (для ≥ 2 серій), сам графік. */
export const ChartCard = ({
  title,
  subtitle,
  actions,
  legend,
  note,
  children,
  ref,
}: ChartCardProps) => (
  <figure className={styles.card} ref={ref}>
    <figcaption className={styles.head}>
      <span className={styles.titles}>
        <span className={styles.title}>{title}</span>
        {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
      </span>
      {actions}
    </figcaption>
    {legend && legend.length > 0 && (
      <ul className={styles.legend} aria-label="Легенда">
        {legend.map((item) => (
          <li key={item.id} className={styles.legendItem}>
            <span
              className={`${styles.swatch} ${styles[item.shape ?? 'fill']}`}
              style={{ '--swatch': item.color } as CSSProperties}
              aria-hidden
            />
            <span>{item.label}</span>
            {item.value && <span className={styles.legendValue}>{item.value}</span>}
          </li>
        ))}
      </ul>
    )}
    <div className={styles.plot}>{children}</div>
    {note && <p className={styles.note}>{note}</p>}
  </figure>
);
