import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  alunosApi,
  cursosApi,
  departamentosApi,
  professoresApi,
  tccsApi,
  unidadesApi,
} from '../api/endpoints'
import type {
  AlunoPayload,
  CursoPayload,
  DepartamentoPayload,
  ProfessorPayload,
  TccPayload,
  UnidadeAcademicaPayload,
} from '../api/types'

export const queryKeys = {
  unidades: ['unidades'] as const,
  departamentos: ['departamentos'] as const,
  cursos: ['cursos'] as const,
  alunos: ['alunos'] as const,
  professores: ['professores'] as const,
  tccs: ['tccs'] as const,
  tccDetail: (id: number) => ['tccs', id] as const,
  tccEstatisticas: ['tccs', 'estatisticas'] as const,
}

export function useUnidadesQuery() {
  return useQuery({ queryKey: queryKeys.unidades, queryFn: () => unidadesApi.list() })
}

export function useDepartamentosQuery() {
  return useQuery({ queryKey: queryKeys.departamentos, queryFn: () => departamentosApi.list() })
}

export function useCursosQuery() {
  return useQuery({ queryKey: queryKeys.cursos, queryFn: () => cursosApi.list() })
}

export function useAlunosQuery() {
  return useQuery({ queryKey: queryKeys.alunos, queryFn: () => alunosApi.list() })
}

export function useProfessoresQuery() {
  return useQuery({ queryKey: queryKeys.professores, queryFn: () => professoresApi.list() })
}

export function useTccsQuery() {
  return useQuery({ queryKey: queryKeys.tccs, queryFn: () => tccsApi.list() })
}

export function useTccDetailQuery(id: number | null) {
  return useQuery({
    queryKey: queryKeys.tccDetail(id ?? 0),
    queryFn: () => tccsApi.get(id!),
    enabled: id !== null && id > 0,
  })
}

export function useEstatisticasQuery() {
  return useQuery({
    queryKey: queryKeys.tccEstatisticas,
    queryFn: () => tccsApi.getEstatisticas(),
  })
}

export function useCreateAlunoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: AlunoPayload) => alunosApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.alunos })
    },
  })
}

export function useUpdateAlunoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<AlunoPayload> }) =>
      alunosApi.update(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.alunos })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useDeleteAlunoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => alunosApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.alunos })
      void qc.invalidateQueries({ queryKey: queryKeys.tccs })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useCreateProfessorMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: ProfessorPayload) => professoresApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.professores })
    },
  })
}

export function useUpdateProfessorMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<ProfessorPayload> }) =>
      professoresApi.update(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.professores })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useDeleteProfessorMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => professoresApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.professores })
      void qc.invalidateQueries({ queryKey: queryKeys.tccs })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useCreateUnidadeMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: UnidadeAcademicaPayload) => unidadesApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.unidades })
    },
  })
}

export function useUpdateUnidadeMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<UnidadeAcademicaPayload> }) =>
      unidadesApi.update(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.unidades })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useDeleteUnidadeMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => unidadesApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.unidades })
      void qc.invalidateQueries({ queryKey: queryKeys.departamentos })
      void qc.invalidateQueries({ queryKey: queryKeys.professores })
      void qc.invalidateQueries({ queryKey: queryKeys.tccs })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useCreateDepartamentoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: DepartamentoPayload) => departamentosApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.departamentos })
    },
  })
}

export function useUpdateDepartamentoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<DepartamentoPayload> }) =>
      departamentosApi.update(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.departamentos })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useDeleteDepartamentoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => departamentosApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.departamentos })
      void qc.invalidateQueries({ queryKey: queryKeys.professores })
      void qc.invalidateQueries({ queryKey: queryKeys.tccs })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useCreateCursoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CursoPayload) => cursosApi.create(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.cursos })
    },
  })
}

export function useUpdateCursoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<CursoPayload> }) =>
      cursosApi.update(id, payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.cursos })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useDeleteCursoMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => cursosApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.cursos })
      void qc.invalidateQueries({ queryKey: queryKeys.alunos })
      void qc.invalidateQueries({ queryKey: queryKeys.tccs })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useCreateTccMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      payload,
      onUploadProgress,
    }: {
      payload: TccPayload
      onUploadProgress?: (percent: number) => void
    }) => tccsApi.create(payload, onUploadProgress),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.tccs })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useUpdateTccMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      payload,
      onUploadProgress,
    }: {
      id: number
      payload: Partial<TccPayload>
      onUploadProgress?: (percent: number) => void
    }) => tccsApi.updateFormData(id, payload, onUploadProgress),
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: queryKeys.tccs })
      void qc.invalidateQueries({ queryKey: queryKeys.tccDetail(vars.id) })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}

export function useDeleteTccMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => tccsApi.remove(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.tccs })
      void qc.invalidateQueries({ queryKey: queryKeys.tccEstatisticas })
    },
  })
}
