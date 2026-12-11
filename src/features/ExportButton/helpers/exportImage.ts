import { toPng, toSvg } from 'html-to-image';
import { downloadDataUrl } from '@/shared/helpers/download';

export type ImageFormat = 'png' | 'svg';

/** Атрибут для елементів, яких не має бути на зображенні (кнопки експорту тощо). */
export const EXPORT_IGNORE_ATTR = 'data-export-ignore';
/** Чіткість PNG для проєктора й паспорта */
const PIXEL_RATIO = 2;

const surfaceColor = (): string =>
  getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim() || 'white';

const keepNode = (node: Node): boolean =>
  !(node instanceof HTMLElement && node.hasAttribute(EXPORT_IGNORE_ATTR));

/**
 * Знімок вузла з підписом (сценарій, період, сезон, дата) на світлому фоні.
 * Підпис тимчасово додається у вузол і прибирається після знімка.
 */
export const exportNodeImage = async (
  node: HTMLElement,
  format: ImageFormat,
  caption: string,
  captionClassName: string,
  fileName: string,
): Promise<boolean> => {
  const captionEl = document.createElement('p');
  captionEl.className = captionClassName;
  captionEl.textContent = caption;
  node.append(captionEl);
  try {
    const options = { backgroundColor: surfaceColor(), pixelRatio: PIXEL_RATIO, filter: keepNode };
    const dataUrl = format === 'png' ? await toPng(node, options) : await toSvg(node, options);
    downloadDataUrl(dataUrl, `${fileName}.${format}`);
    return true;
  } catch {
    return false;
  } finally {
    captionEl.remove();
  }
};
