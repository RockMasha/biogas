import { useEffect, useRef, type ReactNode } from 'react';
import { IconButton } from '../IconButton';
import styles from './Drawer.module.scss';

type DrawerProps = {
  open: boolean;
  /** Підпис панелі для скрінрідера */
  label: string;
  onClose: () => void;
  header?: ReactNode;
  children: ReactNode;
};

/** Бічна панель редактора поверх центральної зони. Esc закриває. */
export const Drawer = ({ open, label, onClose, header, children }: DrawerProps) => {
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <aside
      ref={panelRef}
      className={styles.drawer}
      role="dialog"
      aria-modal="false"
      aria-label={label}
      tabIndex={-1}
    >
      <div className={styles.header}>
        <div className={styles.headerContent}>{header}</div>
        <IconButton icon="close" label="Закрити" onClick={onClose} />
      </div>
      <div className={styles.body}>{children}</div>
    </aside>
  );
};
