// Кольори господарств — CSS-змінні --data-farm-* з src/styles/_variables.scss (docs/DESIGN.md, 2.2).
export const FARM_COLORS = [
  'var(--data-farm-1)',
  'var(--data-farm-2)',
  'var(--data-farm-3)',
  'var(--data-farm-4)',
  'var(--data-farm-5)',
  'var(--data-farm-6)',
] as const;

export const farmColorAt = (index: number): string =>
  FARM_COLORS[index % FARM_COLORS.length] ?? FARM_COLORS[0];
