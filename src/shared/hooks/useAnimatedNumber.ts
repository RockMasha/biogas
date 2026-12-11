import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

/** Тривалість «підрахунку» чисел (docs/DESIGN.md, розділ 7), мс */
const COUNT_DURATION_MS = 300;

const easeOut = (t: number): number => 1 - (1 - t) ** 3;

/** Плавно веде показане число до нового значення; null і reduced-motion — без анімації. */
export const useAnimatedNumber = (target: number | null): number | null => {
  const reducedMotion = usePrefersReducedMotion();
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);

  useEffect(() => {
    const from = shownRef.current;
    if (reducedMotion || target === null || from === null || from === target) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / COUNT_DURATION_MS);
      const value = from + (target - from) * easeOut(t);
      shownRef.current = value;
      setShown(value);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reducedMotion]);

  return shown;
};
