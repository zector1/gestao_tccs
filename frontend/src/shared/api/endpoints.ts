import axios from 'axios'
import { apiClient, resolveMediaUrl } from './client'
import type {
  Aluno,
  AlunoPayload,
  Curso,
  CursoPayload,
  Departamento,
  DepartamentoPayload,
  EstatisticasTCC,
  Professor,
  ProfessorPayload,
  TCC,
  TccPayload,
  UnidadeAcademica,
  UnidadeAcademicaPayload,
} from './types'

function createCrudService<T, TPayload>(resource: string) {
  return {
    async list(search?: string): Promise<T[]> {
      const params = search?.trim() ? { search: search.trim() } : undefined
      const { data } = await apiClient.get<T[]>(`/${resource}/`, { params })
      return data
    },
    async get(id: number): Promise<T> {
      const { data } = await apiClient.get<T>(`/${resource}/${id}/`)
      return data
    },
    async create(payload: TPayload): Promise<T> {
      const { data } = await apiClient.post<T>(`/${resource}/`, payload)
      return data
    },
    async update(id: number, payload: Partial<TPayload>): Promise<T> {
      const { data } = await apiClient.patch<T>(`/${resource}/${id}/`, payload)
      return data
    },
    async remove(id: number): Promise<void> {
      await apiClient.delete(`/${resource}/${id}/`)
    },
  }
}

export const unidadesApi = createCrudService<UnidadeAcademica, UnidadeAcademicaPayload>(
  'unidades-academicas',
)
export const departamentosApi = createCrudService<Departamento, DepartamentoPayload>(
  'departamentos',
)
export const cursosApi = createCrudService<Curso, CursoPayload>('cursos')
export const alunosApi = createCrudService<Aluno, AlunoPayload>('alunos')
export const professoresApi = createCrudService<Professor, ProfessorPayload>('professores')

function buildTccFormData(payload: Partial<TccPayload>): FormData {
  const formData = new FormData()

  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined) continue
    if (key === 'arquivo') {
      if (value instanceof File) {
        formData.append('arquivo', value)
      }
      continue
    }
    if (value === null) {
      formData.append(key, '')
      continue
    }
    formData.append(key, String(value))
  }

  return formData
}

export const tccsApi = {
  async list(search?: string): Promise<TCC[]> {
    const params = search?.trim() ? { search: search.trim() } : undefined
    const { data } = await apiClient.get<TCC[]>('/tccs/', { params })
    return data
  },

  async get(id: number): Promise<TCC> {
    const { data } = await apiClient.get<TCC>(`/tccs/${id}/`)
    return data
  },

  async create(payload: TccPayload, onUploadProgress?: (percent: number) => void): Promise<TCC> {
    const formData = buildTccFormData(payload)
    const { data } = await apiClient.post<TCC>('/tccs/', formData, {
      onUploadProgress: (event) => {
        if (!onUploadProgress || !event.total) return
        onUploadProgress(Math.round((event.loaded * 100) / event.total))
      },
    })
    return data
  },

  async updateFormData(
    id: number,
    payload: Partial<TccPayload>,
    onUploadProgress?: (percent: number) => void,
  ): Promise<TCC> {
    const formData = buildTccFormData(payload)
    const { data } = await apiClient.patch<TCC>(`/tccs/${id}/`, formData, {
      onUploadProgress: (event) => {
        if (!onUploadProgress || !event.total) return
        onUploadProgress(Math.round((event.loaded * 100) / event.total))
      },
    })
    return data
  },

  async patchJson(id: number, payload: Partial<Omit<TccPayload, 'arquivo'>>): Promise<TCC> {
    const { data } = await apiClient.patch<TCC>(`/tccs/${id}/`, payload)
    return data
  },

  async remove(id: number): Promise<void> {
    await apiClient.delete(`/tccs/${id}/`)
  },

  async getEstatisticas(): Promise<EstatisticasTCC> {
    const { data } = await apiClient.get<EstatisticasTCC>('/tccs/estatisticas/')
    return data
  },

  async fetchPdfBlob(filePathOrUrl: string): Promise<Blob> {
    const resolved = resolveMediaUrl(filePathOrUrl)
    if (!resolved) {
      throw new Error('Nenhum arquivo PDF associado a este TCC.')
    }
    const { data } = await axios.get<Blob>(resolved, { responseType: 'blob' })
    return data
  },
}
