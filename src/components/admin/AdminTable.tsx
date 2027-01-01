import type { ReactNode } from "react";

export interface AdminColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
}

/**
 * Admin data table that becomes a stack of labelled cards below `lg`.
 * This keeps the console readable on tablets and phones without any
 * left-to-right scrolling, while preserving a dense table on desktop.
 */
export function AdminTable<T>({
  rows,
  columns,
  getKey,
  empty,
}: {
  rows: T[];
  columns: AdminColumn<T>[];
  getKey: (row: T) => string;
  empty: ReactNode;
}) {
  if (rows.length === 0) return <>{empty}</>;

  return (
    <>
      {/* Mobile / tablet: labelled cards */}
      <ul className="space-y-3 xl:hidden">
        {rows.map((row) => (
          <li
            key={getKey(row)}
            className="rounded-xl border border-line bg-canvas p-4"
          >
            <dl className="space-y-3">
              {columns.map((column) => (
                <div key={column.key}>
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                    {column.header}
                  </dt>
                  <dd className="mt-0.5 min-w-0 text-sm text-ink">
                    {column.render(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto xl:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs uppercase tracking-wider text-ink-muted">
              {columns.map((column) => (
                <th key={column.key} className="py-2 pr-3 font-mono">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={getKey(row)} className="border-b border-line/70 align-top">
                {columns.map((column) => (
                  <td key={column.key} className="py-3 pr-3">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
