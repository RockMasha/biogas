import type { ReactNode } from 'react';
import styles from './ChoiceCard.module.scss';

type ChoiceCardProps = {
  title: string;
  selected: boolean;
  onSelect: () => void;
  badges?: ReactNode;
  /** Недоступний варіант: неактивна картка, пояснення — у children */
  disabled?: boolean;
  children?: ReactNode;
};

/** Картка-варіант (тип, режим або розмір реактора). Батьківський контейнер має role="radiogroup". */
export const ChoiceCard = ({
  title,
  selected,
  onSelect,
  badges,
  disabled = false,
  children,
}: ChoiceCardProps) => {
  // Порожній масив позначок — без зайвого рядка в картці
  const hasBadges = Array.isArray(badges) ? badges.length > 0 : Boolean(badges);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      className={`${styles.card} ${selected ? styles.selected : ''}`}
      onClick={onSelect}
    >
      <span className={styles.title}>{title}</span>
      {hasBadges && <span className={styles.badges}>{badges}</span>}
      {children && <span className={styles.body}>{children}</span>}
    </button>
  );
};
