import { CHART_COLORS } from '@/shared/consts/chartColors';
import { CEILING_MARK } from '../consts/chartProps';

type CeilingMarkProps = {
  cx?: number;
  cy?: number;
  value?: unknown;
  /** Підпис біля риски (необовʼязково) */
  label?: (value: number) => string;
};

/**
 * Межа (Eₘₐₓ, M_max) — горизонтальна пунктирна риска над стовпчиком категорії.
 * Рендериться як «точка» серії Line: cx — центр категорії, cy — рівень межі.
 */
export const CeilingMark = ({ cx, cy, value, label }: CeilingMarkProps) => {
  if (cx === undefined || cy === undefined || typeof value !== 'number' || !Number.isFinite(cy)) {
    return null;
  }
  const half = CEILING_MARK.halfWidth;
  return (
    <g>
      <line
        x1={cx - half}
        x2={cx + half}
        y1={cy}
        y2={cy}
        stroke={CHART_COLORS.max}
        strokeWidth={CEILING_MARK.strokeWidth}
        strokeDasharray={CEILING_MARK.dash}
      />
      {label && (
        // Підпис над рискою, від її лівого краю — щоб не перетинав підпис стовпчика
        <text x={cx - half} y={cy - CEILING_MARK.labelGap} fill="var(--color-text)" fontSize={12}>
          {label(value)}
        </text>
      )}
    </g>
  );
};
