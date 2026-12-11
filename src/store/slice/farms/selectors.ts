import type { FarmId } from '@/types';
import type { FarmsState } from './farmsSlice';

type State = { farms: FarmsState };

export const selectFarms = (state: State) => state.farms.items;
export const selectFarmById = (state: State, id: FarmId | null) =>
  id === null ? undefined : state.farms.items.find((f) => f.id === id);
