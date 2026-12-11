import type { CSSProperties } from 'react';
import { formatEnergy } from '@/shared/helpers/format';
import { energyScaleMarks } from '@/shared/helpers/scale';
import type { Period } from '@/types';
import styles from './EnergyScale.module.scss';

type EnergyScaleProps = {
  demandKWh: number;
  producedKWh: number;
  maxKWh: number | null;
  heatingKWh: number;
  period: Period;
};

const pos = (fraction: number): CSSProperties => ({ '--pos': fraction }) as CSSProperties;

/** Лінійний індикатор E_потр / E / E_max із сегментом обігріву (DESIGN.md 5.8). */
export const EnergyScale = ({
  demandKWh,
  producedKWh,
  maxKWh,
  heatingKWh,
  period,
}: EnergyScaleProps) => {
  const marks = energyScaleMarks({ demandKWh, producedKWh, maxKWh, heatingKWh });
  const showHeating = heatingKWh > 0 && producedKWh > 0;
  const description = [
    `Потреба ${formatEnergy(demandKWh, period)}`,
    `вироблено ${formatEnergy(producedKWh, period)}`,
    `стеля реакторів ${formatEnergy(maxKWh, period)}`,
    heatingKWh > 0 ? `на обігрів ${formatEnergy(heatingKWh, period)}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <figure className={styles.scale}>
      <div className={styles.bar} role="img" aria-label={description}>
        <span className={styles.produced} style={pos(marks.produced)} />
        {showHeating && (
          <span
            className={styles.heating}
            style={
              {
                '--from': marks.heatingFrom,
                '--to': marks.produced,
              } as CSSProperties
            }
          />
        )}
        {marks.max !== null && <span className={styles.maxTick} style={pos(marks.max)} />}
        <span className={styles.demandTick} style={pos(marks.demand)} />
      </div>
      <figcaption className={styles.legend}>
        <span className={styles.item}>
          <i className={`${styles.key} ${styles.keyDemand}`} aria-hidden />E<sub>потр</sub>{' '}
          {formatEnergy(demandKWh, period)}
        </span>
        <span className={styles.item}>
          <i className={`${styles.key} ${styles.keyProduced}`} aria-hidden />E{' '}
          {formatEnergy(producedKWh, period)}
        </span>
        <span className={styles.item}>
          <i className={`${styles.key} ${styles.keyMax}`} aria-hidden />E<sub>max</sub>{' '}
          {formatEnergy(maxKWh, period)}
        </span>
        {heatingKWh > 0 && (
          <span className={styles.item}>
            <i className={`${styles.key} ${styles.keyHeating}`} aria-hidden />E<sub>обігр</sub>{' '}
            {formatEnergy(heatingKWh, period)}
          </span>
        )}
      </figcaption>
    </figure>
  );
};
