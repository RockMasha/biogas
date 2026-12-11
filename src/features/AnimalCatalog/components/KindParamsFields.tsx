import { useId, useState } from 'react';
import { NumberInput } from '@/components/ui/NumberInput';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { env } from '@/shared/consts/env';
import {
  manureKgPerDayToTPerYear,
  manureTPerYearToKgPerDay,
} from '@/shared/helpers/biogas/animals';
import { formatPlain } from '@/shared/helpers/format';
import { positiveSchema, shareSchema, validate } from '@/shared/helpers/validation';
import type { AnimalParams } from '@/types';
import { manureUnitLabels, PARAM_INPUT_DIGITS, type ManureUnit } from '../consts/catalog';
import styles from './AnimalCatalog.module.scss';

type KindParamsFieldsProps = {
  params: AnimalParams;
  /** Викликається лише з коректними значеннями (m — завжди в т/рік) */
  onChange: (changes: Partial<AnimalParams>) => void;
  /** Показувати перемикач кг/добу ↔ т/рік (для власних видів) */
  unitToggle?: boolean;
};

const UNIT_OPTIONS = (['kgPerDay', 'tPerYear'] as const).map((value) => ({
  value,
  label: manureUnitLabels[value],
}));

const formatParam = (value: number) => formatPlain(value, PARAM_INPUT_DIGITS);

/** Поля m, Y, φ з валідацією (zod) і перемикачем одиниць для m. */
export const KindParamsFields = ({
  params,
  onChange,
  unitToggle = false,
}: KindParamsFieldsProps) => {
  const id = useId();
  const [unit, setUnit] = useState<ManureUnit>('tPerYear');
  const [errors, setErrors] = useState<Record<string, string | null>>({});
  const days = env.period.daysInYear;

  const manureShown =
    unit === 'kgPerDay'
      ? manureTPerYearToKgPerDay(params.manureTPerYear, days)
      : params.manureTPerYear;

  const handle = (key: keyof AnimalParams, text: string) => {
    const parsed = validate(key === 'methaneShare' ? shareSchema : positiveSchema, text);
    setErrors((prev) => ({ ...prev, [key]: parsed.ok ? null : parsed.error }));
    if (!parsed.ok) return;
    const value =
      key === 'manureTPerYear' && unit === 'kgPerDay'
        ? manureKgPerDayToTPerYear(parsed.value, days)
        : parsed.value;
    onChange({ [key]: value });
  };

  const fields: { key: keyof AnimalParams; label: string; unit: string; value: number }[] = [
    {
      key: 'manureTPerYear',
      label: 'm — гній від 1 тварини',
      unit: manureUnitLabels[unit],
      value: manureShown,
    },
    { key: 'biogasM3PerT', label: 'Y — вихід біогазу', unit: 'м³/т', value: params.biogasM3PerT },
    { key: 'methaneShare', label: 'φ — частка метану', unit: '0–1', value: params.methaneShare },
  ];

  return (
    <div className={styles.params}>
      {unitToggle && (
        <SegmentedControl
          groupLabel="Одиниці m"
          size="sm"
          options={UNIT_OPTIONS}
          value={unit}
          onChange={setUnit}
        />
      )}
      {fields.map((field) => {
        const inputId = `${id}-${field.key}`;
        const error = errors[field.key];
        return (
          <div key={field.key} className={styles.param}>
            <label htmlFor={inputId} className={styles.paramLabel}>
              {field.label}
            </label>
            <NumberInput
              // Перемикання одиниць має оновити текст у полі
              key={field.key === 'manureTPerYear' ? unit : field.key}
              id={inputId}
              value={field.value}
              formatValue={formatParam}
              onTextChange={(text) => handle(field.key, text)}
              unit={field.unit}
              invalid={Boolean(error)}
              describedBy={error ? `${inputId}-error` : undefined}
            />
            {error && (
              <p id={`${inputId}-error`} className={styles.error} role="alert">
                {error}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
};
