import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { createId } from '@/shared/helpers/id';
import type { AnimalKindId, FarmId, ReactorId, SystemView } from '@/types';
import { scenarioLoaded, scenarioReset } from '../../actions';
import { farmAdded, farmAnimalCountSet, farmCloned, farmRemoved } from '../farms/farmsSlice';
import { reactorAdded, reactorCloned, reactorRemoved } from '../reactors/reactorsSlice';

export type ToastTone = 'success' | 'error' | 'info';

export type Toast = {
  id: string;
  tone: ToastTone;
  title: string;
  /** Подробиці (напр. список помилок імпорту) */
  details: string[];
};

export type UiState = {
  /** Ферма, відкрита в редакторі (null — редактор закрито) */
  editingFarmId: FarmId | null;
  /** Реактор, відкритий у редакторі */
  editingReactorId: ReactorId | null;
  /** Відкрито діалог «Додати реактор» (тип → режим → розмір) */
  reactorCreatorOpen: boolean;
  /** Довідник видів тварин відкрито в бічній панелі */
  catalogOpen: boolean;
  /** Вид тварин, кількість якого змінили останнім (підсвітка доданка у формулі) */
  lastChangedKindId: AnimalKindId | null;
  view: SystemView;
  /** Пауза анімацій ілюстрації (кнопка в повноекранному режимі) */
  animationsPaused: boolean;
  toasts: Toast[];
};

const initialState: UiState = {
  editingFarmId: null,
  editingReactorId: null,
  reactorCreatorOpen: false,
  catalogOpen: false,
  lastChangedKindId: null,
  view: 'table',
  animationsPaused: false,
  toasts: [],
};

/** Скільки тостів показуємо одночасно */
const TOASTS_MAX = 3;

const closeEditors = (state: UiState) => {
  state.editingFarmId = null;
  state.editingReactorId = null;
  state.reactorCreatorOpen = false;
  state.catalogOpen = false;
};

export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    farmEditorOpened: (state, action: PayloadAction<FarmId>) => {
      closeEditors(state);
      state.editingFarmId = action.payload;
    },
    reactorEditorOpened: (state, action: PayloadAction<ReactorId>) => {
      closeEditors(state);
      state.editingReactorId = action.payload;
    },
    reactorCreatorOpened: (state) => {
      closeEditors(state);
      state.reactorCreatorOpen = true;
    },
    catalogOpened: (state) => {
      closeEditors(state);
      state.catalogOpen = true;
    },
    editorClosed: closeEditors,
    viewSet: (state, action: PayloadAction<SystemView>) => {
      state.view = action.payload;
    },
    animationsPausedSet: (state, action: PayloadAction<boolean>) => {
      state.animationsPaused = action.payload;
    },
    toastShown: {
      reducer: (state, action: PayloadAction<Toast>) => {
        state.toasts = [...state.toasts, action.payload].slice(-TOASTS_MAX);
      },
      prepare: (toast: Omit<Toast, 'id' | 'details'> & { details?: string[] }) => ({
        payload: { ...toast, details: toast.details ?? [], id: createId('toast') },
      }),
    },
    toastDismissed: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder
      // Нове або клоноване господарство/реактор одразу відкривається в редакторі.
      .addCase(farmAdded, (state, action) => {
        closeEditors(state);
        state.editingFarmId = action.payload.id;
      })
      .addCase(farmCloned, (state, action) => {
        closeEditors(state);
        state.editingFarmId = action.payload.id;
      })
      .addCase(reactorAdded, (state, action) => {
        closeEditors(state);
        state.editingReactorId = action.payload.id;
      })
      .addCase(reactorCloned, (state, action) => {
        closeEditors(state);
        state.editingReactorId = action.payload.id;
      })
      .addCase(farmRemoved, (state, action) => {
        if (state.editingFarmId === action.payload) state.editingFarmId = null;
      })
      .addCase(reactorRemoved, (state, action) => {
        if (state.editingReactorId === action.payload) state.editingReactorId = null;
      })
      .addCase(farmAnimalCountSet, (state, action) => {
        state.lastChangedKindId = action.payload.kindId;
      })
      .addCase(scenarioLoaded, (state, action) => {
        closeEditors(state);
        state.lastChangedKindId = null;
        state.view = action.payload.view;
      })
      .addCase(scenarioReset, (state) => {
        closeEditors(state);
        state.lastChangedKindId = null;
        state.view = initialState.view;
      });
  },
});

export const {
  farmEditorOpened,
  reactorEditorOpened,
  reactorCreatorOpened,
  catalogOpened,
  editorClosed,
  viewSet,
  animationsPausedSet,
  toastShown,
  toastDismissed,
} = uiSlice.actions;
