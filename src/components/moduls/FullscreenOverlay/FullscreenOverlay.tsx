import { useEffect, useRef, type ReactNode } from 'react';
import styles from './FullscreenOverlay.module.scss';

type FullscreenOverlayProps = {
  label: string;
  onClose: () => void;
  /** Плашки в кутах (DESIGN.md 5.9) */
  topLeft?: ReactNode;
  topRight?: ReactNode;
  bottomLeft?: ReactNode;
  bottomRight?: ReactNode;
  children: ReactNode;
};

/** Повноекранний темний режим для показу на проєкторі. Esc закриває. */
export const FullscreenOverlay = ({
  label,
  onClose,
  topLeft,
  topRight,
  bottomLeft,
  bottomRight,
  children,
}: FullscreenOverlayProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      ref={ref}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
    >
      <div className={styles.content}>{children}</div>
      {topLeft && <div className={`${styles.corner} ${styles.topLeft}`}>{topLeft}</div>}
      {topRight && <div className={`${styles.corner} ${styles.topRight}`}>{topRight}</div>}
      {bottomLeft && <div className={`${styles.corner} ${styles.bottomLeft}`}>{bottomLeft}</div>}
      {bottomRight && <div className={`${styles.corner} ${styles.bottomRight}`}>{bottomRight}</div>}
    </div>
  );
};

type OverlayChipProps = {
  children: ReactNode;
  onClick?: () => void;
  pressed?: boolean;
};

/** Сіра плашка-кнопка темного режиму. Без onClick — просто напис. */
export const OverlayChip = ({ children, onClick, pressed }: OverlayChipProps) =>
  onClick ? (
    <button type="button" className={styles.chip} onClick={onClick} aria-pressed={pressed}>
      {children}
    </button>
  ) : (
    <span className={styles.chip}>{children}</span>
  );
