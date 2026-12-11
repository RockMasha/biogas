import type { EnvIssue } from '@/types';
import styles from './EnvErrorScreen.module.scss';

type EnvErrorScreenProps = {
  issues: EnvIssue[];
};

export const EnvErrorScreen = ({ issues }: EnvErrorScreenProps) => (
  <main className={styles.screen} role="alert">
    <h1 className={styles.title}>Некоректний файл .env</h1>
    <p className={styles.lead}>
      Модель не може рахувати без коректних констант. Виправте змінні нижче (див. docs/DOMAIN.md,
      розділ 2) і перезапустіть застосунок.
    </p>
    <ul className={styles.list}>
      {issues.map((issue) => (
        <li key={`${issue.variable}-${issue.message}`} className={styles.item}>
          <code className={styles.variable}>{issue.variable}</code>
          <span>{issue.message}</span>
        </li>
      ))}
    </ul>
  </main>
);
