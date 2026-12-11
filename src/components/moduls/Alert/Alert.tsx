import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import styles from './Alert.module.scss';

type AlertProps = {
  tone: 'warn' | 'bad' | 'info';
  children: ReactNode;
};

/** Попередження: монохромна плашка з кольоровою іконкою статусу. */
export const Alert = ({ tone, children }: AlertProps) => (
  <div className={`${styles.alert} ${styles[tone]}`} role={tone === 'info' ? 'note' : 'status'}>
    <span className={styles.icon}>
      <Icon name={tone === 'info' ? 'bolt' : 'warning'} size="sm" />
    </span>
    <span>{children}</span>
  </div>
);
