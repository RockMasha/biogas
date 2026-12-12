import { useEffect, useId, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { periodLabels, seasonLabels } from '@/shared/consts/dictionaries';
import { toCsv, toHtmlTable, toTsv } from '@/shared/helpers/csv';
import { copyRich, downloadBlob, toFileSlug } from '@/shared/helpers/download';
import { selectPeriod, selectScenarioName, selectSeason, useAppSelector } from '@/store';
import {
  EXPORT_IGNORE_ATTR,
  exportDataUrlImage,
  exportNodeImage,
  type ImageFormat,
} from '../helpers/exportImage';
import styles from './ExportButton.module.scss';

type ExportButtonProps = {
  /** Що експортуємо — у назві файлу й підписі, напр. «Таблиця господарств» */
  title: string;
  /** Вузол для PNG/SVG */
  getImageNode?: () => HTMLElement | null;
  /** Готовий PNG (data URL) — для вмісту, який не знімається з DOM (3D-сцена в iframe) */
  getPngDataUrl?: () => Promise<string | null>;
  /** Рядки таблиці для CSV і «Копіювати» (перший — заголовок) */
  tableRows?: readonly (readonly string[])[];
};

const STATUS_TIMEOUT_MS = 2500;

/** Кнопка експорту в правому верхньому куті подання чи графіка (REQUIREMENTS 6.1). */
export const ExportButton = ({
  title,
  getImageNode,
  getPngDataUrl,
  tableRows,
}: ExportButtonProps) => {
  const scenarioName = useAppSelector(selectScenarioName);
  const period = useAppSelector(selectPeriod);
  const season = useAppSelector(selectSeason);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !rootRef.current?.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  useEffect(() => {
    if (!status) return;
    const timer = window.setTimeout(() => setStatus(null), STATUS_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [status]);

  /** Підпис і назва файлу — на момент експорту. */
  const buildMeta = () => {
    const date = new Date();
    const periodText =
      period === 'year'
        ? `період: ${periodLabels[period].toLowerCase()}`
        : `період: ${periodLabels[period].toLowerCase()} · сезон: ${seasonLabels[season].toLowerCase()}`;
    return {
      caption: `BioGrid UA · ${scenarioName} · ${title} · ${periodText} · ${date.toLocaleDateString('uk-UA')}`,
      fileName: [
        'biogrid',
        toFileSlug(scenarioName),
        toFileSlug(title),
        period,
        period === 'year' ? '' : season,
        date.toISOString().slice(0, 10),
      ]
        .filter(Boolean)
        .join('_'),
    };
  };

  const run = async (action: () => Promise<boolean> | boolean, success: string) => {
    setOpen(false);
    const ok = await action();
    setStatus(ok ? success : 'Не вдалося — спробуйте ще раз');
  };

  const exportImage = (format: ImageFormat) =>
    run(() => {
      const node = getImageNode?.();
      const { caption, fileName } = buildMeta();
      return node ? exportNodeImage(node, format, caption, styles.caption ?? '', fileName) : false;
    }, `${format.toUpperCase()} збережено`);

  const exportPngDataUrl = () =>
    run(async () => {
      const dataUrl = await getPngDataUrl?.();
      const { caption, fileName } = buildMeta();
      return dataUrl ? exportDataUrlImage(dataUrl, caption, fileName) : false;
    }, 'PNG збережено');

  const exportCsv = () =>
    run(() => {
      if (!tableRows) return false;
      const { fileName } = buildMeta();
      downloadBlob(
        new Blob([toCsv(tableRows)], { type: 'text/csv;charset=utf-8' }),
        `${fileName}.csv`,
      );
      return true;
    }, 'CSV збережено');

  const copyTable = () =>
    run(
      () => (tableRows ? copyRich(toHtmlTable(tableRows), toTsv(tableRows)) : false),
      'Скопійовано',
    );

  return (
    <div className={styles.root} ref={rootRef} {...{ [EXPORT_IGNORE_ATTR]: '' }}>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        Експорт
        <Icon name="chevronDown" size="sm" />
      </button>
      {open && (
        <div id={menuId} role="menu" className={styles.menu} aria-label={`Експорт: ${title}`}>
          {getImageNode && (
            <>
              <button
                type="button"
                role="menuitem"
                className={styles.item}
                onClick={() => exportImage('png')}
              >
                PNG
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.item}
                onClick={() => exportImage('svg')}
              >
                SVG
              </button>
            </>
          )}
          {getPngDataUrl && (
            <button
              type="button"
              role="menuitem"
              className={styles.item}
              onClick={exportPngDataUrl}
            >
              PNG
            </button>
          )}
          {tableRows && (
            <>
              <button type="button" role="menuitem" className={styles.item} onClick={exportCsv}>
                CSV (Excel)
              </button>
              <button type="button" role="menuitem" className={styles.item} onClick={copyTable}>
                Копіювати таблицю
              </button>
            </>
          )}
        </div>
      )}
      <span className={styles.status} role="status" aria-live="polite">
        {status}
      </span>
    </div>
  );
};
