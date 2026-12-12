import { useState } from 'react';
import { Badge } from '@/components/moduls/Badge';
import { SliderField } from '@/components/moduls/SliderField';
import { Button } from '@/components/ui/Button';
import { SegmentedControl, type SegmentOption } from '@/components/ui/SegmentedControl';
import {
  OPERATING_MODE_IDS,
  operatingModeShortLabels,
  SEASON_IDS,
} from '@/shared/consts/dictionaries';
import { env } from '@/shared/consts/env';
import { EFFICIENCY_SLIDER } from '@/shared/consts/ui';
import { formatNumber } from '@/shared/helpers/format';
import { rangeSchema, validate } from '@/shared/helpers/validation';
import { TextInput } from '@/components/ui/TextInput';
import { NAME_MAX_LENGTH } from '@/shared/consts/ui';
import {
  allocationSet,
  efficiencySet,
  scenarioRenamed,
  selectScenarioName,
  selectAllocation,
  selectModelConstants,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import type { AllocationMode } from '@/types';
import styles from './AllocationSettings.module.scss';

const ALLOCATION_OPTIONS: SegmentOption<AllocationMode>[] = [
  { value: 'proportional', label: 'Пропорційно' },
  { value: 'needsFirst', label: 'Спільний котел' },
];

const allocationHint: Record<AllocationMode, string> = {
  proportional:
    'Кожне господарство отримує частку енергії, пропорційну внеску його гною (за метаном).',
  needsFirst:
    'Уся енергія — у спільний котел: усі господарства мають однакове K (до 100 %), надлишок іде в мережу.',
};

const efficiencySchema = rangeSchema(EFFICIENCY_SLIDER.min, EFFICIENCY_SLIDER.max, '');

export const AllocationSettings = () => {
  const dispatch = useAppDispatch();
  const allocation = useAppSelector(selectAllocation);
  const constants = useAppSelector(selectModelConstants);
  const efficiency = constants.energy.chpElectricEfficiency;
  const isDefaultEfficiency = efficiency === env.energy.chpElectricEfficiency;
  const [efficiencyError, setEfficiencyError] = useState<string | null>(null);
  const scenarioName = useAppSelector(selectScenarioName);

  const handleEfficiencyText = (text: string) => {
    const result = validate(efficiencySchema, text);
    setEfficiencyError(result.ok ? null : result.error);
    if (result.ok) dispatch(efficiencySet(result.value));
  };

  const fixed = [
    {
      label: 'q — енергія метану',
      value: `${formatNumber(constants.energy.methaneEnergyKWhPerM3, 3)} кВт·год/м³`,
      badge: <Badge kind="article" text="зі статті [A]" />,
    },
    {
      label: `Tᵢ — у реакторі (${OPERATING_MODE_IDS.map((id) => operatingModeShortLabels[id]).join(' / ')})`,
      value: `${OPERATING_MODE_IDS.map((id) => formatNumber(constants.operatingModes[id].innerTempC)).join(' / ')} °C`,
      badge: <Badge kind="reference" text="таблиця команди" />,
    },
    {
      label: 'Tₑ — зовні (зима / весна / літо / осінь)',
      value: `${SEASON_IDS.map((id) => formatNumber(constants.heat.outdoorTempC[id])).join(' / ')} °C`,
      badge: <Badge kind="assumption" />,
    },
    {
      label: 'T_ґр — ґрунт',
      value: `${formatNumber(constants.heat.groundTempC)} °C`,
      badge: <Badge kind="article" text="зі статті [T]" />,
    },
    {
      label: 'ρ — густина гною',
      value: `${formatNumber(constants.manureDensityTPerM3)} т/м³`,
      badge: <Badge kind="assumption" />,
    },
  ];

  return (
    <div className={styles.settings}>
      <section className={styles.section}>
        <label htmlFor="scenario-name" className={styles.title}>
          Назва сценарію
        </label>
        <TextInput
          id="scenario-name"
          value={scenarioName}
          onChange={(value) => dispatch(scenarioRenamed(value))}
          maxLength={NAME_MAX_LENGTH}
        />
        <p className={styles.hint}>Потрапляє в підпис експорту (PNG, SVG, CSV).</p>
      </section>

      <section className={styles.section}>
        <SegmentedControl
          groupLabel="Розподіл енергії"
          size="sm"
          options={ALLOCATION_OPTIONS}
          value={allocation}
          onChange={(value) => dispatch(allocationSet(value))}
        />
        <p className={styles.hint}>{allocationHint[allocation]}</p>
      </section>

      <section className={styles.section}>
        <SliderField
          label="η — ККД когенератора"
          adornment={
            <Badge
              kind={isDefaultEfficiency ? 'article' : 'assumption'}
              text={isDefaultEfficiency ? 'зі статті [A]' : 'змінено'}
            />
          }
          min={EFFICIENCY_SLIDER.min}
          max={EFFICIENCY_SLIDER.max}
          step={EFFICIENCY_SLIDER.step}
          value={efficiency}
          onSliderChange={(value) => {
            setEfficiencyError(null);
            dispatch(efficiencySet(value));
          }}
          onTextChange={handleEfficiencyText}
          unit=""
          valueText={`η ${formatNumber(efficiency, 2)}`}
          error={efficiencyError}
          action={
            !isDefaultEfficiency && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEfficiencyError(null);
                  dispatch(efficiencySet(null));
                }}
              >
                як у статті
              </Button>
            )
          }
        />
      </section>

      <section className={styles.section}>
        <h3 className={styles.title}>Константи моделі (лише показ)</h3>
        <dl className={styles.constants}>
          {fixed.map((item) => (
            <div key={item.label} className={styles.constant}>
              <dt>{item.label}</dt>
              <dd>
                {item.value} {item.badge}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};
