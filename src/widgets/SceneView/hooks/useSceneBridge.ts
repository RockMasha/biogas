import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import {
  SCENE_EVENT_TYPE,
  SCENE_MESSAGE_TYPE,
  SCENE_SEND_DEBOUNCE_MS,
  SCENE_SNAPSHOT_TIMEOUT_MS,
} from '../consts/scene';
import { resolveCssColor } from '../helpers/resolveCssColor';
import type { SceneSelection, SceneSystem } from '../types/scene';

type SceneEvent = { type: typeof SCENE_EVENT_TYPE; event: string; detail?: unknown };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isSceneEvent = (value: unknown): value is SceneEvent =>
  isRecord(value) && value.type === SCENE_EVENT_TYPE && typeof value.event === 'string';

const isSelection = (value: unknown): value is SceneSelection =>
  isRecord(value) &&
  (value.kind === 'farm' || value.kind === 'reactor') &&
  (typeof value.id === 'string' || typeof value.id === 'number');

type SceneBridgeOptions = {
  system: SceneSystem;
  onSelect: (selection: SceneSelection) => void;
  onError: (message: string) => void;
};

/**
 * Міст сайт ↔ 3D-сцена (iframe, postMessage). Повідомлення — лише на свій origin;
 * приймаємо лише від свого iframe з type 'biogas:event'. Після 'ready' і при кожній
 * зміні стану (з debounce) надсилаємо setSystem.
 */
export const useSceneBridge = (
  frameRef: RefObject<HTMLIFrameElement | null>,
  { system, onSelect, onError }: SceneBridgeOptions,
) => {
  const [ready, setReady] = useState(false);
  const snapshotRef = useRef<((dataUrl: string | null) => void) | null>(null);
  const handlersRef = useRef({ onSelect, onError });
  useEffect(() => {
    handlersRef.current = { onSelect, onError };
  }, [onSelect, onError]);

  const send = useCallback(
    (method: string, ...args: unknown[]) => {
      frameRef.current?.contentWindow?.postMessage(
        { type: SCENE_MESSAGE_TYPE, method, args },
        window.location.origin,
      );
    },
    [frameRef],
  );

  useEffect(() => {
    const handleMessage = (event: MessageEvent<unknown>) => {
      const frameWindow = frameRef.current?.contentWindow;
      if (!frameWindow || event.source !== frameWindow) return;
      if (event.origin !== window.location.origin || !isSceneEvent(event.data)) return;
      const { event: name, detail } = event.data;
      if (name === 'ready') {
        setReady(true);
      } else if (name === 'select' && isSelection(detail)) {
        handlersRef.current.onSelect({ kind: detail.kind, id: String(detail.id) });
      } else if (name === 'error') {
        handlersRef.current.onError(String(detail));
      } else if (name === 'snapshot') {
        snapshotRef.current?.(typeof detail === 'string' ? detail : null);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [frameRef]);

  // Стан → сцена: після ready і при кожній зміні, з невеликою затримкою
  useEffect(() => {
    if (!ready) return;
    const timer = window.setTimeout(() => {
      send('setSystem', {
        ...system,
        farms: system.farms.map((farm) => ({ ...farm, color: resolveCssColor(farm.color) })),
      });
    }, SCENE_SEND_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [ready, system, send]);

  /** Знімок поточного кадру сцени (data URL PNG) або null, якщо сцена не відповіла. */
  const requestSnapshot = useCallback(
    () =>
      new Promise<string | null>((resolve) => {
        if (!ready) {
          resolve(null);
          return;
        }
        const timer = window.setTimeout(() => finish(null), SCENE_SNAPSHOT_TIMEOUT_MS);
        function finish(dataUrl: string | null) {
          window.clearTimeout(timer);
          snapshotRef.current = null;
          resolve(dataUrl);
        }
        snapshotRef.current = finish;
        send('snapshot');
      }),
    [ready, send],
  );

  return { ready, requestSnapshot };
};
