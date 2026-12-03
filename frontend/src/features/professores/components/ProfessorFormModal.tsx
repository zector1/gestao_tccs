import { zodResolver } from '@hookform/resolvers/zod'
import { X } from '@phosphor-icons/react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { normalizeApiError } from '@/shared/api/client'
import type { Professor } from '@/shared/api/types'
import { useCreateProfessorMutation, useUpdateProfessorMutation } from '@/shared/hooks/queries'
import type { HydratedDepartamento } from '@/shared/hooks/useAcademicLookup'
import { professorSchema, type ProfessorFormValues } from '../schemas/professorSchema'

interface ProfessorFormModalProps {
  open: boolean
  professor: Professor | null
  departamentos: HydratedDepartamento[]
  onClose: () => void
  onSuccess?: (saved: Professor, isEdit: boolean) => void
}

export function ProfessorFormModal(props: ProfessorFormModalProps) {
  if (!props.open) return null
  return (
    <ProfessorFormContent
      key={props.professor?.id ?? 'new'}
      professor={props.professor}
      departamentos={props.departamentos}
      onClose={props.onClose}
      onSuccess={props.onSuccess}
    />
  )
}

function ProfessorFormContent({
  professor,
  departamentos,
  onClose,
  onSuccess,
}: Omit<ProfessorFormModalProps, 'open'>) {
  const isEdit = professor !== null
  const createMutation = useCreateProfessorMutation()
  const updateMutation = useUpdateProfessorMutation()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProfessorFormValues>({
    resolver: zodResolver(professorSchema),
    defaultValues: {
      nome: professor?.nome ?? '',
      departamento: professor?.departamento ?? departamentos[0]?.id ?? 0,
    },
  })

  const onSubmit = async (values: ProfessorFormValues) => {
    setSubmitError(null)
    try {
      const saved = isEdit
        ? await updateMutation.mutateAsync({ id: professor.id, payload: values })
        : await createMutation.mutateAsync(values)
      onSuccess?.(saved, isEdit)
      onClose()
    } catch (err) {
      const normalized = normalizeApiError(err)
      for (const [field, msg] of Object.entries(normalized.fieldErrors)) {
        if (field === 'nome' || field === 'departamento') {
          setError(field, { message: msg })
        }
      }
      setSubmitError(normalized.message)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="professor-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-overlay)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] pb-3">
          <h2
            id="professor-form-title"
            className="text-base font-semibold text-[var(--ink-primary)]"
          >
            {isEdit ? 'Editar Professor' : 'Cadastrar Professor'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar formulário"
            className="rounded-[var(--radius-sm)] p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="mt-4 space-y-4">
          {submitError ? (
            <div className="rounded-[var(--radius-sm)] border border-[var(--danger)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger)]">
              {submitError}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="professor-nome"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              Nome completo
            </label>
            <input
              id="professor-nome"
              type="text"
              {...register('nome')}
              className="mt-1 h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink-primary)]"
            />
            {errors.nome ? (
              <p className="mt-1 text-xs text-[var(--danger)]">{errors.nome.message}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="professor-depto"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              Departamento
            </label>
            <select
              id="professor-depto"
              {...register('departamento', { valueAsNumber: true })}
              className="mt-1 h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink-primary)]"
            >
              <option value={0}>Selecione...</option>
              {departamentos.map((depto) => (
                <option key={depto.id} value={depto.id}>
                  {depto.nome} ({depto.sigla}
                  {depto.unidadeObj ? ` · ${depto.unidadeObj.sigla}` : ''})
                </option>
              ))}
            </select>
            {errors.departamento ? (
              <p className="mt-1 text-xs text-[var(--danger)]">{errors.departamento.message}</p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--rule-hairline)] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] px-3.5 text-sm font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="h-9 rounded-[var(--radius-sm)] bg-[var(--accent)] px-4 text-sm font-medium text-[var(--ink-on-accent)] hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {isSubmitting ? 'Salvando...' : isEdit ? 'Salvar alterações' : 'Cadastrar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
