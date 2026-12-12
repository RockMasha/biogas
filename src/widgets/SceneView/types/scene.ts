import type { FarmId, ReactorId, Season } from '@/types';

/** Типи реакторів у 3D-сцені (docs/3d-scene-HANDOFF.md). */
export type SceneReactorType = 'lagoon' | 'plug_flow' | 'complete_mix' | 'fixed_film' | 'dry_ferm';

export type SceneFarm = {
  id: FarmId;
  name: string;
  /** Колір господарства (CSS-змінна; у hex перетворює міст перед відправкою) */
  color: string;
  /** Самозабезпечення, % (за E_нетто); null — немає даних */
  K: number | null;
};

export type SceneReactor = {
  id: ReactorId;
  name: string;
  type: SceneReactorType;
  /** Завантаження M_r / M_max,r — частка 0..1, не % */
  load: number | null;
  heated: boolean;
};

/** Аргумент методу сцени setSystem. */
export type SceneSystem = {
  season: Season;
  farms: SceneFarm[];
  reactors: SceneReactor[];
};

/** Вибір обʼєкта кліком у сцені. */
export type SceneSelection = { kind: 'farm' | 'reactor'; id: string };
