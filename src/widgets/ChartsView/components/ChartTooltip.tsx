import type { TooltipContentProps } from 'recharts';
import styles from './ChartsView.module.scss';

type ChartTooltipProps = Partial<Pick<TooltipContentProps, 'active' | 'payload' | 'label'>> & {
  /** Форматування значення з одиницями */
  format: (value: number | null) => string;
  /** Назва категорії замість label (для донатів) */
  title?: string;
};

/** Підказка при наведенні: назва категорії + значення серій (текст — кольором тексту). */
export const ChartTooltip = ({ active, payload, label, format, title }: ChartTooltipProps) => {
  if (!active || !payload || payload.length === 0) return null;
  const heading = title ?? (label === undefined ? undefined : String(label));
  return (
    <div className={styles.tooltip}>
      {heading && <p className={styles.tooltipTitle}>{heading}</p>}
      <ul className={styles.tooltipList}>
        {payload.map((entry) => {
          const value = typeof entry.value === 'number' ? entry.value : null;
          const color = typeof entry.color === 'string' ? entry.color : undefined;
          return (
            <li key={String(entry.dataKey ?? entry.name)} className={styles.tooltipRow}>
              <span className={styles.tooltipSwatch} style={{ background: color }} aria-hidden />
              <span>{entry.name}</span>
              <span className={styles.tooltipValue}>{format(value)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};
