import type { ReactNode } from 'react';
import styles from './ChoiceCard.module.scss';

type ChoiceCardProps = {
  title: string;
  selected: boolean;
  onSelect: () => void;
  badges?: ReactNode;
  children?: ReactNode;
};

/** Картка-варіант (тип або розмір реактора). Батьківський контейнер має role="radiogroup". */
export const ChoiceCard = ({ title, selected, onSelect, badges, children }: ChoiceCardProps) => (
  <button
    type="button"
    role="radio"
    aria-checked={selected}
    className={`${styles.card} ${selected ? styles.selected : ''}`}
    onClick={onSelect}
  >
    <span className={styles.title}>{title}</span>
    {badges && <span className={styles.badges}>{badges}</span>}
    {children && <span className={styles.body}>{children}</span>}
  </button>
);
