import { useCallback, useMemo } from 'react'
import type {
  Aluno,
  Curso,
  Departamento,
  Professor,
  TCC,
  UnidadeAcademica,
} from '../api/types'
import {
  useAlunosQuery,
  useCursosQuery,
  useDepartamentosQuery,
  useProfessoresQuery,
  useUnidadesQuery,
} from './queries'

export interface HydratedDepartamento extends Departamento {
  unidadeObj: UnidadeAcademica | null
}

export interface HydratedAluno extends Aluno {
  cursoObj: Curso | null
}

export interface HydratedProfessor extends Professor {
  departamentoObj: HydratedDepartamento | null
}

export interface HydratedTCC extends TCC {
  alunoObj: HydratedAluno | null
  orientadorObj: HydratedProfessor | null
  coorientadorObj: HydratedProfessor | null
  presidenteObj: HydratedProfessor | null
  primeiroMembroObj: HydratedProfessor | null
  segundoMembroObj: HydratedProfessor | null
}

function buildMap<T extends { id: number }>(items: T[] | undefined): Map<number, T> {
  const map = new Map<number, T>()
  if (!items) return map
  for (const item of items) {
    map.set(item.id, item)
  }
  return map
}

/**
 * Hidrata chaves estrangeiras retornadas pelo DRF em objetos relacionais completos
 * usando Maps em memória (O(1) por lookup, sem requisições N+1).
 */
export function useAcademicLookup() {
  const unidadesQuery = useUnidadesQuery()
  const departamentosQuery = useDepartamentosQuery()
  const cursosQuery = useCursosQuery()
  const alunosQuery = useAlunosQuery()
  const professoresQuery = useProfessoresQuery()

  const unidadeById = useMemo(() => buildMap(unidadesQuery.data), [unidadesQuery.data])
  const departamentoById = useMemo(
    () => buildMap(departamentosQuery.data),
    [departamentosQuery.data],
  )
  const cursoById = useMemo(() => buildMap(cursosQuery.data), [cursosQuery.data])
  const alunoById = useMemo(() => buildMap(alunosQuery.data), [alunosQuery.data])
  const professorById = useMemo(() => buildMap(professoresQuery.data), [professoresQuery.data])

  const hydrateDepartamento = useCallback(
    (depto: Departamento): HydratedDepartamento => ({
      ...depto,
      unidadeObj: unidadeById.get(depto.unidade_academica) ?? null,
    }),
    [unidadeById],
  )

  const hydrateAluno = useCallback(
    (aluno: Aluno): HydratedAluno => ({
      ...aluno,
      cursoObj: cursoById.get(aluno.curso) ?? null,
    }),
    [cursoById],
  )

  const hydrateProfessor = useCallback(
    (prof: Professor): HydratedProfessor => {
      const depto = departamentoById.get(prof.departamento)
      return {
        ...prof,
        departamentoObj: depto ? hydrateDepartamento(depto) : null,
      }
    },
    [departamentoById, hydrateDepartamento],
  )

  const hydrateProfessorById = useCallback(
    (id: number | null): HydratedProfessor | null => {
      if (id === null) return null
      const prof = professorById.get(id)
      return prof ? hydrateProfessor(prof) : null
    },
    [professorById, hydrateProfessor],
  )

  const hydrateTcc = useCallback(
    (tcc: TCC): HydratedTCC => {
      const aluno = alunoById.get(tcc.aluno)
      return {
        ...tcc,
        alunoObj: aluno ? hydrateAluno(aluno) : null,
        orientadorObj: hydrateProfessorById(tcc.orientador),
        coorientadorObj: hydrateProfessorById(tcc.coorientador),
        presidenteObj: hydrateProfessorById(tcc.presidente),
        primeiroMembroObj: hydrateProfessorById(tcc.primeiro_membro),
        segundoMembroObj: hydrateProfessorById(tcc.segundo_membro),
      }
    },
    [alunoById, hydrateAluno, hydrateProfessorById],
  )

  const isLoading =
    unidadesQuery.isLoading ||
    departamentosQuery.isLoading ||
    cursosQuery.isLoading ||
    alunosQuery.isLoading ||
    professoresQuery.isLoading

  const error =
    unidadesQuery.error ??
    departamentosQuery.error ??
    cursosQuery.error ??
    alunosQuery.error ??
    professoresQuery.error ??
    null

  return {
    unidades: unidadesQuery.data ?? [],
    departamentos: departamentosQuery.data ?? [],
    cursos: cursosQuery.data ?? [],
    alunos: alunosQuery.data ?? [],
    professores: professoresQuery.data ?? [],
    unidadeById,
    departamentoById,
    cursoById,
    alunoById,
    professorById,
    hydrateDepartamento,
    hydrateAluno,
    hydrateProfessor,
    hydrateTcc,
    isLoading,
    error,
  }
}
