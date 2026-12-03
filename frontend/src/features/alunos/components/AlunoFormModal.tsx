import { zodResolver } from '@hookform/resolvers/zod'
import { X } from '@phosphor-icons/react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { normalizeApiError } from '@/shared/api/client'
import type { Aluno, Curso } from '@/shared/api/types'
import { useCreateAlunoMutation, useUpdateAlunoMutation } from '@/shared/hooks/queries'
import { alunoSchema, type AlunoFormValues } from '../schemas/alunoSchema'

interface AlunoFormModalProps {
  open: boolean
  aluno: Aluno | null
  cursos: Curso[]
  onClose: () => void
  onSuccess?: (saved: Aluno, isEdit: boolean) => void
}

export function AlunoFormModal(props: AlunoFormModalProps) {
  if (!props.open) return null
  return (
    <AlunoFormContent
      key={props.aluno?.id ?? 'new'}
      aluno={props.aluno}
      cursos={props.cursos}
      onClose={props.onClose}
      onSuccess={props.onSuccess}
    />
  )
}

function AlunoFormContent({
  aluno,
  cursos,
  onClose,
  onSuccess,
}: Omit<AlunoFormModalProps, 'open'>) {
  const isEdit = aluno !== null
  const createMutation = useCreateAlunoMutation()
  const updateMutation = useUpdateAlunoMutation()
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AlunoFormValues>({
    resolver: zodResolver(alunoSchema),
    defaultValues: {
      nome: aluno?.nome ?? '',
      matricula: aluno?.matricula ?? '',
      curso: aluno?.curso ?? cursos[0]?.id ?? 0,
    },
  })

  const onSubmit = async (values: AlunoFormValues) => {
    setSubmitError(null)
    try {
      const saved = isEdit
        ? await updateMutation.mutateAsync({ id: aluno.id, payload: values })
        : await createMutation.mutateAsync(values)
      onSuccess?.(saved, isEdit)
      onClose()
    } catch (err) {
      const normalized = normalizeApiError(err)
      for (const [field, msg] of Object.entries(normalized.fieldErrors)) {
        if (field === 'nome' || field === 'matricula' || field === 'curso') {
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
      aria-labelledby="aluno-form-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-6 shadow-[var(--shadow-overlay)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] pb-3">
          <h2 id="aluno-form-title" className="text-base font-semibold text-[var(--ink-primary)]">
            {isEdit ? 'Editar Aluno' : 'Cadastrar Aluno'}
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
            <label htmlFor="aluno-nome" className="block text-xs font-medium text-[var(--ink-secondary)]">
              Nome completo
            </label>
            <input
              id="aluno-nome"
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
              htmlFor="aluno-matricula"
              className="block text-xs font-medium text-[var(--ink-secondary)]"
            >
              Matrícula
            </label>
            <input
              id="aluno-matricula"
              type="text"
              {...register('matricula')}
              className="mt-1 h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 font-mono-code text-sm text-[var(--ink-primary)]"
            />
            {errors.matricula ? (
              <p className="mt-1 text-xs text-[var(--danger)]">{errors.matricula.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="aluno-curso" className="block text-xs font-medium text-[var(--ink-secondary)]">
              Curso
            </label>
            <select
              id="aluno-curso"
              {...register('curso', { valueAsNumber: true })}
              className="mt-1 h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink-primary)]"
            >
              <option value={0}>Selecione...</option>
              {cursos.map((curso) => (
                <option key={curso.id} value={curso.id}>
                  {curso.nome} ({curso.sigla})
                </option>
              ))}
            </select>
            {errors.curso ? (
              <p className="mt-1 text-xs text-[var(--danger)]">{errors.curso.message}</p>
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
