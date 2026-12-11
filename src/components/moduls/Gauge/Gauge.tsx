import { formatNumber, formatPercent } from '@/shared/helpers/format';
import { gaugeFill } from '@/shared/helpers/scale';
import { kStatus, kStatusLabel } from '@/shared/helpers/status';
import { useAnimatedNumber } from '@/shared/hooks/useAnimatedNumber';
import styles from './Gauge.module.scss';

type GaugeProps = {
  /** K, %; null — немає даних */
  percent: number | null;
  label: string;
  /** large — датчик у правій зоні; ring — маленьке кільце на картці */
  size?: 'large' | 'ring';
};

// Геометрія SVG (умовні одиниці viewBox).
const VIEW = 100;
const CENTER = VIEW / 2;
const LARGE_RADIUS = 44;
const RING_RADIUS = 40;
/** Великий датчик — дуга 270°, кільце — повне коло */
const LARGE_SWEEP = 0.75;

export const Gauge = ({ percent, label, size = 'large' }: GaugeProps) => {
  const shown = useAnimatedNumber(percent);
  const { fill, overflowPercent } = gaugeFill(shown);
  const status = kStatus(percent);
  const radius = size === 'large' ? LARGE_RADIUS : RING_RADIUS;
  const circumference = 2 * Math.PI * radius;
  const sweep = size === 'large' ? LARGE_SWEEP : 1;
  const trackLength = circumference * sweep;
  const valueText =
    percent === null
      ? `${label}: немає даних`
      : `${label}: ${formatPercent(percent)}, ${kStatusLabel[status]}`;

  return (
    <div
      className={`${styles.gauge} ${styles[size]} ${styles[status]}`}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent ?? undefined}
      aria-valuetext={valueText}
    >
      <svg viewBox={`0 0 ${VIEW} ${VIEW}`} className={styles.svg} aria-hidden="true">
        <g
          transform={
            size === 'large' ? `rotate(135 ${CENTER} ${CENTER})` : `rotate(-90 ${CENTER} ${CENTER})`
          }
        >
          <circle
            className={styles.track}
            cx={CENTER}
            cy={CENTER}
            r={radius}
            strokeDasharray={`${trackLength} ${circumference}`}
          />
          <circle
            className={styles.arc}
            cx={CENTER}
            cy={CENTER}
            r={radius}
            strokeDasharray={`${trackLength * fill} ${circumference}`}
          />
        </g>
      </svg>
      <div className={styles.center}>
        <span className={styles.value}>{shown === null ? '—' : formatNumber(shown, 0)}</span>
        {shown !== null && size === 'large' && <span className={styles.unit}>%</span>}
        {size === 'large' && (
          <span className={styles.caption}>
            {overflowPercent > 0
              ? `надлишок +${formatNumber(overflowPercent, 0)} %`
              : kStatusLabel[status]}
          </span>
        )}
      </div>
    </div>
  );
};
