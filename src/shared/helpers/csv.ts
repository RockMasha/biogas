// CSV для Excel (UA): UTF-8 з BOM, роздільник «;», бо кома — десятковий знак.

const BOM = '\uFEFF';
const SEPARATOR = ';';
const LINE_BREAK = '\r\n';

const escapeCell = (cell: string): string =>
  /[";\r\n]/.test(cell) ? `"${cell.replace(/"/g, '""')}"` : cell;

export const toCsv = (rows: readonly (readonly string[])[]): string =>
  BOM + rows.map((row) => row.map(escapeCell).join(SEPARATOR)).join(LINE_BREAK);

/** TSV — для вставки в таблиці (Google Docs/Sheets) як запасний текстовий формат. */
export const toTsv = (rows: readonly (readonly string[])[]): string =>
  rows.map((row) => row.map((cell) => cell.replace(/[\t\r\n]/g, ' ')).join('\t')).join('\n');

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** HTML-таблиця: вставляється в Google Docs і паспорт проєкту саме як таблиця. */
export const toHtmlTable = (rows: readonly (readonly string[])[]): string => {
  const [head, ...body] = rows;
  const headHtml = head
    ? `<thead><tr>${head.map((c) => `<th>${escapeHtml(c)}</th>`).join('')}</tr></thead>`
    : '';
  const bodyHtml = body
    .map((row) => `<tr>${row.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`)
    .join('');
  return `<table border="1">${headHtml}<tbody>${bodyHtml}</tbody></table>`;
};
