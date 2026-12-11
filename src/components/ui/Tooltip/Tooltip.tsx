import { useId, type ReactNode } from 'react';
import styles from './Tooltip.module.scss';

type TooltipProps = {
  text: string;
  children: ReactNode;
};

/** Підказка при наведенні або фокусі (клавіатура). */
export const Tooltip = ({ text, children }: TooltipProps) => {
  const id = useId();
  return (
    <span className={styles.wrapper} tabIndex={0} aria-describedby={id}>
      {children}
      <span id={id} role="tooltip" className={styles.tip}>
        {text}
      </span>
    </span>
  );
};
