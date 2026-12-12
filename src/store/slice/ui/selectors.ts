import type { UiState } from './uiSlice';

type State = { ui: UiState };

export const selectEditingFarmId = (state: State) => state.ui.editingFarmId;
export const selectEditingReactorId = (state: State) => state.ui.editingReactorId;
export const selectCatalogOpen = (state: State) => state.ui.catalogOpen;
export const selectReactorCreatorOpen = (state: State) => state.ui.reactorCreatorOpen;
export const selectLastChangedKindId = (state: State) => state.ui.lastChangedKindId;
export const selectView = (state: State) => state.ui.view;
export const selectAnimationsPaused = (state: State) => state.ui.animationsPaused;
export const selectToasts = (state: State) => state.ui.toasts;
