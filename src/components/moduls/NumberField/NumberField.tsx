import { useId, type ReactNode } from 'react';
import { NumberInput } from '@/components/ui/NumberInput';
import styles from './NumberField.module.scss';

type NumberFieldProps = {
  label: string;
  /** Іконка, позначка джерела тощо поруч із назвою */
  adornment?: ReactNode;
  value: number;
  /** Сирий текст поля вводу — валідує батьківський компонент */
  onTextChange: (text: string) => void;
  unit: string;
  error?: string | null;
  hint?: ReactNode;
  action?: ReactNode;
};

/** Підпис + числове поле + підказка/помилка (без слайдера). */
export const NumberField = ({
  label,
  adornment,
  value,
  onTextChange,
  unit,
  error,
  hint,
  action,
}: NumberFieldProps) => {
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
