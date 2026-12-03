import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { normalizeApiError } from '@/shared/api/client'
import type { Departamento, UnidadeAcademica } from '@/shared/api/types'
import { Button } from '@/shared/components/ui/Button'
import { Field } from '@/shared/components/ui/Field'
import { fieldDescribedBy } from '@/shared/components/ui/form'
import { Input } from '@/shared/components/ui/Input'
import { Modal } from '@/shared/components/ui/Modal'
import { useToast } from '@/shared/components/ui/toast-context'
import { useCreateDepartamentoMutation, useUpdateDepartamentoMutation } from '@/shared/hooks/queries'
import { departamentoSchema, type DepartamentoFormValues } from '../schemas/estruturaSchemas'

interface DepartamentoFormModalProps {
  open: boolean
  departamento: Departamento | null
  unidades: UnidadeAcademica[]
  onClose: () => void
}

export function DepartamentoFormModal(props: DepartamentoFormModalProps) {
  if (!props.open) return null
  return <DepartamentoFormContent key={props.departamento?.id ?? 'new'} {...props} />
}

function DepartamentoFormContent({
  departamento,
  unidades,
  onClose,
}: DepartamentoFormModalProps) {
  const { showToast } = useToast()
  const createMutation = useCreateDepartamentoMutation()
  const updateMutation = useUpdateDepartamentoMutation()
  const [submitError, setSubmitError] = useState<string | null>(null)
  const isEdit = departamento !== null

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<DepartamentoFormValues>({
    resolver: zodResolver(departamentoSchema),
    defaultValues: {
      nome: departamento?.nome ?? '',
      sigla: departamento?.sigla ?? '',
      unidade_academica: departamento?.unidade_academica ?? 0,
    },
  })

  const onSubmit = async (values: DepartamentoFormValues) => {
    setSubmitError(null)
    const payload = {
      nome: values.nome.trim(),
      sigla: values.sigla.trim().toUpperCase(),
      unidade_academica: values.unidade_academica,
    }

    try {
      if (isEdit && departamento) {
        await updateMutation.mutateAsync({ id: departamento.id, payload })
        showToast({ variant: 'success', title: 'Departamento atualizado', description: payload.nome })
      } else {
        await createMutation.mutateAsync(payload)
        showToast({ variant: 'success', title: 'Departamento cadastrado', description: payload.nome })
      }
      onClose()
    } catch (error) {
      const normalized = normalizeApiError(error)
      for (const [field, message] of Object.entries(normalized.fieldErrors)) {
        if (field === 'nome' || field === 'sigla' || field === 'unidade_academica') {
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
      title={isEdit ? 'Editar Departamento' : 'Cadastrar Departamento'}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" form="departamento-form" loading={isSubmitting}>
            {isEdit ? 'Salvar alterações' : 'Cadastrar'}
          </Button>
        </>
      }
    >
      <form
        id="departamento-form"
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

        <Field id="departamento-nome" label="Nome" required error={errors.nome?.message}>
          <Input
            id="departamento-nome"
            {...register('nome')}
            invalid={Boolean(errors.nome)}
            aria-describedby={fieldDescribedBy(
              'departamento-nome',
              undefined,
              errors.nome?.message,
            )}
            placeholder="Ciência da Computação"
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="departamento-sigla" label="Sigla" required error={errors.sigla?.message}>
            <Input
              id="departamento-sigla"
              {...register('sigla')}
              invalid={Boolean(errors.sigla)}
              aria-describedby={fieldDescribedBy(
                'departamento-sigla',
                undefined,
                errors.sigla?.message,
              )}
              placeholder="DCC"
              className="font-mono-code uppercase"
            />
          </Field>

          <Field
            id="departamento-unidade"
            label="Unidade acadêmica"
            required
            error={errors.unidade_academica?.message}
          >
            <select
              id="departamento-unidade"
              {...register('unidade_academica', { valueAsNumber: true })}
              aria-invalid={Boolean(errors.unidade_academica) || undefined}
              aria-describedby={fieldDescribedBy(
                'departamento-unidade',
                undefined,
                errors.unidade_academica?.message,
              )}
              className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink-primary)]"
            >
              <option value={0}>Selecione...</option>
              {unidades.map((unidade) => (
                <option key={unidade.id} value={unidade.id}>
                  {unidade.sigla} · {unidade.nome}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </form>
    </Modal>
  )
}
