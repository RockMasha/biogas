import { REACTOR_ILLUSTRATION_SCALE } from '@/shared/consts/ui';

// Геометрія ілюстрації «Доміки» в умовних одиницях viewBox (не параметри моделі).

export const SCENE_WIDTH = 680;
export const SCENE_PADDING = 24;

export const FARMS_PER_ROW = 3;
export const FARM_SLOT_MAX = 300;
export const HOUSE = { width: 112, bodyHeight: 72, roofHeight: 40, nameGap: 18 } as const;
export const WINDOW = { size: 18, gap: 12, offsetY: 52 } as const;
export const DOOR = { width: 18, height: 30 } as const;
export const ANIMAL_ROW = { height: 24, iconSize: 15, step: 12, firstGap: 22 } as const;
export const FARM_ROW_EXTRA = 40;

export const REACTORS_PER_ROW = 3;
export const REACTOR_SLOT_MAX = 300;
export const TANK = { maxWidth: 130, height: 96, domeHeight: 24 } as const;
export const REACTOR_LABELS_HEIGHT = 56;
export const REACTOR_TOP_GAP = 70;
export const BUBBLE_RADIUS = 4;
export const SIZE_SCALE = REACTOR_ILLUSTRATION_SCALE;

/** Сніжинки: детерміновані позиції (простий LCG), щоб кадр не «стрибав» між рендерами. */
const SNOWFLAKES_COUNT = 34;
const LCG = { a: 1664525, c: 1013904223, m: 2 ** 32 } as const;

export type Snowflake = { x: number; delay: number; duration: number; r: number };

export const SNOWFLAKES: readonly Snowflake[] = (() => {
  let seed = 42;
  const next = () => {
    seed = (LCG.a * seed + LCG.c) % LCG.m;
    return seed / LCG.m;
  };
  return Array.from({ length: SNOWFLAKES_COUNT }, () => ({
    x: next() * SCENE_WIDTH,
    delay: next() * 8,
    duration: 6 + next() * 6,
    r: 1.5 + next() * 2,
  }));
})();
