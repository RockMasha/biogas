import { useMemo, useRef } from 'react';
import { DataTable, type DataTableColumn } from '@/components/moduls/DataTable';
import { Icon } from '@/components/ui/Icon';
import { ExportButton } from '@/features/ExportButton';
import {
  operatingModeLabels,
  periodLabels,
  reactorSizeLabels,
  reactorTypeLabels,
  seasonLabels,
} from '@/shared/consts/dictionaries';
import { displaySeason } from '@/shared/helpers/biogas/period';
import type { FarmResult, ReactorResult } from '@/shared/helpers/biogas/system';
import {
  formatEnergy,
  formatInteger,
  formatMass,
  formatNumber,
  formatPercent,
  formatPowerW,
  formatShare,
  formatVolume,
} from '@/shared/helpers/format';
import { kStatus, kStatusLabel, kStatusSymbol } from '@/shared/helpers/status';
import {
  selectAnimalKinds,
  selectFarmTableRows,
  selectFarms,
  selectReactorTableRows,
  selectReactorTotals,
  selectSystemResult,
  useAppSelector,
} from '@/store';
import styles from './TableView.module.scss';

const StatusCell = ({ percent }: { percent: number | null }) => {
  const status = kStatus(percent);
  return (
    <span className={`${styles.status} ${styles[status]}`} title={kStatusLabel[status]}>
      <span aria-hidden>{kStatusSymbol[status]}</span>
      <span className={styles.srOnly}>{kStatusLabel[status]}</span>
    </span>
  );
};

