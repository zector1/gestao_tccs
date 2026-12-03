import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { normalizeApiError } from '@/shared/api/client'
import type { Curso } from '@/shared/api/types'
import { Button } from '@/shared/components/ui/Button'
import { Field } from '@/shared/components/ui/Field'
import { fieldDescribedBy } from '@/shared/components/ui/form'
import { Input } from '@/shared/components/ui/Input'
import { Modal } from '@/shared/components/ui/Modal'
import { useToast } from '@/shared/components/ui/toast-context'
import { useCreateCursoMutation, useUpdateCursoMutation } from '@/shared/hooks/queries'
import { cursoSchema, type CursoFormValues } from '../schemas/estruturaSchemas'

interface CursoFormModalProps {
  open: boolean
  curso: Curso | null
  onClose: () => void
}

export function CursoFormModal(props: CursoFormModalProps) {
  if (!props.open) return null
  return <CursoFormContent key={props.curso?.id ?? 'new'} {...props} />
}

function CursoFormContent({ curso, onClose }: CursoFormModalProps) {
  const { showToast } = useToast()
  const createMutation = useCreateCursoMutation()
  const updateMutation = useUpdateCursoMutation()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isEdit = curso !== null

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CursoFormValues>({
    resolver: zodResolver(cursoSchema),
    defaultValues: {
      nome: curso?.nome ?? '',
      sigla: curso?.sigla ?? '',
      codigo: curso?.codigo ?? '',
    },
  })

  const onSubmit = async (values: CursoFormValues) => {
    setSubmitError(null)
    const payload = {
      nome: values.nome.trim(),
      sigla: values.sigla.trim().toUpperCase(),
      codigo: values.codigo.trim().toUpperCase(),
    }

    try {
      if (isEdit && curso) {
        await updateMutation.mutateAsync({ id: curso.id, payload })
        showToast({ variant: 'success', title: 'Curso atualizado', description: payload.nome })
      } else {
        await createMutation.mutateAsync(payload)
        showToast({ variant: 'success', title: 'Curso cadastrado', description: payload.nome })
      }
      onClose()
    } catch (error) {
      const normalized = normalizeApiError(error)
      for (const [field, message] of Object.entries(normalized.fieldErrors)) {
        if (field === 'nome' || field === 'sigla' || field === 'codigo') {
          setError(field, { message })
        }
      }
      setSubmitError(normalized.message)
    }
  }

  return (
    <Modal
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={isEdit ? 'Editar Curso' : 'Cadastrar Curso'}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" form="curso-form" loading={isSubmitting}>
            {isEdit ? 'Salvar alterações' : 'Cadastrar'}
          </Button>
        </>
      }
    >
      <form
        id="curso-form"
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        className="space-y-4"
        noValidate
      >
        {submitError ? (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] border border-[var(--danger)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger)]"
          >
            {submitError}
          </div>
        ) : null}

        <Field id="curso-nome" label="Nome" required error={errors.nome?.message}>
          <Input
            id="curso-nome"
            {...register('nome')}
            invalid={Boolean(errors.nome)}
            aria-describedby={fieldDescribedBy('curso-nome', undefined, errors.nome?.message)}
            placeholder="Sistemas de Informação"
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="curso-sigla" label="Sigla" required error={errors.sigla?.message}>
            <Input
              id="curso-sigla"
              {...register('sigla')}
              invalid={Boolean(errors.sigla)}
              aria-describedby={fieldDescribedBy('curso-sigla', undefined, errors.sigla?.message)}
              placeholder="BSI"
              className="font-mono-code uppercase"
            />
          </Field>

          <Field
            id="curso-codigo"
            label="Código"
            required
            hint="Código institucional do curso."
            error={errors.codigo?.message}
          >
            <Input
              id="curso-codigo"
              {...register('codigo')}
              invalid={Boolean(errors.codigo)}
              aria-describedby={fieldDescribedBy(
                'curso-codigo',
                'Código institucional do curso.',
                errors.codigo?.message,
              )}
              placeholder="G014"
              className="font-mono-code uppercase"
            />
          </Field>
        </div>
      </form>
    </Modal>
  )
}
