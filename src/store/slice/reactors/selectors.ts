import type { ReactorId } from '@/types';
import type { ReactorsState } from './reactorsSlice';

type State = { reactors: ReactorsState };

export const selectReactors = (state: State) => state.reactors.items;
export const selectReactorById = (state: State, id: ReactorId | null) =>
  id === null ? undefined : state.reactors.items.find((r) => r.id === id);
