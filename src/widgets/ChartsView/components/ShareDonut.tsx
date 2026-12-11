import { memo } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { CHART_COLORS } from '@/shared/consts/chartColors';
import { formatEnergy } from '@/shared/helpers/format';
import type { Period } from '@/types';
import { CHART_HEIGHT, DONUT } from '../consts/chartProps';
import { ChartTooltip } from './ChartTooltip';
import styles from './ChartsView.module.scss';

export type DonutSlice = { id: string; name: string; value: number; color: string };

type ShareDonutProps = {
  slices: readonly DonutSlice[];
  totalKWh: number;
  period: Period;
  animate: boolean;
};

/** Донат часток із підсумком у центрі; зазор 2px між сегментами — кольором фону. */
export const ShareDonut = memo(({ slices, totalKWh, period, animate }: ShareDonutProps) => (
  <div className={styles.donut}>
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <PieChart>
        <Pie
          data={[...slices]}
          dataKey="value"
          nameKey="name"
          innerRadius={DONUT.inner}
          outerRadius={DONUT.outer}
          stroke={CHART_COLORS.surface}
          strokeWidth={DONUT.gap}
          startAngle={90}
          endAngle={-270}
          isAnimationActive={animate}
        >
          {slices.map((slice) => (
            <Cell key={slice.id} fill={slice.color} />
          ))}
        </Pie>
        <Tooltip
          content={(props) => <ChartTooltip {...props} format={(v) => formatEnergy(v, period)} />}
        />
      </PieChart>
    </ResponsiveContainer>
    <div className={styles.donutCenter} aria-hidden>
      <span className={styles.donutValue}>{formatEnergy(totalKWh)}</span>
      <span className={styles.donutLabel}>усього E</span>
    </div>
  </div>
));
ShareDonut.displayName = 'ShareDonut';
