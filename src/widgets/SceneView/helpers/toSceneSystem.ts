import type { SystemResult } from '@/shared/helpers/biogas/system';
import { SCENE_REACTOR_TYPES } from '../consts/scene';
import type { SceneSystem } from '../types/scene';

/**
 * Результат моделі → дані для setSystem 3D-сцени. Нічого не рахує заново:
 * K — самозабезпечення господарства, load — M_r / M_max,r, heated — з режиму реактора.
 * Для періоду «Рік» сцена показує зиму.
 */
export const toSceneSystem = (result: SystemResult): SceneSystem => ({
  season: result.period === 'year' ? 'winter' : result.season,
  farms: result.farms.map((farm) => ({
    id: farm.id,
    name: farm.name,
    color: farm.color,
    K: farm.selfSufficiencyPercent,
  })),
  reactors: result.reactors.map((reactor) => ({
    id: reactor.id,
    name: reactor.name,
    type: SCENE_REACTOR_TYPES[reactor.typeId],
    load: reactor.loadShare,
    heated: reactor.heated,
  })),
});
