export const TCC_STATUS = {
  EM_ELABORACAO: '0',
  ENVIADO: '1',
  APROVADO: '2',
  REPROVADO: '3',
} as const

export type TccStatus = (typeof TCC_STATUS)[keyof typeof TCC_STATUS]

export const TCC_STATUS_OPTIONS: ReadonlyArray<{ value: TccStatus; label: string }> = [
  { value: '0', label: 'Em Elaboração' },
  { value: '1', label: 'Enviado' },
  { value: '2', label: 'Aprovado' },
  { value: '3', label: 'Reprovado' },
]

export const TCC_STATUS_LABELS: Record<TccStatus, string> = {
  '0': 'Em Elaboração',
  '1': 'Enviado',
  '2': 'Aprovado',
  '3': 'Reprovado',
}

export const TCC_TIPO_OPTIONS = [
  { value: 'MONOGRAFIA', label: 'Monografia' },
  { value: 'RELATORIO_ESTAGIO', label: 'Relatório de Estágio' },
  { value: 'RELATORIO_TECNICO', label: 'Relatório Técnico' },
  { value: 'ARTIGO', label: 'Artigo' },
] as const

export type TccTipo = (typeof TCC_TIPO_OPTIONS)[number]['value']

export const TCC_TIPO_LABELS: Record<TccTipo, string> = {
  MONOGRAFIA: 'Monografia',
  RELATORIO_ESTAGIO: 'Relatório de Estágio',
  RELATORIO_TECNICO: 'Relatório Técnico',
  ARTIGO: 'Artigo',
}

export const TCC_IDIOMA_OPTIONS = [
  { value: 'PT', label: 'Português' },
  { value: 'EN', label: 'Inglês' },
] as const

export type TccIdioma = (typeof TCC_IDIOMA_OPTIONS)[number]['value']

export const TCC_IDIOMA_LABELS: Record<TccIdioma, string> = {
  PT: 'Português',
  EN: 'Inglês',
}

export const TCC_SEMESTRES = [
  '2020/1',
  '2020/2',
  '2021/1',
  '2021/2',
  '2022/1',
  '2022/2',
  '2023/1',
  '2023/2',
  '2024/1',
  '2024/2',
  '2025/1',
  '2025/2',
  '2026/1',
] as const

export type TccSemestre = (typeof TCC_SEMESTRES)[number]

export interface UnidadeAcademica {
  id: number
  nome: string
  sigla: string
}

export type UnidadeAcademicaPayload = Omit<UnidadeAcademica, 'id'>

export interface Departamento {
  id: number
  nome: string
  sigla: string
  unidade_academica: number
}

export type DepartamentoPayload = Omit<Departamento, 'id'>

export interface Curso {
  id: number
  nome: string
  sigla: string
  codigo: string
}

export type CursoPayload = Omit<Curso, 'id'>

export interface Aluno {
  id: number
  nome: string
  matricula: string
  curso: number
}

export type AlunoPayload = Omit<Aluno, 'id'>

export interface Professor {
  id: number
  nome: string
  departamento: number
}

export type ProfessorPayload = Omit<Professor, 'id'>

export interface TCC {
  id: number
  titulo: string
  resumo: string
  palavras_chave: string
  tipo: TccTipo
  idioma: TccIdioma
  aluno: number
  orientador: number
  coorientador: number | null
  presidente: number
  primeiro_membro: number
  segundo_membro: number
  semestre_letivo_defesa: TccSemestre | null
  status: TccStatus
  arquivo: string | null
  status_display: string
  tipo_display: string
  idioma_display: string
}

export interface TccPayload {
  titulo: string
  resumo: string
  palavras_chave: string
  tipo: TccTipo
  idioma: TccIdioma
  aluno: number
  orientador: number
  coorientador: number | null
  presidente: number
  primeiro_membro: number
  segundo_membro: number
  semestre_letivo_defesa: TccSemestre | null
  status: TccStatus
  arquivo?: File | null
}

export interface EstatisticasTCC {
  total_geral: number
  por_status: Record<string, number>
  por_tipo: Record<string, number>
  por_idioma: Record<string, number>
  por_semestre: Record<string, number>
  por_orientador: Record<string, number>
  por_coorientador: Record<string, number>
  por_curso: Record<string, number>
  por_departamento: Record<string, number>
  por_unidade_academica: Record<string, number>
}
