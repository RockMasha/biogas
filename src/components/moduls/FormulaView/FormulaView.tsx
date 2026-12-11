import katex from 'katex';
import 'katex/dist/katex.min.css';
import { useMemo } from 'react';
import styles from './FormulaView.module.scss';

type FormulaViewProps = {
  /** TeX-рядок; підсвітка доданка — \htmlClass{termActive}{…} */
  tex: string;
  /** Текстовий опис формули для скрінрідера */
  ariaLabel: string;
  display?: boolean;
};

/** KaTeX: дозволяємо лише \htmlClass (для підсвітки доданка). */
const renderTex = (tex: string, display: boolean): string =>
  katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: false,
    trust: (context) => context.command === '\\htmlClass',
  });

export const FormulaView = ({ tex, ariaLabel, display = true }: FormulaViewProps) => {
  const html = useMemo(() => renderTex(tex, display), [tex, display]);
  return (
    <div className={styles.formula} role="math" aria-label={ariaLabel}>
      <div aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
};
