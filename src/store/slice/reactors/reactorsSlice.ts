import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
  DEFAULT_REACTOR_SIZE,
  DEFAULT_REACTOR_TYPE,
  primaryOperatingMode,
} from '@/shared/consts/dictionaries';
import { operatingModes, reactorTypes } from '@/shared/consts/env';
import { clampHrtDays, hrtRangeFor, resolveModeId } from '@/shared/helpers/biogas/reactors';
import { createId } from '@/shared/helpers/id';
import type { OperatingModeId, Reactor, ReactorId, ReactorSizeId, ReactorTypeId } from '@/types';
import { scenarioLoaded, scenarioReset } from '../../actions';

export type ReactorsState = {
  items: Reactor[];
};

const REACTOR_NAME_PREFIX = 'Реактор';
const COPY_SUFFIX = '(копія)';

/** Що вибирають у діалозі «Додати реактор»: тип → режим → розмір. */
export type ReactorConfig = {
  typeId: ReactorTypeId;
  modeId: OperatingModeId;
  sizeId: ReactorSizeId;
};

export const DEFAULT_REACTOR_CONFIG: ReactorConfig = {
  typeId: DEFAULT_REACTOR_TYPE,
  modeId: primaryOperatingMode[DEFAULT_REACTOR_TYPE],
  sizeId: DEFAULT_REACTOR_SIZE,
};

/** HRT за замовчуванням для пари тип + режим. */
const defaultHrtDays = (typeId: ReactorTypeId, modeId: OperatingModeId): number =>
  hrtRangeFor(reactorTypes[typeId], operatingModes[modeId]).defaultDays;

/** Новий реактор: сумісний режим, HRT за замовчуванням для типу й режиму. */
const makeReactor = (id: ReactorId, index: number, config: ReactorConfig): Reactor => {
  const modeId = resolveModeId(config.typeId, config.modeId);
  return {
    id,
    name: `${REACTOR_NAME_PREFIX} ${index + 1}`,
    typeId: config.typeId,
    modeId,
    sizeId: config.sizeId,
    hrtDays: defaultHrtDays(config.typeId, modeId),
  };
};

const initialState: ReactorsState = {
  items: [makeReactor(createId('reactor'), 0, DEFAULT_REACTOR_CONFIG)],
};

const findReactor = (state: ReactorsState, id: ReactorId): Reactor | undefined =>
  state.items.find((r) => r.id === id);

export const reactorsSlice = createSlice({
  name: 'reactors',
  initialState,
  reducers: {
    reactorAdded: {
      reducer: (state, action: PayloadAction<{ id: ReactorId; config: ReactorConfig }>) => {
        state.items.push(makeReactor(action.payload.id, state.items.length, action.payload.config));
      },
      prepare: (config: ReactorConfig) => ({ payload: { id: createId('reactor'), config } }),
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
    /** Новий тип: режим — основний для типу; HRT — за замовчуванням для типу й режиму. */
    reactorTypeChanged: (
      state,
      action: PayloadAction<{ id: ReactorId; typeId: ReactorTypeId }>,
    ) => {
      const reactor = findReactor(state, action.payload.id);
      if (!reactor) return;
      reactor.typeId = action.payload.typeId;
      reactor.modeId = primaryOperatingMode[reactor.typeId];
      reactor.hrtDays = defaultHrtDays(reactor.typeId, reactor.modeId);
    },
    /** Новий режим (лише сумісний з типом); HRT — за замовчуванням. */
    reactorModeChanged: (
      state,
      action: PayloadAction<{ id: ReactorId; modeId: OperatingModeId }>,
    ) => {
      const reactor = findReactor(state, action.payload.id);
      if (!reactor) return;
      reactor.modeId = resolveModeId(reactor.typeId, action.payload.modeId);
      reactor.hrtDays = defaultHrtDays(reactor.typeId, reactor.modeId);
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
        const range = hrtRangeFor(reactorTypes[reactor.typeId], operatingModes[reactor.modeId]);
        reactor.hrtDays = clampHrtDays(action.payload.hrtDays, range);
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
  reactorModeChanged,
  reactorHrtSet,
} = reactorsSlice.actions;
