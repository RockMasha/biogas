import { Alert } from '@/components/moduls/Alert';
import { EnergyScale } from '@/components/moduls/EnergyScale';
import { Gauge } from '@/components/moduls/Gauge';
import { StatCard } from '@/components/moduls/StatCard';
import { energyParts, massParts } from '@/shared/helpers/format';
import { selectPeriod, selectSystemResult, useAppSelector } from '@/store';
import styles from './SystemSummary.module.scss';

/** Права зона: результати системи, датчик K, шкала енергії, попередження (REQUIREMENTS 1.3). */
export const SystemSummary = () => {
  const period = useAppSelector(selectPeriod);
  const { totals, warnings } = useAppSelector(selectSystemResult);
  const energy = (v: number | null) => energyParts(v, period);
  const mass = (v: number | null) => massParts(v, period);

  return (
    <div className={styles.summary}>
      <h2 className={styles.title}>Результати системи</h2>

      <dl className={styles.metrics}>
        <StatCard
          size="metric"
          label="E — вироблено електроенергії"
          value={totals.producedKWh}
          format={energy}
          accent="var(--data-electric)"
        />
      </dl>

      <div className={styles.gauge}>
        <Gauge percent={totals.selfSufficiencyPercent} label="Самозабезпечення системи K" />
        <p className={styles.gaugeLabel}>K — самозабезпечення</p>
      </div>

      <dl className={styles.rows}>
        <StatCard
          label={
            <>
              E<sub>max</sub> стеля
            </>
          }
          value={totals.maxKWh}
          format={energy}
          accent="var(--data-max)"
        />
        <StatCard
          label={
            <>
              E<sub>обігр</sub> обігрів
            </>
          }
          value={totals.heatingKWh}
          format={energy}
          accent="var(--data-heat)"
        />
        <StatCard
          label={
            <>
              E<sub>нетто</sub> фермам
            </>
          }
          value={totals.netKWh}
          format={energy}
          accent="var(--data-electric)"
        />
        <StatCard
          label={
            <>
              E<sub>потр</sub> потреба
            </>
          }
          value={totals.demandKWh}
          format={energy}
        />
        <StatCard label="M гній" value={totals.manureT} format={mass} accent="var(--data-manure)" />
        <StatCard
          label={
            <>
              M<sub>надл</sub> надлишок
            </>
          }
          value={totals.surplusManureT}
          format={mass}
          accent="var(--data-manure)"
        />
      </dl>

      <EnergyScale
        demandKWh={totals.demandKWh}
        producedKWh={totals.producedKWh}
        maxKWh={totals.maxKWh}
        heatingKWh={totals.heatingKWh}
        period={period}
      />

      <div className={styles.alerts} aria-live="polite">
        {warnings.noReactors && <Alert tone="bad">Немає реакторів — додайте реактор.</Alert>}
        {warnings.noAnimals && <Alert tone="info">Немає тварин — додайте їх у господарство.</Alert>}
        {warnings.manureSurplus && (
          <Alert tone="warn">
            Гній не вміщається в реактори — додайте реактор або збільшіть розмір.
          </Alert>
        )}
        {/* Без тварин достатньо підказки «немає тварин» — попередження про обігрів було б шумом */}
        {warnings.heatingExceedsProduction && !warnings.noAnimals && (
          <Alert tone="bad">Обігрів забирає всю енергію — K = 0.</Alert>
        )}
        {warnings.liquidOnlyReactor && (
          <Alert tone="warn">Реактор з фіксованою плівкою — не для твердого гною.</Alert>
        )}
        {warnings.unheatedReactor && (
          <Alert tone="warn">
            Психрофільний реактор без обігріву: узимку реактор охолоне — модель цього не враховує.
          </Alert>
        )}
      </div>
    </div>
  );
};
