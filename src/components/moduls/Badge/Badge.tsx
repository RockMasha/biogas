import styles from './Badge.module.scss';

/** Позначки джерел у UI (CLAUDE.md, розділ 4, п. 5). */
export type BadgeKind = 'article' | 'assumption' | 'custom' | 'notForSolid' | 'reference';

const defaultText: Record<BadgeKind, string> = {
  article: 'зі статті',
  assumption: 'припущення',
  custom: 'власне джерело',
  notForSolid: 'не для твердого гною',
  reference: 'джерело',
};

type BadgeProps = {
  kind: BadgeKind;
  /** Інший текст (напр. «таблиця команди» або «k — припущення») */
  text?: string;
  /** Повна назва джерела — показується при наведенні */
  source?: string;
};

export const Badge = ({ kind, text, source }: BadgeProps) => (
  <span className={`${styles.badge} ${styles[kind]}`} title={source}>
    {text ?? defaultText[kind]}
  </span>
);
