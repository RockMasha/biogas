import { useId, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import styles from './FloatingBar.module.scss';

type FloatingBarProps = {
  label: string;
  children: ReactNode;
};

/** Плаваюче скляне меню вгорі по центру; клік розгортає панель донизу (DESIGN.md 5.5). */
export const FloatingBar = ({ label, children }: FloatingBarProps) => {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className={`${styles.bar} ${open ? styles.open : ''}`}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
        <span className={styles.chevron}>
          <Icon name="chevronDown" size="sm" />
        </span>
      </button>
      <div id={panelId} className={styles.panel} hidden={!open}>
        {children}
      </div>
    </div>
  );
};
