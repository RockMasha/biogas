import { useId, type ReactNode } from 'react';
import { NumberInput } from '@/components/ui/NumberInput';
import { Slider } from '@/components/ui/Slider';
import styles from './SliderField.module.scss';

type SliderFieldProps = {
  label: string;
  /** Іконка, позначка джерела тощо поруч із назвою */
  adornment?: ReactNode;
  min: number;
  max: number;
  step: number;
  value: number;
  /** Значення слайдера (вже коректне число) */
  onSliderChange: (value: number) => void;
  /** Сирий текст поля вводу — валідує батьківський компонент */
  onTextChange: (text: string) => void;
  unit: string;
  /** Текст для aria-valuetext, напр. «120 голів» */
  valueText: string;
  error?: string | null;
  hint?: ReactNode;
  action?: ReactNode;
};

/** Слайдер + числове поле + підказка/помилка. */
export const SliderField = ({
  label,
  adornment,
  min,
  max,
  step,
  value,
  onSliderChange,
  onTextChange,
  unit,
  valueText,
  error,
  hint,
  action,
}: SliderFieldProps) => {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className={styles.field}>
      <div className={styles.head}>
        <label htmlFor={`${id}-input`} className={styles.label}>
          {adornment}
          <span className={styles.labelText}>{label}</span>
        </label>
        <NumberInput
          id={`${id}-input`}
          value={value}
          onTextChange={onTextChange}
          unit={unit}
          invalid={Boolean(error)}
          describedBy={error || hint ? messageId : undefined}
        />
        {action}
      </div>
      <Slider
        id={`${id}-slider`}
        label={label}
        labelHidden
        min={min}
        max={max}
        step={step}
        value={Math.min(max, value)}
        onChange={onSliderChange}
        valueText={valueText}
      />
      {(error || hint) && (
        <p
          id={messageId}
          className={error ? styles.error : styles.hint}
          role={error ? 'alert' : undefined}
        >
          {error ?? hint}
        </p>
      )}
    </div>
  );
};
