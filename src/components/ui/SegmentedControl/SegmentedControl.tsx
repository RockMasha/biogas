import { useRef, type KeyboardEvent } from 'react';
import styles from './SegmentedControl.module.scss';

export type SegmentOption<T extends string> = {
  value: T;
  label: string;
  disabled?: boolean;
};

type SegmentedControlProps<T extends string> = {
  /** Назва групи — перша плашка (DESIGN.md 5.1: «Період | День | Місяць | Рік») */
  groupLabel: string;
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'md' | 'sm';
};

/** Група плашок-перемикачів (radiogroup зі стрілками ←/→). */
export const SegmentedControl = <T extends string>({
  groupLabel,
  options,
  value,
  onChange,
  size = 'md',
}: SegmentedControlProps<T>) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const enabled = options.filter((o) => !o.disabled);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined || enabled.length === 0) return;
    event.preventDefault();
    const current = enabled.findIndex((o) => o.value === value);
    const next = enabled[(current + step + enabled.length) % enabled.length];
    if (!next) return;
    onChange(next.value);
    refs.current[options.indexOf(next)]?.focus();
  };

  return (
    <div
      className={`${styles.group} ${styles[size]}`}
      role="radiogroup"
      aria-label={groupLabel}
      onKeyDown={handleKeyDown}
    >
      <span className={styles.label} aria-hidden="true">
        {groupLabel}
      </span>
      <div className={styles.options}>
        {options.map((option, index) => {
          const checked = option.value === value;
          return (
            <button
              key={option.value}
              ref={(node) => {
                refs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked ? 0 : -1}
              disabled={option.disabled}
              className={`${styles.option} ${checked ? styles.checked : ''}`}
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};
