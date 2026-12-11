import { useId, useState, type FormEvent } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { TextInput } from '@/components/ui/TextInput';
import { env } from '@/shared/consts/env';
import { NAME_MAX_LENGTH } from '@/shared/consts/ui';
import { manureKgPerDayToTPerYear } from '@/shared/helpers/biogas/animals';
import {
  nameSchema,
  optionalTextSchema,
  positiveSchema,
  shareSchema,
} from '@/shared/helpers/validation';
import { customKindAdded, useAppDispatch } from '@/store';
import type { AnimalIcon } from '@/types';
import { manureUnitLabels, SOURCE_MAX_LENGTH, type ManureUnit } from '../consts/catalog';
import styles from './AnimalCatalog.module.scss';
import { IconPicker } from './IconPicker';

const formSchema = z.object({
  name: nameSchema(NAME_MAX_LENGTH),
  manure: positiveSchema,
  biogas: positiveSchema,
  methane: shareSchema,
  source: optionalTextSchema(SOURCE_MAX_LENGTH),
});

type Draft = { name: string; manure: string; biogas: string; methane: string; source: string };
type DraftKey = keyof Draft;

const EMPTY_DRAFT: Draft = { name: '', manure: '', biogas: '', methane: '', source: '' };

const UNIT_OPTIONS = (['kgPerDay', 'tPerYear'] as const).map((value) => ({
  value,
  label: manureUnitLabels[value],
}));

/** Форма нового виду тварин (docs/REQUIREMENTS.md, розділ 3). */
export const CustomKindForm = () => {
  const dispatch = useAppDispatch();
  const id = useId();
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [icon, setIcon] = useState<AnimalIcon>('horse');
  const [unit, setUnit] = useState<ManureUnit>('kgPerDay');
  const [errors, setErrors] = useState<Partial<Record<DraftKey, string>>>({});
  const [added, setAdded] = useState<string | null>(null);

  const set = (key: DraftKey) => (value: string) => setDraft((prev) => ({ ...prev, [key]: value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const parsed = formSchema.safeParse(draft);
    if (!parsed.success) {
      const next: Partial<Record<DraftKey, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (typeof key === 'string' && key in EMPTY_DRAFT && !next[key as DraftKey]) {
          next[key as DraftKey] = issue.message;
        }
      }
      setErrors(next);
      return;
    }
    const { name, manure, biogas, methane, source } = parsed.data;
    dispatch(
      customKindAdded({
        name,
        icon,
        source,
        manureTPerYear:
          unit === 'kgPerDay' ? manureKgPerDayToTPerYear(manure, env.period.daysInYear) : manure,
        biogasM3PerT: biogas,
        methaneShare: methane,
      }),
    );
    setErrors({});
    setDraft(EMPTY_DRAFT);
    setAdded(name);
  };

  const field = (key: DraftKey, label: string, unitLabel?: string, placeholder?: string) => {
    const inputId = `${id}-${key}`;
    return (
      <div className={styles.param}>
        <label htmlFor={inputId} className={styles.paramLabel}>
          {label}
          {unitLabel && <span className={styles.unitHint}> · {unitLabel}</span>}
        </label>
        <TextInput
          id={inputId}
          value={draft[key]}
          onChange={set(key)}
          invalid={Boolean(errors[key])}
          describedBy={errors[key] ? `${inputId}-error` : undefined}
          placeholder={placeholder}
        />
        {errors[key] && (
          <p id={`${inputId}-error`} className={styles.error} role="alert">
            {errors[key]}
          </p>
        )}
      </div>
    );
  };

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <h4 className={styles.kindName}>Новий вид</h4>
      {field('name', 'Назва', undefined, 'Напр. «Коні»')}
      <IconPicker value={icon} onChange={setIcon} label="Іконка нового виду" />
      <SegmentedControl
        groupLabel="Одиниці m"
        size="sm"
        options={UNIT_OPTIONS}
        value={unit}
        onChange={setUnit}
      />
      {field('manure', 'm — скільки гною дає одна тварина', manureUnitLabels[unit])}
      {field('biogas', 'Y — вихід біогазу', 'м³ на 1 т гною')}
      {field('methane', 'φ — частка метану в біогазі', 'від 0 до 1')}
      {field('source', 'Джерело', undefined, 'Вкажіть джерело даних (стаття, довідник)')}
      <p className={styles.hint}>
        Y і φ обовʼязкові — без них формула не працює. Вкажіть джерело: у моделі вид буде позначено
        «власне джерело».
      </p>
      <div className={styles.cardActions}>
        <Button variant="accent" type="submit" size="sm">
          <Icon name="plus" size="sm" />
          Додати вид
        </Button>
        <span className={styles.hint} role="status" aria-live="polite">
          {added && `«${added}» додано — вид уже доступний у редакторі господарства.`}
        </span>
      </div>
    </form>
  );
};
