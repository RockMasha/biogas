import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AllocationMode, Period, Season } from '@/types';
import { scenarioLoaded, scenarioReset } from '../../actions';

export type SimulationState = {
  period: Period;
  season: Season;
  allocation: AllocationMode;
  /** η, заданий користувачем; null — значення з .env */
  efficiencyOverride: number | null;
  /** Назва сценарію — у підписі експорту та в JSON-сценарії */
  scenarioName: string;
};

export const DEFAULT_SCENARIO_NAME = 'Мій сценарій';

const initialState: SimulationState = {
  period: 'year',
  season: 'winter',
  allocation: 'proportional',
  efficiencyOverride: null,
  scenarioName: DEFAULT_SCENARIO_NAME,
};

export const simulationSlice = createSlice({
  name: 'simulation',
  initialState,
  reducers: {
    periodSet: (state, action: PayloadAction<Period>) => {
      state.period = action.payload;
    },
    seasonSet: (state, action: PayloadAction<Season>) => {
      state.season = action.payload;
    },
    allocationSet: (state, action: PayloadAction<AllocationMode>) => {
      state.allocation = action.payload;
    },
    efficiencySet: (state, action: PayloadAction<number | null>) => {
      state.efficiencyOverride = action.payload;
    },
    scenarioRenamed: (state, action: PayloadAction<string>) => {
      state.scenarioName = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(scenarioLoaded, (_state, action) => ({
        ...action.payload.simulation,
        scenarioName: action.payload.name || DEFAULT_SCENARIO_NAME,
      }))
      .addCase(scenarioReset, () => initialState);
  },
});

export const { periodSet, seasonSet, allocationSet, efficiencySet, scenarioRenamed } =
  simulationSlice.actions;
