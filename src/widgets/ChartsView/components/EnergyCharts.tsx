import { memo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CHART_COLORS } from '@/shared/consts/chartColors';
import { formatEnergy, formatMass } from '@/shared/helpers/format';
import type { ChartData } from '@/store';
import {
  AXIS_LINE,
  AXIS_TICK,
  BAR_GAP,
  BAR_MAX_SIZE,
  BAR_RADIUS_RIGHT,
  BAR_RADIUS_UP,
  CEILING_MARK,
  CHART_HEIGHT,
  CHART_HEIGHT_SMALL,
  CURSOR_FILL,
  GRID_PROPS,
  shortTick,
  Y_AXIS_WIDTH,
} from '../consts/chartProps';
import { CeilingMark } from './CeilingMark';
import { ChartTooltip } from './ChartTooltip';

type ChartProps = {
  data: ChartData;
  animate: boolean;
};

const energyTick = (value: number) => formatEnergy(value);

type BarValueLabelProps = {
  x?: number | string;
  y?: number | string;
  width?: number | string;
  value?: unknown;
};

/** Значення праворуч від верху стовпчика, трохи нижче — не перетинається з рискою Eₘₐₓ над ним. */
const BarValueLabel = ({ x, y, width, value }: BarValueLabelProps) => {
  if (typeof value !== 'number') return null;
  return (
    <text
      x={Number(x) + Number(width) + CEILING_MARK.labelGap}
      y={Number(y) + CEILING_MARK.labelGap}
      dominantBaseline="hanging"
      fill="var(--color-text)"
      fontSize={12}
    >
      {formatEnergy(value)}
    </text>
  );
};

/** Невидима лінія серії-межі: видно лише риски CeilingMark (колір — для підказки) */
const CEILING_LINE = {
  stroke: CHART_COLORS.max,
  strokeOpacity: 0,
  activeDot: false,
  legendType: 'none',
  connectNulls: false,
} as const;

