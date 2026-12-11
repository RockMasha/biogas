import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AllocationMode, Period, Season } from '@/types';

export type SimulationState = {
  period: Period;
  season: Season;
  allocation: AllocationMode;
  /** η, заданий користувачем; null — значення з .env */
  efficiencyOverride: number | null;
};

const initialState: SimulationState = {
  period: 'year',
  season: 'winter',
  allocation: 'proportional',
  efficiencyOverride: null,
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
  },
});

export const { periodSet, seasonSet, allocationSet, efficiencySet } = simulationSlice.actions;