/** Подання «Таблиця»: господарства й реактори з сортуванням (REQUIREMENTS, розділ 6). */
export const TableView = () => {
  const result = useAppSelector(selectSystemResult);
  const reactorTotals = useAppSelector(selectReactorTotals);
  const farms = useAppSelector(selectFarms);
  const kinds = useAppSelector(selectAnimalKinds);
  const farmRows = useAppSelector(selectFarmTableRows);
  const reactorRows = useAppSelector(selectReactorTableRows);
  const viewRef = useRef<HTMLDivElement>(null);
  const farmsRef = useRef<HTMLDivElement>(null);
  const reactorsRef = useRef<HTMLDivElement>(null);
  const { totals, period } = result;

  const farmColumns = useMemo((): DataTableColumn<FarmResult>[] => {
    const countOf = (farmId: string, kindId: string) =>
      farms.find((f) => f.id === farmId)?.animals[kindId] ?? 0;
    const kindColumns = result.species.flatMap((species): DataTableColumn<FarmResult>[] => {
      const kind = kinds.find((k) => k.id === species.kindId);
      if (!kind) return [];
      return [
        {
          id: `kind-${kind.id}`,
          header: (
            <span className={styles.kindHeader}>
              <Icon name={kind.icon} size="sm" />
              {kind.name}
            </span>
          ),
          headerLabel: kind.name,
          align: 'right',
          render: (row) => formatInteger(countOf(row.id, kind.id)),
          sortValue: (row) => countOf(row.id, kind.id),
          footer: formatInteger(species.count),
        },
      ];
    });
    return [
      {
        id: 'name',
        header: 'Господарство',
        render: (row) => (
          <span className={styles.name}>
            <span className={styles.dot} style={{ background: row.color }} aria-hidden />
            {row.name}
          </span>
        ),
        sortValue: (row) => row.name,
        footer: 'Разом',
      },
      ...kindColumns,
      {
        id: 'manure',
        header: 'M',
        headerLabel: 'Маса гною',
        align: 'right',
        render: (row) => formatMass(row.manureT),
        sortValue: (row) => row.manureT,
        footer: formatMass(totals.manureT),
      },
      {
        id: 'contribution',
        header: 'E (внесок)',
        align: 'right',
        render: (row) => formatEnergy(row.contributionKWh),
        sortValue: (row) => row.contributionKWh,
        footer: formatEnergy(totals.producedKWh),
      },
      {
        id: 'demand',
        header: (
          <>
            E<sub>потр</sub>
          </>
        ),
        headerLabel: 'Споживання',
        align: 'right',
        render: (row) => formatEnergy(row.demandKWh),
        sortValue: (row) => row.demandKWh,
        footer: formatEnergy(totals.demandKWh),
      },
      {
        id: 'k',
        header: 'K',
        headerLabel: 'Самозабезпечення',
        align: 'right',
        render: (row) => formatPercent(row.selfSufficiencyPercent),
        sortValue: (row) => row.selfSufficiencyPercent,
        footer: formatPercent(totals.selfSufficiencyPercent),
      },
      {
        id: 'status',
        header: 'Статус',
        render: (row) => <StatusCell percent={row.selfSufficiencyPercent} />,
        sortValue: (row) => row.selfSufficiencyPercent,
        footer: <StatusCell percent={totals.selfSufficiencyPercent} />,
      },
    ];
  }, [result.species, kinds, farms, totals]);

  const heatSeason = displaySeason(period, result.season);
  const reactorColumns = useMemo(
    (): DataTableColumn<ReactorResult>[] => [
      {
        id: 'name',
        header: 'Реактор',
        render: (row) => (
          <span className={styles.name}>
            {row.heated && <Icon name="flame" size="sm" title="з обігрівом" />}
            {row.name}
          </span>
        ),
        sortValue: (row) => row.name,
        footer: 'Разом',
      },
      {
        id: 'type',
        header: 'Тип · розмір',
        render: (row) => (
          <span className={styles.stack}>
            {reactorTypeLabels[row.typeId]}
            <span className={styles.muted}>{reactorSizeLabels[row.sizeId]}</span>
          </span>
        ),
        sortValue: (row) => reactorTypeLabels[row.typeId],
      },
      {
        id: 'mode',
        header: 'Режим',
        render: (row) => (
          <span className={styles.stack}>
            {operatingModeLabels[row.modeId]}
            <span className={styles.muted}>{row.heated ? 'з обігрівом' : 'без обігріву'}</span>
          </span>
        ),
        sortValue: (row) => row.innerTempC,
      },
      {
        id: 'innerTemp',
        header: 'Tᵢ',
        headerLabel: 'Температура в реакторі',
        align: 'right',
        render: (row) => `${formatNumber(row.innerTempC)} °C`,
        sortValue: (row) => row.innerTempC,
      },
      {
        id: 'yieldFactor',
        header: 'k',
        headerLabel: 'Коефіцієнт виходу газу режиму',
        align: 'right',
        render: (row) => formatNumber(row.yieldFactor),
        sortValue: (row) => row.yieldFactor,
      },
      {
        id: 'volume',
        header: 'V',
        headerLabel: 'Обʼєм',
        align: 'right',
        render: (row) => formatVolume(row.geometry.volumeM3),
        sortValue: (row) => row.geometry.volumeM3,
        footer: formatVolume(reactorTotals.volumeM3),
      },
      {
        id: 'hrt',
        header: 'HRT',
        align: 'right',
        render: (row) => `${formatNumber(row.hrtDays)} діб`,
        sortValue: (row) => row.hrtDays,
      },
      {
        id: 'capacity',
        header: (
          <>
            M<sub>max</sub>
          </>
        ),
        headerLabel: 'Пропускна здатність',
        align: 'right',
        render: (row) => formatMass(row.capacityT),
        sortValue: (row) => row.capacityT,
        footer: formatMass(reactorTotals.capacityT),
      },
      {
        id: 'inflow',
        header: (
          <>
            M<sub>r</sub>
          </>
        ),
        headerLabel: 'Надходження гною',
        align: 'right',
        render: (row) => formatMass(row.inflowT),
        sortValue: (row) => row.inflowT,
        footer: formatMass(reactorTotals.inflowT),
      },
      {
        id: 'processed',
        header: (
          <>
            M<sub>оброб</sub>
          </>
        ),
        headerLabel: 'Перероблено',
        align: 'right',
        render: (row) => formatMass(row.processedT),
        sortValue: (row) => row.processedT,
        footer: formatMass(reactorTotals.processedT),
      },
      {
        id: 'load',
        header: 'Завант.',
        headerLabel: 'Завантаження',
        align: 'right',
        render: (row) => (
          <span className={row.loadShare !== null && row.loadShare > 1 ? styles.over : undefined}>
            {formatShare(row.loadShare)}
          </span>
        ),
        sortValue: (row) => row.loadShare,
        footer: formatShare(reactorTotals.loadShare),
      },
      {
        id: 'heatLoss',
        header: 'Q',
        headerLabel: `Тепловтрати (${seasonLabels[heatSeason].toLowerCase()})`,
        align: 'right',
        render: (row) => formatPowerW(row.heatLoss.totalW),
        sortValue: (row) => row.heatLoss.totalW,
        footer: formatPowerW(reactorTotals.heatLossW),
      },
      {
        id: 'heating',
        header: (
          <>
            E<sub>обігр</sub>
          </>
        ),
        headerLabel: 'Енергія на обігрів',
        align: 'right',
        render: (row) => formatEnergy(row.heatingKWh),
        sortValue: (row) => row.heatingKWh,
        footer: formatEnergy(reactorTotals.heatingKWh),
      },
    ],
    [reactorTotals, heatSeason],
  );

  const periodNote = `за період: ${periodLabels[period].toLowerCase()}`;

  return (
    <div className={styles.view} ref={viewRef}>
      <div className={styles.viewHead}>
        <h2 className={styles.viewTitle}>Таблиці · {periodNote}</h2>
        <ExportButton title="Таблиці" getImageNode={() => viewRef.current} />
      </div>
      <div className={styles.block} ref={farmsRef}>
        <div className={styles.blockActions}>
          <ExportButton
            title="Таблиця господарств"
            tableRows={farmRows}
            getImageNode={() => farmsRef.current}
          />
        </div>
        <DataTable
          caption="Господарства"
          columns={farmColumns}
          rows={result.farms}
          getRowKey={(row) => row.id}
          showFooter
          emptyText="Немає господарств"
        />
      </div>
      <div className={styles.block} ref={reactorsRef}>
        <div className={styles.blockActions}>
          <ExportButton
            title="Таблиця реакторів"
            tableRows={reactorRows}
            getImageNode={() => reactorsRef.current}
          />
        </div>
        <DataTable
          caption="Реактори"
          columns={reactorColumns}
          rows={result.reactors}
          getRowKey={(row) => row.id}
          showFooter
          emptyText="Немає реакторів"
        />
      </div>
      <p className={styles.note}>
        Q — тепловтрати при Tᵢ режиму й Tₑ сезону (для року — зима); E<sub>обігр</sub> рахується в
        усі сезони, психрофільні реактори — без обігріву. CSV — у фіксованих одиницях (кВт·год, т)
        для Excel.
      </p>
    </div>
  );
};
