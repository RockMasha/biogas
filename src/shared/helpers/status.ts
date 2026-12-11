import { K_STATUS_THRESHOLDS } from '@/shared/consts/ui';

export type KStatus = 'ok' | 'warn' | 'bad' | 'none';

/** Статус самозабезпечення за K, % (null → немає даних). */
export const kStatus = (percent: number | null): KStatus => {
  if (percent === null) return 'none';
  if (percent >= K_STATUS_THRESHOLDS.ok) return 'ok';
  if (percent >= K_STATUS_THRESHOLDS.warn) return 'warn';
  return 'bad';
};

export const kStatusLabel: Record<KStatus, string> = {
  ok: 'вистачає',
  warn: 'частково',
  bad: 'не вистачає',
  none: 'немає даних',
};

export const kStatusSymbol: Record<KStatus, string> = {
  ok: '✅',
  warn: '⚠️',
  bad: '❌',
  none: '—',
};
