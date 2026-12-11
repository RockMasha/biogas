import { useCallback } from 'react';
import { Toast } from '@/components/ui/Toast';
import { selectToasts, toastDismissed, useAppDispatch, useAppSelector } from '@/store';
import styles from './ToastStack.module.scss';

/** Тривалість показу тосту, мс; помилки з подробицями — довше */
const TOAST_MS = 4000;
const TOAST_DETAILS_MS = 9000;

type ToastItemProps = { id: string } & Omit<
  Parameters<typeof Toast>[0],
  'onDismiss' | 'durationMs'
>;

const ToastItem = ({ id, details, ...rest }: ToastItemProps) => {
  const dispatch = useAppDispatch();
  const dismiss = useCallback(() => dispatch(toastDismissed(id)), [dispatch, id]);
  return (
    <Toast
      {...rest}
      details={details}
      onDismiss={dismiss}
      durationMs={details && details.length > 0 ? TOAST_DETAILS_MS : TOAST_MS}
    />
  );
};

/** Стос тостів у правому нижньому куті. */
export const ToastStack = () => {
  const toasts = useAppSelector(selectToasts);
  return (
    <div className={styles.stack} aria-live="polite">
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          id={toast.id}
          tone={toast.tone}
          title={toast.title}
          details={toast.details}
        />
      ))}
    </div>
  );
};
