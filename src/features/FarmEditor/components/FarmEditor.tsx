import { useState } from 'react';
import { Badge } from '@/components/moduls/Badge';
import { SliderField } from '@/components/moduls/SliderField';
import { StatCard } from '@/components/moduls/StatCard';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { NumberInput } from '@/components/ui/NumberInput';
import { TextInput } from '@/components/ui/TextInput';
import { isArticleAnimalId } from '@/shared/consts/dictionaries';
import { env } from '@/shared/consts/env';
import { FARM_COLORS } from '@/shared/consts/farmColors';
import { NAME_MAX_LENGTH } from '@/shared/consts/ui';
import { energyParts, formatInteger, massParts, percentParts } from '@/shared/helpers/format';
import {
  headCountSchema,
  nameSchema,
  nonNegativeSchema,
  validate,
} from '@/shared/helpers/validation';
import {
  catalogOpened,
  farmAnimalCountSet,
  farmAnimalRemoved,
  farmColorChanged,
  farmConsumptionSet,
  farmRenamed,
  selectAnimalKinds,
  selectFarmById,
  selectFarmResultById,
  selectPeriod,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import type { AnimalKind, FarmId } from '@/types';
import styles from './FarmEditor.module.scss';

type FarmEditorProps = {
  farmId: FarmId;
};

const farmNameSchema = nameSchema(NAME_MAX_LENGTH);

const sliderMaxFor = (kind: AnimalKind): number =>
  isArticleAnimalId(kind.id) ? env.sliderMax[kind.id] : env.sliderMax.custom;

/** Редактор господарства: назва, колір, тварини, споживання (docs/REQUIREMENTS.md, розділ 2). */
export const FarmEditor = ({ farmId }: FarmEditorProps) => {
  const dispatch = useAppDispatch();
  const farm = useAppSelector((state) => selectFarmById(state, farmId));
  const result = useAppSelector((state) => selectFarmResultById(state, farmId));
  const kinds = useAppSelector(selectAnimalKinds);
  const period = useAppSelector(selectPeriod);

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const setError = (key: string, error: string | null) =>
    setErrors((prev) => ({ ...prev, [key]: error }));

  if (!farm) return null;

  const kindsOnFarm = kinds.filter((kind) => kind.id in farm.animals);
  const kindsToAdd = kinds.filter((kind) => !(kind.id in farm.animals));
  const nameError = errors.name ?? null;

  const handleName = (text: string) => {
    setNameDraft(text);
    const parsed = validate(farmNameSchema, text);
    setError('name', parsed.ok ? null : parsed.error);
    if (parsed.ok) dispatch(farmRenamed({ id: farm.id, name: parsed.value }));
  };

  const setCount = (kindId: string, count: number) =>
    dispatch(farmAnimalCountSet({ id: farm.id, kindId, count }));

  const handleCountText = (kindId: string, text: string) => {
    const parsed = validate(headCountSchema, text);
    setError(kindId, parsed.ok ? null : parsed.error);
    if (parsed.ok) setCount(kindId, parsed.value);
  };

  const handleConsumptionText = (text: string) => {
    const parsed = validate(nonNegativeSchema, text);
    setError('consumption', parsed.ok ? null : parsed.error);
    if (parsed.ok) dispatch(farmConsumptionSet({ id: farm.id, kWhPerYear: parsed.value }));
  };

  return (
    <div className={styles.editor}>
      <section className={styles.section}>
        <label htmlFor="farm-name" className={styles.label}>
          Назва
        </label>
        <TextInput
          id="farm-name"
          size="lg"
          value={nameDraft ?? farm.name}
          onChange={handleName}
          maxLength={NAME_MAX_LENGTH}
          invalid={Boolean(nameError)}
          describedBy={nameError ? 'farm-name-error' : undefined}
        />
        {nameError && (
          <p id="farm-name-error" className={styles.error} role="alert">
            {nameError}
          </p>
        )}
        <div
          className={styles.colors}
          role="radiogroup"
          aria-label="Колір господарства на графіках"
        >
          {FARM_COLORS.map((color, index) => (
            <button
              key={color}
              type="button"
              role="radio"
              aria-checked={farm.color === color}
              aria-label={`Колір ${index + 1}`}
              className={`${styles.swatch} ${farm.color === color ? styles.swatchActive : ''}`}
              style={{ background: color }}
              onClick={() => dispatch(farmColorChanged({ id: farm.id, color }))}
            />
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="farm-animals-title">
        <h3 id="farm-animals-title" className={styles.title}>
          Тварини
        </h3>
        {kindsOnFarm.length === 0 && (
          <p className={styles.hint}>Додайте види тварин, що є в господарстві.</p>
        )}
        {kindsOnFarm.map((kind) => {
          const count = farm.animals[kind.id] ?? 0;
          return (
            <SliderField
              key={kind.id}
              label={kind.name}
              adornment={
                <>
                  <Icon name={kind.icon} />
                  {kind.origin === 'article' ? (
                    <Badge kind="article" source={kind.source} />
                  ) : (
                    <Badge kind="custom" source={kind.source} />
                  )}
                </>
              }
              min={0}
              max={sliderMaxFor(kind)}
              step={1}
              value={count}
              onSliderChange={(value) => {
                setError(kind.id, null);
                setCount(kind.id, value);
              }}
              onTextChange={(text) => handleCountText(kind.id, text)}
              unit="голів"
              valueText={`${formatInteger(count)} голів`}
              error={errors[kind.id] ?? null}
              action={
                <IconButton
                  icon="close"
                  variant="plain"
                  label={`Прибрати «${kind.name}» з господарства`}
                  onClick={() => dispatch(farmAnimalRemoved({ id: farm.id, kindId: kind.id }))}
                />
              }
            />
          );
        })}
        <Button variant="ghost" size="sm" onClick={() => dispatch(catalogOpened())}>
          Свій вид тварин — у довіднику ↗
        </Button>
        {kindsToAdd.length > 0 && (
          <div className={styles.addKinds}>
            {kindsToAdd.map((kind) => (
              <Button key={kind.id} size="sm" onClick={() => setCount(kind.id, 0)}>
                <Icon name="plus" size="sm" />
                <Icon name={kind.icon} size="sm" />
                {kind.name}
              </Button>
            ))}
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.consumptionHead}>
          <label htmlFor="farm-consumption" className={styles.title}>
            Споживання електроенергії E<sub>потр</sub>
          </label>
          <Badge kind="assumption" />
        </div>
        <NumberInput
          id="farm-consumption"
          value={farm.consumptionKWhPerYear}
          onTextChange={handleConsumptionText}
          unit="кВт·год/рік"
          invalid={Boolean(errors.consumption)}
          describedBy="farm-consumption-message"
        />
        <p
          id="farm-consumption-message"
          className={errors.consumption ? styles.error : styles.hint}
          role={errors.consumption ? 'alert' : undefined}
        >
          {errors.consumption ??
            'За рік: візьміть з рахунків за електроенергію; це припущення команди. Для дня й місяця перераховується автоматично.'}
        </p>
      </section>

      {result && (
        <section className={styles.section} aria-label="Показники господарства">
          <h3 className={styles.title}>Показники за період</h3>
          <dl className={styles.stats}>
            <StatCard label="Гній, M" value={result.manureT} format={(v) => massParts(v, period)} />
            <StatCard
              label="Внесок в E"
              value={result.contributionKWh}
              format={(v) => energyParts(v, period)}
            />
            <StatCard
              label="Отримує енергії"
              value={result.allocatedKWh}
              format={(v) => energyParts(v, period)}
            />
            <StatCard
              label="Потреба, E_потр"
              value={result.demandKWh}
              format={(v) => energyParts(v, period)}
            />
            <StatCard
              label="Самозабезпечення, K"
              value={result.selfSufficiencyPercent}
              format={percentParts}
            />
          </dl>
        </section>
      )}
    </div>
  );
};
