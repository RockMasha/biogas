import type { AnimalKind } from './animal';
import type { Farm } from './farm';
import type { AllocationMode, Period, Season, SystemView } from './period';
import type { Reactor } from './reactor';

/** Позначка файлу сценарію BioGrid UA. */
export const SCENARIO_APP_ID = 'biogrid-ua';
export const SCENARIO_VERSION = 2;
/** Версія 1 — без режиму реактора; мігрується при імпорті. */
export const SCENARIO_SUPPORTED_VERSIONS = [1, SCENARIO_VERSION] as const;

/** Сценарій: усе, що зберігається в localStorage і JSON-файлі. */
export type Scenario = {
  app: typeof SCENARIO_APP_ID;
  version: typeof SCENARIO_VERSION;
  savedAt: string;
  name: string;
  farms: Farm[];
  reactors: Reactor[];
  /** Повний довідник: 4 види зі статті (з можливими змінами) + власні */
  animalKinds: AnimalKind[];
  simulation: {
    period: Period;
    season: Season;
    allocation: AllocationMode;
    efficiencyOverride: number | null;
  };
  view: SystemView;
};
