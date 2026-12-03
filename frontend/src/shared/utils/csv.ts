export type CsvValue = string | number | boolean | null | undefined

const UTF8_BOM = '\uFEFF'
// Ponto e vírgula é o separador esperado pelo Excel em português do Brasil.
const DELIMITER = ';'

function escapeCell(value: CsvValue): string {
  if (value === null || value === undefined) return ''
  const text = String(value).replace(/"/g, '""')
  return /[";\r\n]/.test(text) ? `"${text}"` : text
}

export function buildCsv(headers: string[], rows: CsvValue[][]): string {
  return [headers, ...rows].map((row) => row.map(escapeCell).join(DELIMITER)).join('\r\n')
}

export function downloadCsv(fileName: string, headers: string[], rows: CsvValue[][]): void {
  const blob = new Blob([UTF8_BOM + buildCsv(headers, rows)], {
    type: 'text/csv;charset=utf-8;',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName.toLowerCase().endsWith('.csv') ? fileName : `${fileName}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
