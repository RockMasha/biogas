import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ExportButton } from '@/features/ExportButton';
import { periodLabels, seasonLabels } from '@/shared/consts/dictionaries';
import {
  farmEditorOpened,
  reactorEditorOpened,
  selectSystemResult,
  toastShown,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { SCENE_MAX_FARMS, SCENE_MAX_REACTORS, SCENE_URL } from '../consts/scene';
import { toSceneSystem } from '../helpers/toSceneSystem';
import { useSceneBridge } from '../hooks/useSceneBridge';
import type { SceneSelection } from '../types/scene';
import styles from './SceneView.module.scss';

/**
 * Подання «Доміки»: готова 3D-сцена Three.js в iframe (public/scene, docs/3d-scene-HANDOFF.md).
 * Сцена нічого не рахує — показує результат моделі. Монтується лише на активній вкладці.
 */
export const SceneView = () => {
  const dispatch = useAppDispatch();
  const result = useAppSelector(selectSystemResult);
  const system = useMemo(() => toSceneSystem(result), [result]);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const handleSelect = useCallback(
    ({ kind, id }: SceneSelection) =>
      dispatch(kind === 'farm' ? farmEditorOpened(id) : reactorEditorOpened(id)),
    [dispatch],
  );
  const handleError = useCallback(
    (message: string) => {
      console.error('3D-сцена:', message);
      dispatch(toastShown({ tone: 'error', title: '3D-сцена: не вдалося показати стан' }));
    },
    [dispatch],
  );
  const { ready, requestSnapshot } = useSceneBridge(frameRef, {
    system,
    onSelect: handleSelect,
    onError: handleError,
  });

  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stageRef.current?.requestFullscreen();
  };

  const src = `${SCENE_URL}?embed=1&parent=${encodeURIComponent(window.location.origin)}`;
  const periodText =
    result.period === 'year'
      ? periodLabels[result.period]
      : `${periodLabels[result.period]} · ${seasonLabels[result.season]}`;
  const hiddenFarms = result.farms.length > SCENE_MAX_FARMS;
  const hiddenReactors = result.reactors.length > SCENE_MAX_REACTORS;
  const limits = [
    hiddenFarms && `${SCENE_MAX_FARMS} з ${result.farms.length} господарств`,
    hiddenReactors && `${SCENE_MAX_REACTORS} з ${result.reactors.length} реакторів`,
  ].filter(Boolean);

  return (
    <div className={styles.view}>
      <div className={styles.head}>
        <h2 className={styles.title}>Доміки · {periodText}</h2>
        <div className={styles.actions}>
          <Button size="sm" onClick={toggleFullscreen} disabled={!ready}>
            На весь екран
          </Button>
          <ExportButton title="Доміки" getPngDataUrl={requestSnapshot} />
        </div>
      </div>

      <div className={styles.stage} ref={stageRef}>
        <iframe
          ref={frameRef}
          className={styles.frame}
          src={src}
          title={`3D-сцена: ${result.farms.length} господарств, ${result.reactors.length} реакторів`}
        />
        {!ready && <p className={styles.loading}>Завантаження 3D-сцени…</p>}
        {fullscreen && (
          <Button size="sm" onClick={toggleFullscreen}>
            Закрити
          </Button>
        )}
      </div>

      <div className={styles.notes}>
        {result.period === 'year' && <p>Сцена показує зиму.</p>}
        {limits.length > 0 && <p className={styles.limit}>У 3D показано {limits.join(' і ')}.</p>}
        <p>
          Вікна світяться при K ≥ 100 % · рівень у реакторі — завантаження · вогник — обігрів · клік
          по амбару чи реактору відкриває редактор. Режим, розмір реактора й тварини у 3D не
          показуються; вітряк — декор.
        </p>
      </div>
    </div>
  );
};
