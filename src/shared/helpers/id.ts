/** Унікальний id для ферм, реакторів і власних видів. */
export const createId = (prefix: string): string => `${prefix}-${crypto.randomUUID()}`;
