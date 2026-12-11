import type { ReactElement } from 'react';
import styles from './Icon.module.scss';

export type IconName =
  | 'cow'
  | 'pig'
  | 'chicken'
  | 'sheep'
  | 'goat'
  | 'horse'
  | 'rabbit'
  | 'duck'
  | 'turkey'
  | 'arrowUpRight'
  | 'close'
  | 'plus'
  | 'copy'
  | 'trash'
  | 'flame'
  | 'bolt'
  | 'warning'
  | 'chevronDown'
  | 'schema'
  | 'house'
  | 'chart'
  | 'table'
  | 'reactor';

// Лінійні іконки 24×24, колір — currentColor.
const paths: Record<IconName, ReactElement> = {
  cow: (
    <>
      <path d="M5 7 3 5M19 7l2-2" />
      <rect x="6" y="6" width="12" height="10" rx="4" />
      <ellipse cx="12" cy="16" rx="4" ry="3" />
      <circle cx="10.5" cy="16" r="0.6" />
      <circle cx="13.5" cy="16" r="0.6" />
      <circle cx="9.5" cy="10.5" r="0.8" />
      <circle cx="14.5" cy="10.5" r="0.8" />
    </>
  ),
  pig: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M7 7 6 4l4 2M17 7l1-3-4 2" />
      <ellipse cx="12" cy="14" rx="2.6" ry="1.8" />
      <circle cx="11" cy="14" r="0.5" />
      <circle cx="13" cy="14" r="0.5" />
      <circle cx="9.5" cy="10.5" r="0.7" />
      <circle cx="14.5" cy="10.5" r="0.7" />
    </>
  ),
  chicken: (
    <>
      <path d="M9 20c-3 0-4-3-4-6 0-4 3-7 6-7V5a2 2 0 0 1 4 0v1l3 2-3 1c1 2 2 4 1 7-1 3-3 4-7 4Z" />
      <circle cx="13" cy="7" r="0.6" />
      <path d="M10 20v2M13 20v2" />
    </>
  ),
  sheep: (
    <>
      <path d="M6 13a3 3 0 0 1 1-5 3 3 0 0 1 5-2 3 3 0 0 1 5 2 3 3 0 0 1 1 5 3 3 0 0 1-3 4H9a3 3 0 0 1-3-4Z" />
      <ellipse cx="12" cy="12" rx="2.5" ry="3" />
      <path d="M9 17v3M15 17v3" />
    </>
  ),
  goat: (
    <>
      <path d="M8 4c0 2 1 3 2 4M16 4c0 2-1 3-2 4" />
      <path d="M8 9h8l-1 7-3 3-3-3Z" />
      <path d="M12 19v3" />
      <circle cx="10.5" cy="12" r="0.6" />
      <circle cx="13.5" cy="12" r="0.6" />
    </>
  ),
  horse: (
    <>
      <path d="M7 21v-6l-3-2 3-6 4-3 1 3c3 0 6 2 6 6v8" />
      <path d="M11 4c2 1 3 3 3 5" />
      <circle cx="8" cy="9" r="0.6" />
    </>
  ),
  rabbit: (
    <>
      <path d="M10 10C9 6 9 3 10 3s2 3 2 7M14 10c1-4 1-7 0-7s-2 3-2 7" />
      <circle cx="12" cy="15" r="5" />
      <circle cx="10.5" cy="14" r="0.6" />
      <circle cx="13.5" cy="14" r="0.6" />
    </>
  ),
  duck: (
    <>
      <path d="M4 14h12a4 4 0 0 0 4-4V9l2-1-2-1a3 3 0 0 0-6 1v3H4c0 4 3 7 8 7s6-2 6-4" />
      <circle cx="16.5" cy="7.5" r="0.6" />
    </>
  ),
  turkey: (
    <>
      <path d="M12 21a6 6 0 0 0 6-6 6 6 0 0 0-12 0 6 6 0 0 0 6 6Z" />
      <path d="M6 11 3 6M9 9 8 3M15 9l1-6M18 11l3-5" />
      <circle cx="12" cy="12" r="1.5" />
    </>
  ),
  arrowUpRight: <path d="M7 17 17 7M8 7h9v9" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </>
  ),
  trash: <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  flame: (
    <path d="M12 21c4 0 7-3 7-7 0-5-5-7-5-11-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 7 0 4 3 7 7 7Z" />
  ),
  bolt: <path d="M13 2 4 14h7l-1 8 9-12h-7Z" />,
  warning: (
    <>
      <path d="M12 3 2 21h20Z" />
      <path d="M12 10v5M12 18v.5" />
    </>
  ),
  chevronDown: <path d="m6 9 6 6 6-6" />,
  schema: (
    <>
      <rect x="3" y="4" width="6" height="5" rx="1" />
      <rect x="3" y="15" width="6" height="5" rx="1" />
      <circle cx="18" cy="12" r="3" />
      <path d="M9 6.5h3l3 4M9 17.5h3l3-4" />
    </>
  ),
  house: <path d="M3 11 12 4l9 7M5 9.5V20h14V9.5M10 20v-5h4v5" />,
  chart: <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6" />,
  table: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <path d="M3 10h18M3 14.5h18M9 5v14" />
    </>
  ),
  reactor: (
    <>
      <path d="M4 10 12 5l8 5" />
      <path d="M5 10v9h14v-9" />
      <path d="M5 15h14" />
    </>
  ),
};

type IconProps = {
  name: IconName;
  size?: 'sm' | 'md' | 'lg';
  /** Підпис для скрінрідера; без нього іконка декоративна */
  title?: string;
};

export const Icon = ({ name, size = 'md', title }: IconProps) => (
  <svg
    className={`${styles.icon} ${styles[size]}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    role={title ? 'img' : undefined}
    aria-hidden={title ? undefined : true}
    aria-label={title}
  >
    {paths[name]}
  </svg>
);

type IconGlyphProps = {
  name: IconName;
  x: number;
  y: number;
  size: number;
  /** Колір ліній (CSS-змінна) */
  color?: string;
};

/** Та сама іконка, але як вкладений <svg> для SVG-ілюстрацій (позиція x/y у координатах сцени). */
export const IconGlyph = ({ name, x, y, size, color = 'currentColor' }: IconGlyphProps) => (
  <svg
    x={x}
    y={y}
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {paths[name]}
  </svg>
);
