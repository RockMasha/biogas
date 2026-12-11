import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { FarmId, ReactorId, SystemView, Theme } from '@/types';
import { farmRemoved } from '../farms/farmsSlice';
import { reactorRemoved } from '../reactors/reactorsSlice';

export type UiState = {
  selectedFarmId: FarmId | null;
  selectedReactorId: ReactorId | null;
  view: SystemView;
  theme: Theme;
};

const initialState: UiState = {
  selectedFarmId: null,
  selectedReactorId: null,
  view: 'table',
  theme: 'dark',
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    farmSelected: (state, action: PayloadAction<FarmId | null>) => {
      state.selectedFarmId = action.payload;
    },
    reactorSelected: (state, action: PayloadAction<ReactorId | null>) => {
      state.selectedReactorId = action.payload;
    },
    viewSet: (state, action: PayloadAction<SystemView>) => {
      state.view = action.payload;
    },
    themeToggled: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(farmRemoved, (state, action) => {
        if (state.selectedFarmId === action.payload) state.selectedFarmId = null;
      })
      .addCase(reactorRemoved, (state, action) => {
        if (state.selectedReactorId === action.payload) state.selectedReactorId = null;
      });
  },
});

export const { farmSelected, reactorSelected, viewSet, themeToggled } = uiSlice.actions;
