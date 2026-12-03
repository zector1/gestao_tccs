import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { normalizeApiError } from '@/shared/api/client'
import type { UnidadeAcademica } from '@/shared/api/types'
import { Button } from '@/shared/components/ui/Button'
import { Field } from '@/shared/components/ui/Field'
import { fieldDescribedBy } from '@/shared/components/ui/form'
import { Input } from '@/shared/components/ui/Input'
import { Modal } from '@/shared/components/ui/Modal'
import { useToast } from '@/shared/components/ui/toast-context'
import { useCreateUnidadeMutation, useUpdateUnidadeMutation } from '@/shared/hooks/queries'
import { unidadeSchema, type UnidadeFormValues } from '../schemas/estruturaSchemas'

interface UnidadeFormModalProps {
  open: boolean
  unidade: UnidadeAcademica | null
  onClose: () => void
}

export function UnidadeFormModal(props: UnidadeFormModalProps) {
  if (!props.open) return null
  return <UnidadeFormContent key={props.unidade?.id ?? 'new'} {...props} />
}

function UnidadeFormContent({ unidade, onClose }: UnidadeFormModalProps) {
  const { showToast } = useToast()
  const createMutation = useCreateUnidadeMutation()
  const updateMutation = useUpdateUnidadeMutation()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isEdit = unidade !== null

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UnidadeFormValues>({
    resolver: zodResolver(unidadeSchema),
    defaultValues: {
      nome: unidade?.nome ?? '',
      sigla: unidade?.sigla ?? '',
    },
  })

  const onSubmit = async (values: UnidadeFormValues) => {
    setSubmitError(null)
    const payload = {
      nome: values.nome.trim(),
      sigla: values.sigla.trim().toUpperCase(),
    }

    try {
      if (isEdit && unidade) {
        await updateMutation.mutateAsync({ id: unidade.id, payload })
        showToast({ variant: 'success', title: 'Unidade atualizada', description: payload.nome })
      } else {
        await createMutation.mutateAsync(payload)
        showToast({ variant: 'success', title: 'Unidade cadastrada', description: payload.nome })
      }
      onClose()
    } catch (error) {
      const normalized = normalizeApiError(error)
      for (const [field, message] of Object.entries(normalized.fieldErrors)) {
        if (field === 'nome' || field === 'sigla') {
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
      title={isEdit ? 'Editar Unidade Acadêmica' : 'Cadastrar Unidade Acadêmica'}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" form="unidade-form" loading={isSubmitting}>
            {isEdit ? 'Salvar alterações' : 'Cadastrar'}
          </Button>
        </>
      }
    >
      <form
        id="unidade-form"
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

        <Field id="unidade-nome" label="Nome" required error={errors.nome?.message}>
          <Input
            id="unidade-nome"
            {...register('nome')}
            invalid={Boolean(errors.nome)}
            aria-describedby={fieldDescribedBy('unidade-nome', undefined, errors.nome?.message)}
            placeholder="Escola de Engenharia"
          />
        </Field>

        <Field
          id="unidade-sigla"
          label="Sigla"
          required
          hint="Até 10 caracteres, sem espaços."
          error={errors.sigla?.message}
        >
          <Input
            id="unidade-sigla"
            {...register('sigla')}
            invalid={Boolean(errors.sigla)}
            aria-describedby={fieldDescribedBy(
              'unidade-sigla',
              'Até 10 caracteres, sem espaços.',
              errors.sigla?.message,
            )}
            placeholder="EENG"
            className="font-mono-code uppercase"
          />
        </Field>
      </form>
    </Modal>
  )
}
