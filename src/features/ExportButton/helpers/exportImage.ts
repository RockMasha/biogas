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

/** Підпис під знімком canvas: розмір шрифту й відступи, px (як .caption у ExportButton). */
const CANVAS_CAPTION = { fontSize: 13, padding: 16 } as const;

const cssVar = (name: string, fallback: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('image'));
    image.src = src;
  });

/**
 * Готовий PNG (напр. кадр 3D-сцени) + підпис знизу (сценарій, період, сезон, дата).
 * Для вмісту, який html-to-image не бачить (iframe з WebGL).
 */
export const exportDataUrlImage = async (
  dataUrl: string,
  caption: string,
  fileName: string,
): Promise<boolean> => {
  try {
    const image = await loadImage(dataUrl);
    const { fontSize, padding } = CANVAS_CAPTION;
    const captionHeight = fontSize + padding * 2;
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight + captionHeight;
    const context = canvas.getContext('2d');
    if (!context) return false;
    context.fillStyle = cssVar('--color-bg', 'white');
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0);
    context.fillStyle = cssVar('--color-text-muted', 'gray');
    context.font = `${fontSize}px ${getComputedStyle(document.body).fontFamily}`;
    context.textBaseline = 'middle';
    context.fillText(caption, padding, image.naturalHeight + captionHeight / 2);
    downloadDataUrl(canvas.toDataURL('image/png'), `${fileName}.png`);
    return true;
  } catch {
    return false;
  }
};
