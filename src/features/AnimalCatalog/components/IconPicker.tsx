import { Icon } from '@/components/ui/Icon';
import type { AnimalIcon } from '@/types';
import { CUSTOM_ICON_OPTIONS } from '../consts/catalog';
import styles from './AnimalCatalog.module.scss';

type IconPickerProps = {
  value: AnimalIcon;
  onChange: (icon: AnimalIcon) => void;
  label: string;
};

export const IconPicker = ({ value, onChange, label }: IconPickerProps) => (
  <div className={styles.icons} role="radiogroup" aria-label={label}>
    {CUSTOM_ICON_OPTIONS.map((option) => (
      <button
        key={option.icon}
        type="button"
        role="radio"
        aria-checked={value === option.icon}
        aria-label={option.label}
        title={option.label}
        className={`${styles.iconOption} ${value === option.icon ? styles.iconActive : ''}`}
        onClick={() => onChange(option.icon)}
      >
        <Icon name={option.icon} />
      </button>
    ))}
  </div>
);
