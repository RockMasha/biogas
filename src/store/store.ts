import { configureStore } from '@reduxjs/toolkit';
import { startPersistence } from './persistence';
import { animalCatalogSlice } from './slice/animalCatalog/animalCatalogSlice';
import { farmsSlice } from './slice/farms/farmsSlice';
import { reactorsSlice } from './slice/reactors/reactorsSlice';
import { simulationSlice } from './slice/simulation/simulationSlice';
import { uiSlice } from './slice/ui/uiSlice';

export const store = configureStore({
  reducer: {
    farms: farmsSlice.reducer,
    reactors: reactorsSlice.reducer,
    animalCatalog: animalCatalogSlice.reducer,
    simulation: simulationSlice.reducer,
    ui: uiSlice.reducer,
  },
});

startPersistence(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
