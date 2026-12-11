import { Icon } from '@/components/ui/Icon';
import type { AnimalKind } from '@/types';
import styles from './FarmList.module.scss';

type FarmIllustrationProps = {
  color: string;
  kinds: readonly AnimalKind[];
};

/** Мініілюстрація: будиночок кольору господарства й іконки його тварин. */
export const FarmIllustration = ({ color, kinds }: FarmIllustrationProps) => (
  <span className={styles.illustration}>
    <svg className={styles.house} viewBox="0 0 64 56" aria-hidden="true">
      <path d="M4 26 32 4l28 22v28H4Z" fill={color} />
      <rect x="14" y="30" width="10" height="10" rx="1" fill="var(--color-surface)" />
      <rect x="40" y="30" width="10" height="10" rx="1" fill="var(--color-surface)" />
      <rect x="27" y="38" width="10" height="16" rx="1" fill="var(--color-surface)" />
    </svg>
    <span className={styles.animals}>
      {kinds.map((kind) => (
        <Icon key={kind.id} name={kind.icon} size="lg" />
      ))}
    </span>
  </span>
);
