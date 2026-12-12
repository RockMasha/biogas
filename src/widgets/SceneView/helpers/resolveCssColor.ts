const CSS_VAR = /^var\((--[\w-]+)\)$/;

/** «var(--data-farm-1)» → значення змінної з :root (сцені Three.js потрібен справжній колір). */
export const resolveCssColor = (color: string): string => {
  const name = CSS_VAR.exec(color.trim())?.[1];
  if (!name) return color;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || color;
};
