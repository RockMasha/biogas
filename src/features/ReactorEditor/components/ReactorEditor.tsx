import { useState } from 'react';
import { Badge } from '@/components/moduls/Badge';
import { SliderField } from '@/components/moduls/SliderField';
import { StatCard } from '@/components/moduls/StatCard';
import { TextInput } from '@/components/ui/TextInput';
import { operatingModeLabels, seasonLabels } from '@/shared/consts/dictionaries';
import { operatingModes, reactorTypes } from '@/shared/consts/env';
import { HRT_SLIDER_STEP_DAYS, NAME_MAX_LENGTH } from '@/shared/consts/ui';
import { hrtRangeFor } from '@/shared/helpers/biogas/reactors';
import {
  energyParts,
  formatNumber,
  formatRangeOrApprox,
  massParts,
  powerParts,
  productivityParts,
  productivityUnit,
  shareParts,
  volumeParts,
} from '@/shared/helpers/format';
import { nameSchema, rangeSchema, validate } from '@/shared/helpers/validation';
import {
  reactorHrtSet,
  reactorModeChanged,
  reactorRenamed,
  reactorSizeChanged,
  reactorTypeChanged,
  selectPeriod,
  selectReactorById,
  selectReactorResultById,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import type { ReactorId } from '@/types';
import { formatRange } from '../helpers/range';
import { ModePicker } from './ModePicker';
import styles from './ReactorEditor.module.scss';
import { SizePicker } from './SizePicker';
import { TypePicker } from './TypePicker';

type ReactorEditorProps = {
  reactorId: ReactorId;
};

const reactorNameSchema = nameSchema(NAME_MAX_LENGTH);

/** Редактор реактора: тип, режим, HRT, розмір (docs/REQUIREMENTS.md, розділ 4). */
export const ReactorEditor = ({ reactorId }: ReactorEditorProps) => {
  const dispatch = useAppDispatch();
  const reactor = useAppSelector((state) => selectReactorById(state, reactorId));
  const result = useAppSelector((state) => selectReactorResultById(state, reactorId));
  const period = useAppSelector(selectPeriod);
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [hrtError, setHrtError] = useState<string | null>(null);

  if (!reactor) return null;
  const mode = operatingModes[reactor.modeId];
  const hrt = hrtRangeFor(reactorTypes[reactor.typeId], mode);
  const reference = `довідка: ${formatRangeOrApprox(mode.reference.min, mode.reference.max)} ${productivityUnit(mode.reference.gas)}`;

  const handleName = (text: string) => {
    setNameDraft(text);
    const parsed = validate(reactorNameSchema, text);
    setNameError(parsed.ok ? null : parsed.error);
    if (parsed.ok) dispatch(reactorRenamed({ id: reactor.id, name: parsed.value }));
  };

  const handleHrtText = (text: string) => {
    const parsed = validate(rangeSchema(hrt.minDays, hrt.maxDays, 'діб'), text);
    setHrtError(parsed.ok ? null : parsed.error);
    if (parsed.ok) dispatch(reactorHrtSet({ id: reactor.id, hrtDays: parsed.value }));
  };

  return (
    <div className={styles.editor}>
      <section className={styles.section}>
        <label htmlFor="reactor-name" className={styles.label}>
          Назва
        </label>
        <TextInput
          id="reactor-name"
          size="lg"
          value={nameDraft ?? reactor.name}
          onChange={handleName}
          maxLength={NAME_MAX_LENGTH}
          invalid={Boolean(nameError)}
          describedBy={nameError ? 'reactor-name-error' : undefined}
        />
        {nameError && (
          <p id="reactor-name-error" className={styles.error} role="alert">
            {nameError}
          </p>
        )}
      </section>

      <TypePicker
        idPrefix="reactor"
        value={reactor.typeId}
        onChange={(typeId) => {
          setHrtError(null);
          dispatch(reactorTypeChanged({ id: reactor.id, typeId }));
        }}
      />

      <ModePicker
        idPrefix="reactor"
        typeId={reactor.typeId}
        value={reactor.modeId}
        onChange={(modeId) => {
          setHrtError(null);
          dispatch(reactorModeChanged({ id: reactor.id, modeId }));
        }}
      />

      <section className={styles.section}>
        <SliderField
          label="Час перебування HRT"
          adornment={<Badge kind="reference" text="таблиця команди" />}
          min={hrt.minDays}
          max={hrt.maxDays}
          step={HRT_SLIDER_STEP_DAYS}
          value={reactor.hrtDays}
          onSliderChange={(value) => {
            setHrtError(null);
            dispatch(reactorHrtSet({ id: reactor.id, hrtDays: value }));
          }}
          onTextChange={handleHrtText}
          unit="діб"
          valueText={`${formatNumber(reactor.hrtDays)} діб`}
          error={hrtError}
          hint={`Діапазон режиму «${operatingModeLabels[reactor.modeId].toLowerCase()}»: ${formatRange(hrt.minDays, hrt.maxDays, 'діб')}. Чим менший HRT, тим більше гною реактор переробляє.`}
        />
      </section>

      <SizePicker
        idPrefix="reactor"
        modeId={reactor.modeId}
        value={reactor.sizeId}
        onChange={(sizeId) => dispatch(reactorSizeChanged({ id: reactor.id, sizeId }))}
      />

      {result && (
        <section className={styles.section} aria-label="Розраховані величини реактора">
          <h3 className={styles.title}>Розраховані величини</h3>
          <dl className={styles.stats}>
            <StatCard label="Обʼєм V" value={result.geometry.volumeM3} format={volumeParts} />
            <StatCard
              label="Пропускна здатність M_max"
              value={result.capacityT}
              format={(v) => massParts(v, period)}
            />
            <StatCard
              label="Надходить гною M_r"
              value={result.inflowT}
              format={(v) => massParts(v, period)}
            />
            <StatCard label="Завантаження" value={result.loadShare} format={shareParts} />
            <StatCard
              label="Продуктивність, модель"
              value={result.methaneProductivity}
              format={productivityParts}
              hint={reference}
            />
            <StatCard
              label={`Тепловтрати Q (${seasonLabels[result.heatLossSeason].toLowerCase()})`}
              value={result.heatLoss.totalW}
              format={powerParts}
              hint={result.heated ? 'з обігрівом' : 'без обігріву'}
            />
            <StatCard
              label="E_обігр за період"
              value={result.heatingKWh}
              format={(v) => energyParts(v, period)}
            />
          </dl>
        </section>
      )}
    </div>
  );
};
