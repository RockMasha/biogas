import { reactorSizeLabels } from '@/shared/consts/dictionaries';
import {
  formatArea,
  formatEnergy,
  formatMass,
  formatPercent,
  formatPowerW,
  formatShare,
  formatVolume,
} from '@/shared/helpers/format';
import {
  selectPeriod,
  selectReactorSizeReference,
  selectSystemTotals,
  useAppSelector,
} from '@/store';
import styles from './SystemPage.module.scss';

/** Етап 1: тимчасова сторінка для ручної перевірки математики. Повний UI — етап 2. */
export const SystemPage = () => {
  const period = useAppSelector(selectPeriod);
  const totals = useAppSelector(selectSystemTotals);
  const sizes = useAppSelector(selectReactorSizeReference);

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>BioGrid UA</h1>
      <p className={styles.lead}>
        Цифрова модель біогазової системи господарств. Інтерфейс — у розробці.
      </p>

      <section className={styles.section}>
        <h2>Розміри реакторів — тепловтрати взимку</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Розмір</th>
              <th>V</th>
              <th>A накриття</th>
              <th>Q</th>
              <th>Частка накриття</th>
            </tr>
          </thead>
          <tbody>
            {sizes.map(({ size, geometry, winterHeatLoss }) => (
              <tr key={size.id}>
                <td>{reactorSizeLabels[size.id]}</td>
                <td>{formatVolume(geometry.volumeM3)}</td>
                <td>{formatArea(geometry.coverAreaM2)}</td>
                <td>{formatPowerW(winterHeatLoss.totalW)}</td>
                <td>{formatShare(winterHeatLoss.coverShare)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className={styles.section}>
        <h2>Система</h2>
        <dl className={styles.stats}>
          <dt>E</dt>
          <dd>{formatEnergy(totals.producedKWh, period)}</dd>
          <dt>E_max</dt>
          <dd>{formatEnergy(totals.maxKWh, period)}</dd>
          <dt>E_обігр</dt>
          <dd>{formatEnergy(totals.heatingKWh, period)}</dd>
          <dt>E_нетто</dt>
          <dd>{formatEnergy(totals.netKWh, period)}</dd>
          <dt>M</dt>
          <dd>{formatMass(totals.manureT, period)}</dd>
          <dt>K</dt>
          <dd>{formatPercent(totals.selfSufficiencyPercent)}</dd>
        </dl>
      </section>
    </main>
  );
};
