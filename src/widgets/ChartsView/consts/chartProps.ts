import { CHART_COLORS } from '@/shared/consts/chartColors';

// Спільні параметри графіків (DESIGN.md + dataviz: тонкі стовпчики, тихі осі й сітка).

/** Максимальна товщина стовпчика, px */
export const BAR_MAX_SIZE = 24;
/** Заокруглення кінця стовпчика 4px; біля базової лінії — прямий кут */
export const BAR_RADIUS_UP: [number, number, number, number] = [4, 4, 0, 0];
export const BAR_RADIUS_RIGHT: [number, number, number, number] = [0, 4, 4, 0];
/** Зазор 2px між сусідніми стовпчиками в групі */
export const BAR_GAP = 2;
export const CHART_HEIGHT = 240;
export const CHART_HEIGHT_SMALL = 120;
export const Y_AXIS_WIDTH = 100;

export const AXIS_TICK = { fill: CHART_COLORS.textMuted, fontSize: 12 } as const;
export const AXIS_LINE = { stroke: CHART_COLORS.grid } as const;
export const GRID_PROPS = {
  stroke: CHART_COLORS.grid,
  strokeDasharray: undefined,
  vertical: false,
} as const;
export const CURSOR_FILL = { fill: 'var(--color-surface-hover)' } as const;

/** Донат: внутрішній і зовнішній радіуси, зазор між сегментами */
export const DONUT = { inner: '58%', outer: '82%', gap: 2 } as const;

/** Найдовший підпис категорії на осі X, символів */
export const TICK_MAX_CHARS = 14;

/** Обрізає довгий підпис осі: «Господарство 12» → «Господарство…». */
export const shortTick = (value: unknown): string => {
  const text = String(value);
  return text.length > TICK_MAX_CHARS ? `${text.slice(0, TICK_MAX_CHARS - 1)}…` : text;
};

/** Риска межі (Eₘₐₓ, M_max): піврозмах ширше за стовпчик, товщина, пунктир, відступ підпису */
export const CEILING_MARK = {
  halfWidth: BAR_MAX_SIZE * 1.5,
  strokeWidth: 2,
  dash: '6 3',
  labelGap: 6,
} as const;
