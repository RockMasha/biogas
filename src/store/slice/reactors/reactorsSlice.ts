import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { DEFAULT_REACTOR_SIZE, DEFAULT_REACTOR_TYPE } from '@/shared/consts/dictionaries';
import { reactorTypes } from '@/shared/consts/env';
import { clampHrtDays } from '@/shared/helpers/biogas/reactors';
import { createId } from '@/shared/helpers/id';
import type { Reactor, ReactorId, ReactorSizeId, ReactorTypeId } from '@/types';
import { scenarioLoaded, scenarioReset } from '../../actions';

export type ReactorsState = {
  items: Reactor[];
};

const REACTOR_NAME_PREFIX = 'Реактор';
const COPY_SUFFIX = '(копія)';

/** Новий реактор — середній, повного перемішування, HRT за замовчуванням. */
const makeDefaultReactor = (id: ReactorId, index: number): Reactor => {
  const type = reactorTypes[DEFAULT_REACTOR_TYPE];
  return {
    id,
    name: `${REACTOR_NAME_PREFIX} ${index + 1}`,
    typeId: type.id,
    sizeId: DEFAULT_REACTOR_SIZE,
    hrtDays: type.hrtDefaultDays,
    heated: type.heated,
  };
};

const initialState: ReactorsState = {
  items: [makeDefaultReactor(createId('reactor'), 0)],
};

const findReactor = (state: ReactorsState, id: ReactorId): Reactor | undefined =>
  state.items.find((r) => r.id === id);

export const reactorsSlice = createSlice({
  name: 'reactors',
  initialState,
  reducers: {
    reactorAdded: {
      reducer: (state, action: PayloadAction<{ id: ReactorId }>) => {
        state.items.push(makeDefaultReactor(action.payload.id, state.items.length));
      },
      prepare: () => ({ payload: { id: createId('reactor') } }),
    },
    reactorCloned: {
      reducer: (state, action: PayloadAction<{ id: ReactorId; sourceId: ReactorId }>) => {
        const source = findReactor(state, action.payload.sourceId);
        if (!source) return;
        state.items.push({
          ...source,
          id: action.payload.id,
          name: `${source.name} ${COPY_SUFFIX}`,
        });
      },
      prepare: (sourceId: ReactorId) => ({ payload: { id: createId('reactor'), sourceId } }),
    },
    reactorRemoved: (state, action: PayloadAction<ReactorId>) => {
      state.items = state.items.filter((r) => r.id !== action.payload);
    },
    reactorRenamed: (state, action: PayloadAction<{ id: ReactorId; name: string }>) => {
      const reactor = findReactor(state, action.payload.id);
      if (reactor) reactor.name = action.payload.name;
    },
    /** Новий тип: HRT — середина діапазону, обігрів — за таблицею типу. */
    reactorTypeChanged: (
      state,
      action: PayloadAction<{ id: ReactorId; typeId: ReactorTypeId }>,
    ) => {
      const reactor = findReactor(state, action.payload.id);
      if (!reactor) return;
      const type = reactorTypes[action.payload.typeId];
      reactor.typeId = type.id;
      reactor.hrtDays = type.hrtDefaultDays;
      reactor.heated = type.heated;
    },
    reactorSizeChanged: (
      state,
      action: PayloadAction<{ id: ReactorId; sizeId: ReactorSizeId }>,
    ) => {
      const reactor = findReactor(state, action.payload.id);
      if (reactor) reactor.sizeId = action.payload.sizeId;
    },
    reactorHrtSet: (state, action: PayloadAction<{ id: ReactorId; hrtDays: number }>) => {
      const reactor = findReactor(state, action.payload.id);
      if (reactor) {
        reactor.hrtDays = clampHrtDays(action.payload.hrtDays, reactorTypes[reactor.typeId]);
      }
    },
    /** Перемикач обігріву — лише для типів, де він дозволений (CSTR). */
    reactorHeatingSet: (state, action: PayloadAction<{ id: ReactorId; heated: boolean }>) => {
      const reactor = findReactor(state, action.payload.id);
      if (reactor && reactorTypes[reactor.typeId].heatingToggleable) {
        reactor.heated = action.payload.heated;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(scenarioLoaded, (state, action) => {
        state.items = action.payload.reactors;
      })
      .addCase(scenarioReset, () => initialState);
  },
});

export const {
  reactorAdded,
  reactorCloned,
  reactorRemoved,
  reactorRenamed,
  reactorTypeChanged,
  reactorSizeChanged,
  reactorHrtSet,
  reactorHeatingSet,
} = reactorsSlice.actions;
