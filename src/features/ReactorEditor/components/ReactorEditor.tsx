import { useState } from 'react';
import { Badge } from '@/components/moduls/Badge';
import { ChoiceCard } from '@/components/moduls/ChoiceCard';
import { SliderField } from '@/components/moduls/SliderField';
import { StatCard } from '@/components/moduls/StatCard';
import { TextInput } from '@/components/ui/TextInput';
import { Toggle } from '@/components/ui/Toggle';
import {
  REACTOR_TYPE_IDS,
  reactorSizeLabels,
  reactorTypeLabels,
} from '@/shared/consts/dictionaries';
import { reactorTypes } from '@/shared/consts/env';
import { HRT_SLIDER_STEP_DAYS, NAME_MAX_LENGTH } from '@/shared/consts/ui';
import {
  EMPTY_VALUE,
  energyParts,
  formatNumber,
  formatPowerW,
  formatVolume,
  massParts,
  powerParts,
  shareParts,
  volumeParts,
} from '@/shared/helpers/format';
import { nameSchema, rangeSchema, validate } from '@/shared/helpers/validation';
import {
  reactorHeatingSet,
  reactorHrtSet,
  reactorRenamed,
  reactorSizeChanged,
  reactorTypeChanged,
  selectPeriod,
  selectReactorById,
  selectReactorResultById,
  selectReactorSizeReference,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import type { ReactorId, ReactorType } from '@/types';
import { reactorSizeBadges, reactorTypeBadges, reactorTypeNotes } from '../consts/reactorBadges';
import styles from './ReactorEditor.module.scss';

type ReactorEditorProps = {
  reactorId: ReactorId;
};

const reactorNameSchema = nameSchema(NAME_MAX_LENGTH);

const range = (min: number | null, max: number | null, unit: string): string => {
  if (min === null && max === null) return EMPTY_VALUE;
  if (max === null) return `від ${formatNumber(min)} ${unit}`;
  if (min === null) return `до ${formatNumber(max)} ${unit}`;
  return `${formatNumber(min)}–${formatNumber(max)} ${unit}`;
};

const heatingText = (type: ReactorType): string => {
  if (type.heatingToggleable) return 'обігрів: перемикач';
  return type.heated ? 'обігрів: потрібен' : 'обігрів: не потрібен';
};

/** Редактор реактора: тип, HRT, обігрів, розмір (docs/REQUIREMENTS.md, розділ 4). */
export const ReactorEditor = ({ reactorId }: ReactorEditorProps) => {
  const dispatch = useAppDispatch();
  const reactor = useAppSelector((state) => selectReactorById(state, reactorId));
  const result = useAppSelector((state) => selectReactorResultById(state, reactorId));
  const sizes = useAppSelector(selectReactorSizeReference);
  const period = useAppSelector(selectPeriod);
  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [hrtError, setHrtError] = useState<string | null>(null);

  if (!reactor) return null;
  const type = reactorTypes[reactor.typeId];

  const handleName = (text: string) => {
    setNameDraft(text);
    const parsed = validate(reactorNameSchema, text);
    setNameError(parsed.ok ? null : parsed.error);
    if (parsed.ok) dispatch(reactorRenamed({ id: reactor.id, name: parsed.value }));
  };

  const handleHrtText = (text: string) => {
    const parsed = validate(rangeSchema(type.hrtMinDays, type.hrtMaxDays, 'діб'), text);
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

      <section className={styles.section}>
        <h3 id="reactor-type-title" className={styles.title}>
          Тип
        </h3>
        <div className={styles.cards} role="radiogroup" aria-labelledby="reactor-type-title">
          {REACTOR_TYPE_IDS.map((typeId) => {
            const t = reactorTypes[typeId];
            return (
              <ChoiceCard
                key={typeId}
                title={reactorTypeLabels[typeId]}
                selected={reactor.typeId === typeId}
                onSelect={() => {
                  setHrtError(null);
                  dispatch(reactorTypeChanged({ id: reactor.id, typeId }));
                }}
                badges={reactorTypeBadges[typeId].map((badge) => (
                  <Badge key={badge.kind} kind={badge.kind} text={badge.text} />
                ))}
              >
                СР {range(t.dryMatterMinPercent, t.dryMatterMaxPercent, '%')} · навантаження{' '}
                {range(t.organicLoadMin, t.organicLoadMax, 'кг ХСК/(м³·добу)')} · HRT{' '}
                {range(t.hrtMinDays, t.hrtMaxDays, 'діб')} · {heatingText(t)}
                {reactorTypeNotes[typeId] && (
                  <>
                    <br />
                    {reactorTypeNotes[typeId]}
                  </>
                )}
              </ChoiceCard>
            );
          })}
        </div>
      </section>

      <section className={styles.section}>
        <SliderField
          label="Час перебування HRT"
          adornment={<Badge kind="reference" text="[1], [2]" />}
          min={type.hrtMinDays}
          max={type.hrtMaxDays}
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
          hint={`Діапазон типу: ${range(type.hrtMinDays, type.hrtMaxDays, 'діб')}. Чим менший HRT, тим більше гною реактор переробляє.`}
        />
        {type.heatingToggleable ? (
          <Toggle
            id="reactor-heating"
            label="Обігрів реактора взимку"
            checked={reactor.heated}
            onChange={(heated) => dispatch(reactorHeatingSet({ id: reactor.id, heated }))}
          />
        ) : (
          <p className={styles.hint}>
            {type.heated
              ? 'Обігрів увімкнено — цей тип потребує підігріву.'
              : 'Без обігріву — цей тип працює без підігріву.'}
          </p>
        )}
      </section>

      <section className={styles.section}>
        <h3 id="reactor-size-title" className={styles.title}>
          Розмір
        </h3>
        <div className={styles.sizeCards} role="radiogroup" aria-labelledby="reactor-size-title">
          {sizes.map(({ size, geometry, winterHeatLoss }) => {
            const badge = reactorSizeBadges[size.id];
            return (
              <ChoiceCard
                key={size.id}
                title={reactorSizeLabels[size.id]}
                selected={reactor.sizeId === size.id}
                onSelect={() => dispatch(reactorSizeChanged({ id: reactor.id, sizeId: size.id }))}
                badges={<Badge kind={badge.kind} text={badge.text} />}
              >
                D {formatNumber(size.diameterM)} м
                <br />V {formatVolume(geometry.volumeM3)}
                <br />Q взимку {formatPowerW(winterHeatLoss.totalW)}
              </ChoiceCard>
            );
          })}
        </div>
      </section>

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
              label="Тепловтрати Q взимку"
              value={result.winterHeatLoss.totalW}
              format={powerParts}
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
