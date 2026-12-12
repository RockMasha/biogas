import type { ReactorTypeId } from '@/types';
import type { SceneReactorType } from '../types/scene';

/** Шлях до сцени з урахуванням base у vite.config. */
export const SCENE_URL = `${import.meta.env.BASE_URL}scene/biogas-unit-3d.html`;

/** Ліміти сцени (MAX_FARMS, MAX_REACTORS у biogas-unit-3d.html): більше не малює. */
export const SCENE_MAX_FARMS = 12;
export const SCENE_MAX_REACTORS = 4;

/** Затримка перед відправкою стану в сцену, мс (рух слайдера не перебудовує сцену щокадру). */
export const SCENE_SEND_DEBOUNCE_MS = 150;

/** Скільки чекати знімок PNG від сцени, мс. */
export const SCENE_SNAPSHOT_TIMEOUT_MS = 4000;

/** Типи реакторів сайту → типи моделей у сцені. */
export const SCENE_REACTOR_TYPES: Record<ReactorTypeId, SceneReactorType> = {
  coveredLagoon: 'lagoon',
  plugFlow: 'plug_flow',
  cstr: 'complete_mix',
  fixedFilm: 'fixed_film',
  dryFermentation: 'dry_ferm',
};

/** Тип повідомлень сайт → сцена і сцена → сайт. */
export const SCENE_MESSAGE_TYPE = 'biogas';
export const SCENE_EVENT_TYPE = 'biogas:event';
