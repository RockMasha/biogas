import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.scss';

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  children: ReactNode;
  /** chip — сіра плашка; accent — світло-зелена (основна дія); ghost — лише текст */
  variant?: 'chip' | 'accent' | 'ghost';
  size?: 'md' | 'sm';
  active?: boolean;
  fullWidth?: boolean;
};

export const Button = ({
  children,
  variant = 'chip',
  size = 'md',
  active = false,
  fullWidth = false,
  type = 'button',
  ...rest
}: ButtonProps) => (
  <button
    type={type}
    className={[
      styles.button,
      styles[variant],
      styles[size],
      active ? styles.active : '',
      fullWidth ? styles.fullWidth : '',
    ].join(' ')}
    {...rest}
  >
    {children}
  </button>
);
