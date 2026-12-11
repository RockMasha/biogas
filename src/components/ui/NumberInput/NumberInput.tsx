import { useState, type ChangeEvent } from 'react';
import styles from './NumberInput.module.scss';

type NumberInputProps = {
  id: string;
  /** Підпис для скрінрідера, якщо поле не має видимого <label> */
  ariaLabel?: string;
  value: number;
  /** Сирий текст поля — перевіряє й перетворює батьківський компонент (zod) */
  onTextChange: (text: string) => void;
  unit?: string;
  invalid?: boolean;
  describedBy?: string;
};

/**
 * Числове поле з власним текстовим станом: поки користувач друкує, значення з props
 * не перезаписує текст; після blur показується актуальне значення.
 */
export const NumberInput = ({
  id,
  ariaLabel,
  value,
  onTextChange,
  unit,
  invalid = false,
  describedBy,
}: NumberInputProps) => {
  const [draft, setDraft] = useState<string | null>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.currentTarget.value);
    onTextChange(event.currentTarget.value);
  };

  return (
    <span className={`${styles.wrapper} ${invalid ? styles.invalid : ''}`}>
      <input
        id={id}
        className={styles.input}
        type="text"
        inputMode="decimal"
        value={draft ?? String(value)}
        onChange={handleChange}
        onFocus={() => setDraft(String(value))}
        onBlur={() => setDraft(null)}
        aria-label={ariaLabel}
        aria-invalid={invalid}
        aria-describedby={describedBy}
      />
      {unit && <span className={styles.unit}>{unit}</span>}
    </span>
  );
};
