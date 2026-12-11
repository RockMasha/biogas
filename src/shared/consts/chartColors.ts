// Категоріальні кольори графіків — CSS-змінні з src/styles/_variables.scss.
// Порядок фіксований: колір іде за сутністю (позицією в довіднику), а не за рангом.
export const SERIES_COLORS = [
  'var(--series-1)',
  'var(--series-2)',
  'var(--series-3)',
  'var(--series-4)',
  'var(--series-5)',
  'var(--series-6)',
] as const;

export const SERIES_OTHER_COLOR = 'var(--series-other)';

export const CHART_COLORS = {
  electric: 'var(--data-electric)',
  max: 'var(--data-max)',
  demand: 'var(--data-demand)',
  heat: 'var(--data-heat)',
  manure: 'var(--data-manure)',
  methane: 'var(--data-methane)',
  grid: 'var(--chart-grid)',
  /** Фон картки графіка — ним малюємо зазори 2px між сегментами */
  surface: 'var(--color-surface)',
  textMuted: 'var(--color-text-muted)',
} as const;
