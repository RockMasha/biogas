import { REACTOR_ILLUSTRATION_SCALE } from '@/shared/consts/ui';
import { clamp01 } from '@/shared/helpers/scale';
import type { ReactorSizeId } from '@/types';
import styles from './ReactorList.module.scss';

type ReactorIllustrationProps = {
  sizeId: ReactorSizeId;
  /** Завантаження M_r / M_max (частка, може бути > 1) */
  loadShare: number | null;
  heated: boolean;
};

// Геометрія мініілюстрації (одиниці viewBox).
const VIEW_W = 280;
const VIEW_H = 112;
const TANK_MAX_W = 150;
const TANK_TOP = 22;
const TANK_BOTTOM = 72;
const ROOF_H = 14;

/** Ємність реактора: ширина ∝ розміру, рівень гною ∝ завантаженню, полумʼя — якщо є обігрів. */
export const ReactorIllustration = ({ sizeId, loadShare, heated }: ReactorIllustrationProps) => {
  const width = TANK_MAX_W * REACTOR_ILLUSTRATION_SCALE[sizeId];
  const x = (VIEW_W - width) / 2;
  const tankH = TANK_BOTTOM - TANK_TOP;
  const fillH = tankH * clamp01(loadShare ?? 0);
  const overflow = (loadShare ?? 0) > 1;
  return (
    <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <rect x={x} y={TANK_TOP} width={width} height={tankH} fill="var(--color-surface-active)" />
      <rect
        className={styles.level}
        x={x}
        y={TANK_BOTTOM - fillH}
        width={width}
        height={fillH}
        fill={overflow ? 'var(--data-bad)' : 'var(--data-manure)'}
      />
      <path
        d={`M${x - 4} ${TANK_TOP} L${VIEW_W / 2} ${TANK_TOP - ROOF_H} L${x + width + 4} ${TANK_TOP} Z`}
        fill="var(--data-methane)"
      />
      {heated && (
        <path
          d={`M${x + width + 14} ${TANK_BOTTOM} c-6 0-9-4-9-9 0-6 6-8 6-14 4 3 3 6 3 8 1-1 2-3 2-5 3 3 4 6 4 10 0 6-3 10-6 10Z`}
          fill="var(--data-heat)"
        />
      )}
    </svg>
  );
};
