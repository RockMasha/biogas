import type { AnimalCounts } from './animal';

export type FarmId = string;

export type Farm = {
  id: FarmId;
  name: string;
  color: string;
  animals: AnimalCounts;
  /** E_потр — споживання електроенергії, кВт·год/рік */
  consumptionKWhPerYear: number;
};
