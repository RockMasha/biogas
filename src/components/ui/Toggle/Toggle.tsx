import styles from './Toggle.module.scss';

type ToggleProps = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

/** Перемикач (role="switch"): Space/Enter перемикають. */
export const Toggle = ({ id, label, checked, onChange, disabled }: ToggleProps) => (
  <button
    id={id}
    type="button"
    role="switch"
    aria-checked={checked}
    disabled={disabled}
    className={styles.toggle}
    onClick={() => onChange(!checked)}
  >
    <span className={`${styles.track} ${checked ? styles.on : ''}`} aria-hidden="true">
      <span className={styles.thumb} />
    </span>
    <span className={styles.label}>{label}</span>
  </button>
);
