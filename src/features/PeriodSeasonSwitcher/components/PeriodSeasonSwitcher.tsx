import { SegmentedControl, type SegmentOption } from '@/components/ui/SegmentedControl';
import { Tooltip } from '@/components/ui/Tooltip';
import { periodLabels, seasonLabels } from '@/shared/consts/dictionaries';
import { env } from '@/shared/consts/env';
import {
  periodSet,
  seasonSet,
  selectPeriod,
  selectSeason,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import type { Period, Season } from '@/types';
import styles from './PeriodSeasonSwitcher.module.scss';

const PERIOD_OPTIONS: SegmentOption<Period>[] = (['day', 'month', 'year'] as const).map(
  (value) => ({
    value,
    label: periodLabels[value],
  }),
);

const SEASON_OPTIONS: SegmentOption<Season>[] = (
  ['winter', 'spring', 'summer', 'autumn'] as const
).map((value) => ({ value, label: seasonLabels[value] }));

export const PeriodSeasonSwitcher = () => {
  const dispatch = useAppDispatch();
  const period = useAppSelector(selectPeriod);
  const season = useAppSelector(selectSeason);
  const seasonVisible = period !== 'year';

  return (
    <div className={styles.switcher}>
      <SegmentedControl
        groupLabel="Період"
        options={PERIOD_OPTIONS}
        value={period}
        onChange={(value) => dispatch(periodSet(value))}
      />
      {seasonVisible && (
        <SegmentedControl
          groupLabel="Сезон"
          options={SEASON_OPTIONS}
          value={season}
          onChange={(value) => dispatch(seasonSet(value))}
        />
      )}
      <Tooltip
        text={`Виробництво ділимо на період порівну (сезонний коефіцієнт поки однаковий). K змінюється з періодом і сезоном лише через обігрів: його рахуємо тільки взимку, за рік — ${env.period.winterMonths} зимові місяці.`}
      >
        <span className={styles.hint}>
          {seasonVisible && season !== 'winter'
            ? 'обігрів рахуємо лише взимку — спрощення моделі'
            : 'K змінюється лише через обігрів'}
        </span>
      </Tooltip>
    </div>
  );
};
