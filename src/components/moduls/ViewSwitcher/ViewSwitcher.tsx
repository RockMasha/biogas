import { Icon, type IconName } from '@/components/ui/Icon';
import styles from './ViewSwitcher.module.scss';

export type ViewOption<T extends string> = {
  value: T;
  label: string;
  icon: IconName;
  disabled?: boolean;
  /** Підказка для неактивного варіанта */
  hint?: string;
};

type ViewSwitcherProps<T extends string> = {
  options: readonly ViewOption<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** Плаваючий перемикач подань унизу по центру (DESIGN.md 5.6). */
export const ViewSwitcher = <T extends string>({
  options,
  value,
  onChange,
}: ViewSwitcherProps<T>) => (
  <nav className={styles.bar} aria-label="Подання системи">
    {options.map((option) => {
      const current = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          className={`${styles.option} ${current ? styles.current : ''}`}
          aria-pressed={current}
          disabled={option.disabled}
          title={option.disabled ? option.hint : undefined}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {current && <Icon name={option.icon} size="sm" />}
        </button>
      );
    })}
  </nav>
);