/** E вироблено і E_потр — стовпчики; Eₘₐₓ — пунктирна межа над стовпчиком E. */
export const SystemEnergyChart = memo(({ data, animate }: ChartProps) => {
  const rows = data.system.map((d) => ({ ...d, value: d.value ?? 0 }));
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
      <ComposedChart data={rows} margin={{ top: 24, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid {...GRID_PROPS} />
        <XAxis
          dataKey="name"
          tick={AXIS_TICK}
          axisLine={AXIS_LINE}
          tickLine={false}
          interval={0}
          tickFormatter={shortTick}
        />
        <YAxis
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
          width={Y_AXIS_WIDTH}
          tickFormatter={energyTick}
        />
        <Tooltip
          cursor={CURSOR_FILL}
          content={(props) => (
            <ChartTooltip {...props} skipEmpty format={(v) => formatEnergy(v, data.period)} />
          )}
        />
        <Bar
          dataKey="value"
          name="Енергія"
          maxBarSize={BAR_MAX_SIZE * 2}
          radius={BAR_RADIUS_UP}
          isAnimationActive={animate}
        >
          {rows.map((row) => (
            <Cell key={row.id} fill={row.color} />
          ))}
          <LabelList dataKey="value" content={BarValueLabel} />
        </Bar>
        <Line
          {...CEILING_LINE}
          dataKey="ceiling"
          name="Eₘₐₓ стеля"
          isAnimationActive={false}
          dot={(props) => (
            <CeilingMark
              key={`ceiling-${String(props.index)}`}
              {...props}
              label={(v) => `Eₘₐₓ ${formatEnergy(v)}`}
            />
          )}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
});
SystemEnergyChart.displayName = 'SystemEnergyChart';

/** E, що отримує ферма, vs E_потр — по фермах. */
export const FarmEnergyChart = memo(({ data, animate }: ChartProps) => (
  <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
    <BarChart data={data.farms} barGap={BAR_GAP} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
      <CartesianGrid {...GRID_PROPS} />
      <XAxis
        dataKey="name"
        tick={AXIS_TICK}
        axisLine={AXIS_LINE}
        tickLine={false}
        interval={0}
        tickFormatter={shortTick}
      />
      <YAxis
        tick={AXIS_TICK}
        axisLine={false}
        tickLine={false}
        width={Y_AXIS_WIDTH}
        tickFormatter={energyTick}
      />
      <Tooltip
        cursor={CURSOR_FILL}
        content={(props) => (
          <ChartTooltip {...props} format={(v) => formatEnergy(v, data.period)} />
        )}
      />
      <Bar
        dataKey="received"
        name="Отримує E"
        fill={CHART_COLORS.electric}
        maxBarSize={BAR_MAX_SIZE}
        radius={BAR_RADIUS_UP}
        isAnimationActive={animate}
      />
      <Bar
        dataKey="demand"
        name="Потреба E_потр"
        fill={CHART_COLORS.demand}
        maxBarSize={BAR_MAX_SIZE}
        radius={BAR_RADIUS_UP}
        isAnimationActive={animate}
      />
    </BarChart>
  </ResponsiveContainer>
));
FarmEnergyChart.displayName = 'FarmEnergyChart';

/** E → E_обігр + E_нетто: один горизонтальний стовпчик із двох сегментів. */
export const HeatSplitChart = memo(({ data, animate }: ChartProps) => {
  const rows = [
    {
      name: 'E',
      net: data.heatSplit.netKWh,
      heating: data.heatSplit.heatingCoveredKWh,
    },
  ];
  return (
    <ResponsiveContainer width="100%" height={CHART_HEIGHT_SMALL}>
      <BarChart data={rows} layout="vertical" margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid {...GRID_PROPS} vertical horizontal={false} />
        <XAxis
          type="number"
          tick={AXIS_TICK}
          axisLine={AXIS_LINE}
          tickLine={false}
          tickFormatter={energyTick}
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={AXIS_TICK}
          axisLine={false}
          tickLine={false}
          width={24}
        />
        <Tooltip
          cursor={CURSOR_FILL}
          content={(props) => (
            <ChartTooltip {...props} format={(v) => formatEnergy(v, data.period)} />
          )}
        />
        <Bar
          dataKey="net"
          name="E_нетто — фермам"
          stackId="e"
          fill={CHART_COLORS.electric}
          stroke={CHART_COLORS.surface}
          strokeWidth={2}
          maxBarSize={BAR_MAX_SIZE * 2}
          isAnimationActive={animate}
        />
        <Bar
          dataKey="heating"
          name="E_обігр — на обігрів"
          stackId="e"
          fill={CHART_COLORS.heat}
          stroke={CHART_COLORS.surface}
          strokeWidth={2}
          radius={BAR_RADIUS_RIGHT}
          maxBarSize={BAR_MAX_SIZE * 2}
          isAnimationActive={animate}
        />
      </BarChart>
    </ResponsiveContainer>
  );
});
HeatSplitChart.displayName = 'HeatSplitChart';

/** Завантаження реакторів: M_r — стовпчик, M_max,r — пунктирна межа над ним. */
export const ReactorLoadChart = memo(({ data, animate }: ChartProps) => (
  <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
    <ComposedChart data={data.reactors} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
      <CartesianGrid {...GRID_PROPS} />
      <XAxis
        dataKey="name"
        tick={AXIS_TICK}
        axisLine={AXIS_LINE}
        tickLine={false}
        interval={0}
        tickFormatter={shortTick}
      />
      <YAxis
        tick={AXIS_TICK}
        axisLine={false}
        tickLine={false}
        width={Y_AXIS_WIDTH}
        tickFormatter={(v: number) => formatMass(v)}
      />
      <Tooltip
        cursor={CURSOR_FILL}
        content={(props) => (
          <ChartTooltip {...props} skipEmpty format={(v) => formatMass(v, data.period)} />
        )}
      />
      <Bar
        dataKey="inflow"
        name="Надходить гною M_r"
        fill={CHART_COLORS.manure}
        maxBarSize={BAR_MAX_SIZE}
        radius={BAR_RADIUS_UP}
        isAnimationActive={animate}
      />
      <Line
        {...CEILING_LINE}
        dataKey="capacity"
        name="Пропускна здатність M_max"
        isAnimationActive={false}
        dot={(props) => <CeilingMark key={`ceiling-${String(props.index)}`} {...props} />}
      />
    </ComposedChart>
  </ResponsiveContainer>
));
ReactorLoadChart.displayName = 'ReactorLoadChart';
