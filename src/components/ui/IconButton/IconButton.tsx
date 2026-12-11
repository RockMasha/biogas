import type { ButtonHTMLAttributes } from 'react';
import { Icon, type IconName } from '../Icon';
import styles from './IconButton.module.scss';

type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'className' | 'children' | 'aria-label'
> & {
  icon: IconName;
  /** Обовʼязковий підпис для скрінрідера */
  label: string;
  /** round — кругла кнопка ↗ (DESIGN.md 5.3); plain — без фону */
  variant?: 'round' | 'plain';
};

export const IconButton = ({
  icon,
  label,
  variant = 'round',
  type = 'button',
  ...rest
}: IconButtonProps) => (
  <button
    type={type}
    className={`${styles.button} ${styles[variant]}`}
    aria-label={label}
    title={label}
    {...rest}
  >
    <Icon name={icon} />
  </button>
);
