import { useRef, type ReactNode } from 'react';
import { ChartCard, type LegendItem } from '@/components/moduls/ChartCard';
import { Gauge } from '@/components/moduls/Gauge';
import { ExportButton } from '@/features/ExportButton';
import { CHART_COLORS } from '@/shared/consts/chartColors';
import { periodLabels, seasonLabels } from '@/shared/consts/dictionaries';
import { formatEnergy, formatPercent, formatShare } from '@/shared/helpers/format';
import { kStatus, kStatusLabel, kStatusSymbol } from '@/shared/helpers/status';
import { usePrefersReducedMotion } from '@/shared/hooks/usePrefersReducedMotion';
import { selectChartData, useAppSelector } from '@/store';
import styles from './ChartsView.module.scss';
import {
  FarmEnergyChart,
  HeatSplitChart,
  ReactorLoadChart,
  SystemEnergyChart,
} from './EnergyCharts';
import { ShareDonut } from './ShareDonut';

type ExportableCardProps = {
  title: string;
  subtitle?: string;
  legend?: readonly LegendItem[];
  note?: ReactNode;
  children: ReactNode;
};

/** Картка графіка з власною кнопкою експорту PNG/SVG. */
const ExportableCard = ({ title, subtitle, legend, note, children }: ExportableCardProps) => {
  const ref = useRef<HTMLElement>(null);
  return (
    <ChartCard
      ref={ref}
      title={title}
      subtitle={subtitle}
      legend={legend}
      note={note}
      actions={<ExportButton title={title} getImageNode={() => ref.current} />}
    >
      {children}
    </ChartCard>
  );
};

/** Подання «Графіки» (docs/REQUIREMENTS.md, розділ 6). */
export const ChartsView = () => {
  const data = useAppSelector(selectChartData);
  const reducedMotion = usePrefersReducedMotion();
  const viewRef = useRef<HTMLDivElement>(null);
  const animate = !reducedMotion;
  const period = data.period;
  const periodText =
    period === 'year'
      ? periodLabels[period]
      : `${periodLabels[period]} · ${seasonLabels[data.season]}`;

  const heatNote = data.noHeatedReactors
    ? 'Реактори без обігріву (психрофільний режим): E обігр = 0.'
    : data.heatingExceedsProduction
      ? `Обігрів більший за виробництво: не покрито ${formatEnergy(data.heatSplit.heatingUncoveredKWh, period)}.`
      : undefined;

  return (
    <div className={styles.view} ref={viewRef}>
      <div className={styles.viewHead}>
        <h2 className={styles.viewTitle}>Графіки · {periodText}</h2>
        <ExportButton title="Графіки" getImageNode={() => viewRef.current} />
      </div>

      <div className={styles.grid}>
        <ExportableCard
          title="Система: E, Eₘₐₓ і потреба"
          subtitle={`кВт·год за період: ${periodLabels[period].toLowerCase()}`}
        >
          <SystemEnergyChart data={data} animate={animate} />
        </ExportableCard>

        <ExportableCard
          title="Куди йде енергія"
          subtitle="E = E_обігр + E_нетто"
          legend={[
            {
              id: 'net',
              label: 'E_нетто — фермам',
              color: CHART_COLORS.electric,
              value: formatEnergy(data.heatSplit.netKWh, period),
            },
            {
              id: 'heat',
              label: 'E_обігр — обігрів',
              color: CHART_COLORS.heat,
              value: formatEnergy(data.heatSplit.heatingCoveredKWh, period),
            },
          ]}
          note={heatNote}
        >
          <HeatSplitChart data={data} animate={animate} />
        </ExportableCard>

        <ExportableCard
          title="Господарства: отримують E і потребують"
          legend={[
            { id: 'received', label: 'Отримує E', color: CHART_COLORS.electric },
            { id: 'demand', label: 'Потреба E_потр', color: CHART_COLORS.demand },
          ]}
          note={data.farms.length === 0 ? 'Немає господарств.' : undefined}
        >
          <FarmEnergyChart data={data} animate={animate} />
        </ExportableCard>

        <ExportableCard
          title="Завантаження реакторів"
          legend={[
            { id: 'inflow', label: 'Надходить гною M_r', color: CHART_COLORS.manure },
            {
              id: 'capacity',
              label: 'Пропускна здатність M_max',
              color: CHART_COLORS.max,
              shape: 'ceiling',
            },
          ]}
          note={data.reactors.length === 0 ? 'Немає реакторів.' : undefined}
        >
          <ReactorLoadChart data={data} animate={animate} />
        </ExportableCard>

        <ExportableCard
          title="Внесок за видами тварин"
          subtitle="частка у виробленій E (за метаном)"
          legend={data.species.map((s) => ({
            id: s.id,
            label: s.name,
            color: s.color,
            value: `${formatShare(s.share)} · ${formatEnergy(s.value)}`,
          }))}
          note={data.species.length === 0 ? 'Немає тварин — додайте їх у господарство.' : undefined}
        >
          <ShareDonut
            slices={data.species}
            totalKWh={data.totalProducedKWh}
            period={period}
            animate={animate}
          />
        </ExportableCard>

        <ExportableCard
          title="Внесок господарств у систему"
          subtitle="частка у виробленій E (за метаном)"
          legend={data.farmShares.map((f) => ({
            id: f.id,
            label: f.name,
            color: f.color,
            value: `${formatShare(f.share)} · ${formatEnergy(f.value)}`,
          }))}
          note={data.farmShares.length === 0 ? 'Жодне господарство ще не дає гною.' : undefined}
        >
          <ShareDonut
            slices={data.farmShares}
            totalKWh={data.totalProducedKWh}
            period={period}
            animate={animate}
          />
        </ExportableCard>

        <div className={styles.wide}>
          <ExportableCard
            title="Самозабезпечення K господарств"
            subtitle="✅ ≥ 100 % · ⚠️ 50–99 % · ❌ < 50 %"
          >
            <ul className={styles.gauges}>
              {data.farms.map((farm) => {
                const status = kStatus(farm.selfSufficiencyPercent);
                return (
                  <li key={farm.id} className={styles.gaugeItem}>
                    <Gauge
                      size="ring"
                      percent={farm.selfSufficiencyPercent}
                      label={`K ${farm.name}`}
                    />
                    <span className={styles.gaugeText}>
                      <span className={styles.gaugeName}>{farm.name}</span>
                      <span className={styles.gaugeValue}>
                        {formatPercent(farm.selfSufficiencyPercent)}{' '}
                        <span aria-hidden>{kStatusSymbol[status]}</span> {kStatusLabel[status]}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </ExportableCard>
        </div>
      </div>
    </div>
  );
};
