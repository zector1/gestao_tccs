export type TccViewMode = 'tabela' | 'kanban'

export interface TccFilters {
  q: string
  status: string
  tipo: string
  idioma: string
  semestre: string
  curso: string
  orientador: string
  aluno: string
  pdf: boolean
  view: TccViewMode
}

export const EMPTY_FILTERS: TccFilters = {
  q: '',
  status: '',
  tipo: '',
  idioma: '',
  semestre: '',
  curso: '',
  orientador: '',
  aluno: '',
  pdf: false,
  view: 'tabela',
}

export function readTccFilters(params: URLSearchParams): TccFilters {
  return {
    q: params.get('q') ?? '',
    status: params.get('status') ?? '',
    tipo: params.get('tipo') ?? '',
    idioma: params.get('idioma') ?? '',
    semestre: params.get('semestre') ?? '',
    curso: params.get('curso') ?? '',
    orientador: params.get('orientador') ?? '',
    aluno: params.get('aluno') ?? '',
    pdf: params.get('pdf') === '1',
    view: params.get('view') === 'kanban' ? 'kanban' : 'tabela',
  }
}

export function writeTccFilters(filters: TccFilters): URLSearchParams {
  const params = new URLSearchParams()

  if (filters.q.trim()) params.set('q', filters.q.trim())
  if (filters.status) params.set('status', filters.status)
  if (filters.tipo) params.set('tipo', filters.tipo)
  if (filters.idioma) params.set('idioma', filters.idioma)
  if (filters.semestre) params.set('semestre', filters.semestre)
  if (filters.curso) params.set('curso', filters.curso)
  if (filters.orientador) params.set('orientador', filters.orientador)
  if (filters.aluno) params.set('aluno', filters.aluno)
  if (filters.pdf) params.set('pdf', '1')
  if (filters.view === 'kanban') params.set('view', 'kanban')

  return params
}

export function hasActiveFilters(filters: TccFilters): boolean {
  return Boolean(
    filters.q.trim() ||
      filters.status ||
      filters.tipo ||
      filters.idioma ||
      filters.semestre ||
      filters.curso ||
      filters.orientador ||
      filters.aluno ||
      filters.pdf,
  )
}
