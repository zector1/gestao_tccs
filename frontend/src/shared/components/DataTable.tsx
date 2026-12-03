import { ArrowDown, ArrowUp, CaretLeft, CaretRight, DownloadSimple } from '@phosphor-icons/react'
import { useMemo, useState, type ReactNode } from 'react'
import { cn } from '../utils/cn'
import { downloadCsv } from '../utils/csv'
import { EmptyState } from './ui/EmptyState'
import { Skeleton } from './ui/Skeleton'

type SortDirection = 'asc' | 'desc'

export interface DataTableColumn<T> {
  id: string
  header: string
  render: (row: T) => ReactNode
  sortValue?: (row: T) => string | number | null
  csvValue?: (row: T) => string | number | null
  align?: 'left' | 'right'
  headerSrOnly?: boolean
  className?: string
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  getRowKey: (row: T) => number | string
  isLoading?: boolean
  loadingLabel?: string
  emptyTitle: string
  emptyDescription?: string
  emptyAction?: ReactNode
  onRowClick?: (row: T) => void
  initialSort?: { columnId: string; direction: SortDirection }
  pageSizeOptions?: number[]
  initialPageSize?: number
  exportCsv?: { fileName: string }
  caption?: string
}

function compareValues(
  a: string | number | null | undefined,
  b: string | number | null | undefined,
): number {
  const aEmpty = a === null || a === undefined || a === ''
  const bEmpty = b === null || b === undefined || b === ''
  if (aEmpty || bEmpty) return aEmpty && bEmpty ? 0 : aEmpty ? 1 : -1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b), 'pt-BR', { numeric: true, sensitivity: 'base' })
}

export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  isLoading = false,
  loadingLabel = 'Carregando registros...',
  emptyTitle,
  emptyDescription,
  emptyAction,
  onRowClick,
  initialSort,
  pageSizeOptions = [10, 25, 50],
  initialPageSize = 10,
  exportCsv,
  caption,
}: DataTableProps<T>) {
  const [sortColumnId, setSortColumnId] = useState(initialSort?.columnId ?? null)
  const [sortDirection, setSortDirection] = useState<SortDirection>(
    initialSort?.direction ?? 'asc',
  )
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [page, setPage] = useState(1)

  const sortColumn = columns.find((column) => column.id === sortColumnId)

  const sortedRows = useMemo(() => {
    if (!sortColumn?.sortValue) return rows
    const direction = sortDirection === 'asc' ? 1 : -1
    return [...rows].sort(
      (a, b) => compareValues(sortColumn.sortValue?.(a), sortColumn.sortValue?.(b)) * direction,
    )
  }, [rows, sortColumn, sortDirection])

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginatedRows = sortedRows.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const handleSort = (column: DataTableColumn<T>) => {
    if (!column.sortValue) return
    if (sortColumnId === column.id) {
      setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortColumnId(column.id)
      setSortDirection('asc')
    }
  }

  const handleExport = () => {
    if (!exportCsv) return
    const exportable = columns.filter((column) => column.csvValue)
    downloadCsv(
      exportCsv.fileName,
      exportable.map((column) => column.header),
      sortedRows.map((row) => exportable.map((column) => column.csvValue?.(row) ?? '')),
    )
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)]">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="border-b border-[var(--rule-hairline)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--ink-secondary)]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={
                    sortColumnId === column.id
                      ? sortDirection === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                  className={cn(
                    'px-4 py-3 font-medium whitespace-nowrap',
                    column.align === 'right' && 'text-right',
                  )}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => handleSort(column)}
                      className={cn(
                        'inline-flex items-center gap-1 hover:text-[var(--ink-primary)]',
                        column.headerSrOnly && 'sr-only',
                      )}
                    >
                      <span>{column.header}</span>
                      {sortColumnId === column.id ? (
                        sortDirection === 'asc' ? (
                          <ArrowUp size={13} />
                        ) : (
                          <ArrowDown size={13} />
                        )
                      ) : null}
                    </button>
                  ) : (
                    <span className={column.headerSrOnly ? 'sr-only' : undefined}>
                      {column.header}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--rule-hairline)]">
            {isLoading ? (
              Array.from({ length: 6 }, (_, rowIndex) => (
                <tr key={`skeleton-${rowIndex}`} aria-hidden="true">
                  {columns.map((column) => (
                    <td key={column.id} className="px-4 py-3">
                      <Skeleton className="h-4 w-full max-w-[220px]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : paginatedRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                    action={emptyAction}
                  />
                </td>
              </tr>
            ) : (
              paginatedRows.map((row) => (
                <tr
                  key={getRowKey(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  onKeyDown={
                    onRowClick
                      ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault()
                            onRowClick(row)
                          }
                        }
                      : undefined
                  }
                  tabIndex={onRowClick ? 0 : undefined}
                  className={cn(
                    'transition-colors',
                    onRowClick && 'cursor-pointer hover:bg-[var(--surface-hover)]',
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.id}
                      className={cn(
                        'px-4 py-3 align-top',
                        column.align === 'right' && 'text-right',
                        column.className,
                      )}
                    >
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-hairline)] px-4 py-3 text-xs text-[var(--ink-muted)]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="tabular-nums">
            {isLoading ? loadingLabel : `${sortedRows.length} ${sortedRows.length === 1 ? 'registro' : 'registros'}`}
          </span>

          <label className="flex items-center gap-1.5">
            <span>Por página</span>
            <select
              aria-label="Itens por página"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value))
                setPage(1)
              }}
              className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-2 py-1 text-xs text-[var(--ink-primary)]"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>

          {exportCsv ? (
            <button
              type="button"
              onClick={handleExport}
              disabled={isLoading || sortedRows.length === 0}
              className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] px-2.5 py-1 text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <DownloadSimple size={14} />
              <span>Exportar CSV</span>
            </button>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <span className="tabular-nums">
            Página {currentPage} de {totalPages}
          </span>
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-label="Página anterior"
              disabled={currentPage <= 1}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] p-1 text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CaretLeft size={14} />
            </button>
            <button
              type="button"
              aria-label="Próxima página"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] p-1 text-[var(--ink-primary)] hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CaretRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
