import { useMemo, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/Icon';
import styles from './DataTable.module.scss';

export type DataTableColumn<Row> = {
  id: string;
  header: ReactNode;
  /** Текстова назва колонки для aria (якщо header — не рядок) */
  headerLabel?: string;
  align?: 'left' | 'right';
  render: (row: Row) => ReactNode;
  /** Значення для сортування; без нього колонка не сортується */
  sortValue?: (row: Row) => number | string | null;
  /** Комірка підсумкового рядка */
  footer?: ReactNode;
};

type SortState = { columnId: string; direction: 'asc' | 'desc' } | null;

type DataTableProps<Row> = {
  caption: string;
  columns: readonly DataTableColumn<Row>[];
  rows: readonly Row[];
  getRowKey: (row: Row) => string;
  /** Підсумковий рядок (за наявності footer у колонках) */
  showFooter?: boolean;
  emptyText?: string;
};

const compare = (a: number | string | null, b: number | string | null): number => {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'uk');
};

/** Таблиця з сортуванням за колонками (DESIGN.md 5.7). */
export const DataTable = <Row,>({
  caption,
  columns,
  rows,
  getRowKey,
  showFooter = false,
  emptyText = 'Немає даних',
}: DataTableProps<Row>) => {
  const [sort, setSort] = useState<SortState>(null);

  const sortedRows = useMemo(() => {
    const column = sort && columns.find((c) => c.id === sort.columnId);
    if (!sort || !column?.sortValue) return rows;
    const pick = column.sortValue;
    const sign = sort.direction === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => sign * compare(pick(a), pick(b)));
  }, [rows, columns, sort]);

  const toggleSort = (columnId: string) =>
    setSort((prev) =>
      prev?.columnId === columnId
        ? prev.direction === 'desc'
          ? { columnId, direction: 'asc' }
          : null
        : { columnId, direction: 'desc' },
    );

  return (
    <div className={styles.scroller}>
      <table className={styles.table}>
        <caption className={styles.caption}>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => {
              const active = sort?.columnId === column.id;
              const ariaSort = active
                ? sort.direction === 'asc'
                  ? 'ascending'
                  : 'descending'
                : undefined;
              return (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={ariaSort}
                  className={column.align === 'right' ? styles.right : undefined}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      className={styles.sortButton}
                      onClick={() => toggleSort(column.id)}
                      aria-label={
                        column.headerLabel ? `Сортувати: ${column.headerLabel}` : undefined
                      }
                    >
                      {column.header}
                      <span
                        className={`${styles.sortIcon} ${active ? styles.sortActive : ''} ${
                          active && sort.direction === 'asc' ? styles.asc : ''
                        }`}
                      >
                        <Icon name="chevronDown" size="sm" />
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className={styles.empty}>
                {emptyText}
              </td>
            </tr>
          ) : (
            sortedRows.map((row) => (
              <tr key={getRowKey(row)}>
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={column.align === 'right' ? styles.right : undefined}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
        {showFooter && sortedRows.length > 0 && (
          <tfoot>
            <tr>
              {columns.map((column) => (
                <td key={column.id} className={column.align === 'right' ? styles.right : undefined}>
                  {column.footer}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
};
