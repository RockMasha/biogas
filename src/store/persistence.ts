import type { Store } from '@reduxjs/toolkit';
import { buildScenario, parseScenarioJson, scenarioToJson } from '@/shared/helpers/scenario';
import type { Scenario } from '@/types';
import { scenarioLoaded } from './actions';
import { selectScenarioParts } from './slice/simulation/selectors';
import { toastShown } from './slice/ui/uiSlice';

// Автозбереження в localStorage (docs/REQUIREMENTS.md, 6.2). Усі звернення — у try/catch:
// приватний режим, переповнене сховище тощо не мають ламати застосунок.

const STORAGE_KEY = 'biogrid-ua/scenario';
/** Затримка збереження після останньої зміни, мс (рух слайдера не пише на кожен кадр) */
const SAVE_DELAY_MS = 300;

type PersistedState = Parameters<typeof selectScenarioParts>[0];

const readStored = (): string | null => {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const writeStored = (scenario: Scenario): void => {
  try {
    window.localStorage.setItem(STORAGE_KEY, scenarioToJson(scenario));
  } catch {
    // Сховище недоступне — працюємо без автозбереження.
  }
};

/** Відновлює збережений сценарій і вмикає автозбереження. */
export const startPersistence = (store: Store<PersistedState>): void => {
  const stored = readStored();
  if (stored !== null) {
    parseScenarioJson(stored).match(
      (scenario) => store.dispatch(scenarioLoaded(scenario)),
      (error) =>
        store.dispatch(
          toastShown({
            tone: 'error',
            title: `Збережений стан не вдалося відновити: ${error.message.toLowerCase()}. Відкрито стан за замовчуванням.`,
            details: error.details,
          }),
        ),
    );
  }

  let timer: number | undefined;
  let lastParts = selectScenarioParts(store.getState());
  store.subscribe(() => {
    const parts = selectScenarioParts(store.getState());
    if (parts === lastParts) return;
    lastParts = parts;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => writeStored(buildScenario(parts, new Date())), SAVE_DELAY_MS);
  });
};
