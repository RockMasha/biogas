import type { UiState } from './uiSlice';

type State = { ui: UiState };

export const selectSelectedFarmId = (state: State) => state.ui.selectedFarmId;
export const selectSelectedReactorId = (state: State) => state.ui.selectedReactorId;
export const selectView = (state: State) => state.ui.view;
export const selectTheme = (state: State) => state.ui.theme;
