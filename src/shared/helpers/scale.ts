import { ENERGY_SCALE_HEADROOM } from '@/shared/consts/ui';
import { PERCENT } from '@/shared/consts/units';

// Геометрія індикаторів: частки 0–1 для датчиків і шкал (без формул моделі).

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

/** Заповнення датчика K: 100 % = повне коло; надлишок — окремо. */
export const gaugeFill = (percent: number | null): { fill: number; overflowPercent: number } => {
  if (percent === null) return { fill: 0, overflowPercent: 0 };
  return {
    fill: clamp01(percent / PERCENT),
    overflowPercent: Math.max(0, percent - PERCENT),
  };
};

export type EnergyScaleMarks = {
  demand: number;
  produced: number;
  max: number | null;
  /** Сегмент обігріву: від (E − E_обігр) до E */
  heatingFrom: number;
};

/** Позиції позначок E_потр, E, E_max і сегмента обігріву на лінійній шкалі (частки 0–1). */
export const energyScaleMarks = (values: {
  demandKWh: number;
  producedKWh: number;
  maxKWh: number | null;
  heatingKWh: number;
}): EnergyScaleMarks => {
  const top =
    Math.max(values.demandKWh, values.producedKWh, values.maxKWh ?? 0) * ENERGY_SCALE_HEADROOM;
  const at = (v: number) => (top > 0 ? clamp01(v / top) : 0);
  return {
    demand: at(values.demandKWh),
    produced: at(values.producedKWh),
    max: values.maxKWh === null ? null : at(values.maxKWh),
    heatingFrom: at(values.producedKWh - values.heatingKWh),
  };
};
