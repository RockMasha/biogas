import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AnimalKindId, FarmId, ReactorId, SystemView } from '@/types';
import { farmAdded, farmAnimalCountSet, farmCloned, farmRemoved } from '../farms/farmsSlice';
import { reactorAdded, reactorCloned, reactorRemoved } from '../reactors/reactorsSlice';

export type UiState = {
  /** Ферма, відкрита в редакторі (null — редактор закрито) */
  editingFarmId: FarmId | null;
  /** Реактор, відкритий у редакторі */
  editingReactorId: ReactorId | null;
  /** Довідник видів тварин відкрито в бічній панелі */
  catalogOpen: boolean;
  /** Вид тварин, кількість якого змінили останнім (підсвітка доданка у формулі) */
  lastChangedKindId: AnimalKindId | null;
  view: SystemView;
};

const initialState: UiState = {
  editingFarmId: null,
  editingReactorId: null,
  catalogOpen: false,
  lastChangedKindId: null,
  view: 'table',
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    farmEditorOpened: (state, action: PayloadAction<FarmId>) => {
      state.editingFarmId = action.payload;
      state.editingReactorId = null;
      state.catalogOpen = false;
    },
    reactorEditorOpened: (state, action: PayloadAction<ReactorId>) => {
      state.editingReactorId = action.payload;
      state.editingFarmId = null;
      state.catalogOpen = false;
    },
    catalogOpened: (state) => {
      state.catalogOpen = true;
      state.editingFarmId = null;
      state.editingReactorId = null;
    },
    editorClosed: (state) => {
      state.editingFarmId = null;
      state.editingReactorId = null;
      state.catalogOpen = false;
    },
    viewSet: (state, action: PayloadAction<SystemView>) => {
      state.view = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Нове або клоноване господарство/реактор одразу відкривається в редакторі.
      .addCase(farmAdded, (state, action) => {
        state.editingFarmId = action.payload.id;
        state.editingReactorId = null;
        state.catalogOpen = false;
      })
      .addCase(farmCloned, (state, action) => {
        state.editingFarmId = action.payload.id;
        state.editingReactorId = null;
        state.catalogOpen = false;
      })
      .addCase(reactorAdded, (state, action) => {
        state.editingReactorId = action.payload.id;
        state.editingFarmId = null;
        state.catalogOpen = false;
      })
      .addCase(reactorCloned, (state, action) => {
        state.editingReactorId = action.payload.id;
        state.editingFarmId = null;
        state.catalogOpen = false;
      })
      .addCase(farmRemoved, (state, action) => {
        if (state.editingFarmId === action.payload) state.editingFarmId = null;
      })
      .addCase(reactorRemoved, (state, action) => {
        if (state.editingReactorId === action.payload) state.editingReactorId = null;
      })
      .addCase(farmAnimalCountSet, (state, action) => {
        state.lastChangedKindId = action.payload.kindId;
      });
  },
});

export const { farmEditorOpened, reactorEditorOpened, catalogOpened, editorClosed, viewSet } =
  uiSlice.actions;
