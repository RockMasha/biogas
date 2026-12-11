import {
  ANIMAL_ROW,
  FARM_ROW_EXTRA,
  FARM_SLOT_MAX,
  FARMS_PER_ROW,
  HOUSE,
  REACTOR_LABELS_HEIGHT,
  REACTOR_SLOT_MAX,
  REACTOR_TOP_GAP,
  REACTORS_PER_ROW,
  SCENE_PADDING,
  SCENE_WIDTH,
  TANK,
} from '../consts/scene';

// Розкладка сцени: де стоїть кожен будиночок і реактор (лише геометрія).

export type Slot = { cx: number; baseY: number };

const rowsOf = (count: number, perRow: number) => Math.max(1, Math.ceil(count / perRow));

const placeRow = (index: number, count: number, perRow: number, slotMax: number) => {
  const row = Math.floor(index / perRow);
  const inRow = Math.min(perRow, count - row * perRow);
  const slot = Math.min(slotMax, (SCENE_WIDTH - 2 * SCENE_PADDING) / inRow);
  const start = (SCENE_WIDTH - slot * inRow) / 2;
  return { row, cx: start + slot * (index % perRow) + slot / 2 };
};

export type SceneLayout = {
  height: number;
  farms: Slot[];
  reactors: Slot[];
  /** Лінії землі під рядами будиночків */
  groundLines: number[];
};

/** farmKinds — кількість видів тварин на кожній фермі (висота рядів з іконками). */
export const layoutScene = (farmKinds: readonly number[], reactorsCount: number): SceneLayout => {
  const maxKinds = Math.max(1, ...farmKinds);
  const houseTop = HOUSE.nameGap + HOUSE.roofHeight + HOUSE.bodyHeight;
  const farmRowHeight =
    houseTop + ANIMAL_ROW.firstGap + maxKinds * ANIMAL_ROW.height + FARM_ROW_EXTRA;
  const farmRows = farmKinds.length === 0 ? 0 : rowsOf(farmKinds.length, FARMS_PER_ROW);

  const farms = farmKinds.map((_, index) => {
    const { row, cx } = placeRow(index, farmKinds.length, FARMS_PER_ROW, FARM_SLOT_MAX);
    return { cx, baseY: SCENE_PADDING + row * farmRowHeight + houseTop + HOUSE.nameGap };
  });
  const groundLines = Array.from(
    { length: farmRows },
    (_, row) => SCENE_PADDING + row * farmRowHeight + houseTop + HOUSE.nameGap,
  );

  const reactorsTop = SCENE_PADDING + farmRows * farmRowHeight + REACTOR_TOP_GAP;
  const reactorRowHeight = TANK.domeHeight + TANK.height + REACTOR_LABELS_HEIGHT + REACTOR_TOP_GAP;
  const reactors = Array.from({ length: reactorsCount }, (_, index) => {
    const { row, cx } = placeRow(index, reactorsCount, REACTORS_PER_ROW, REACTOR_SLOT_MAX);
    return { cx, baseY: reactorsTop + row * reactorRowHeight + TANK.domeHeight + TANK.height };
  });
  const reactorRows = reactorsCount === 0 ? 0 : rowsOf(reactorsCount, REACTORS_PER_ROW);

  return {
    height: reactorsTop + reactorRows * reactorRowHeight + SCENE_PADDING,
    farms,
    reactors,
    groundLines,
  };
};
