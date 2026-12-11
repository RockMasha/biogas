// Кольори ферм — посилання на CSS-змінні з src/styles/_variables.scss.
export const FARM_COLORS = [
  'var(--color-farm-1)',
  'var(--color-farm-2)',
  'var(--color-farm-3)',
  'var(--color-farm-4)',
  'var(--color-farm-5)',
  'var(--color-farm-6)',
] as const;

export const farmColorAt = (index: number): string =>
  FARM_COLORS[index % FARM_COLORS.length] ?? FARM_COLORS[0];
