import { useEffect } from 'react';
import { Icon } from '../Icon';
import { IconButton } from '../IconButton';
import styles from './Toast.module.scss';

type ToastProps = {
  tone: 'success' | 'error' | 'info';
  title: string;
  details?: readonly string[];
  onDismiss: () => void;
  /** Через скільки мс зникнути; помилки з подробицями лишаються довше */
  durationMs: number;
};

/** Повідомлення-тост: зникає саме, закривається кнопкою. */
export const Toast = ({ tone, title, details = [], onDismiss, durationMs }: ToastProps) => {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [onDismiss, durationMs]);

  return (
    <div className={`${styles.toast} ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      <span className={styles.icon}>
        <Icon name={tone === 'error' ? 'warning' : 'bolt'} size="sm" />
      </span>
      <div className={styles.body}>
        <p className={styles.title}>{title}</p>
        {details.length > 0 && (
          <ul className={styles.details}>
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        )}
      </div>
      <IconButton icon="close" variant="plain" label="Закрити повідомлення" onClick={onDismiss} />
    </div>
  );
};
