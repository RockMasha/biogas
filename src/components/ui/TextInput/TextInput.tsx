import type { ChangeEvent } from 'react';
import styles from './TextInput.module.scss';

type TextInputProps = {
  id: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  invalid?: boolean;
  describedBy?: string;
  placeholder?: string;
  /** large — для назви в заголовку редактора */
  size?: 'md' | 'lg';
};

export const TextInput = ({
  id,
  value,
  onChange,
  maxLength,
  invalid = false,
  describedBy,
  placeholder,
  size = 'md',
}: TextInputProps) => (
  <input
    id={id}
    className={`${styles.input} ${styles[size]} ${invalid ? styles.invalid : ''}`}
    type="text"
    value={value}
    maxLength={maxLength}
    placeholder={placeholder}
    onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.value)}
    aria-invalid={invalid}
    aria-describedby={describedBy}
  />
);
