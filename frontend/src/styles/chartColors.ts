import type { TccStatus } from '@/shared/api/types'

export const CHART_THEME = {
  accent: '#9e2a2b',
  grid: '#dce2e8',
  ink: '#101820',
  muted: '#5e6c7a',
  tooltipBg: '#ffffff',
  tooltipBorder: '#dce2e8',
  status: {
    '0': '#64748b',
    '1': '#1e5a8c',
    '2': '#236b48',
    '3': '#9e2a2b',
  } satisfies Record<TccStatus, string>,
} as const
