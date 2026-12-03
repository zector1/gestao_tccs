import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, ArrowRight, Check } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { Controller, useForm, type Path } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { normalizeApiError } from '@/shared/api/client'
import {
  TCC_IDIOMA_OPTIONS,
  TCC_SEMESTRES,
  TCC_STATUS_OPTIONS,
  TCC_TIPO_OPTIONS,
  type TCC,
} from '@/shared/api/types'
import { FileDropzone } from '@/shared/components/FileDropzone'
import { SearchCombobox, type SearchComboboxOption } from '@/shared/components/SearchCombobox'
import { TagInput } from '@/shared/components/TagInput'
import { Button } from '@/shared/components/ui/Button'
import { Field } from '@/shared/components/ui/Field'
import { fieldDescribedBy } from '@/shared/components/ui/form'
import { Input } from '@/shared/components/ui/Input'
import { Textarea } from '@/shared/components/ui/Textarea'
import { useToast } from '@/shared/components/ui/toast-context'
import { useAcademicLookup } from '@/shared/hooks/useAcademicLookup'
import { useCreateTccMutation, useUpdateTccMutation } from '@/shared/hooks/queries'
import {
  TCC_STEP_FIELDS,
  tccFormSchema,
  toTccPayload,
  type TccFormValues,
} from '../schemas/tccSchema'

interface TccFormWizardProps {
  mode: 'create' | 'edit'
  tcc?: TCC | null
}

const STEPS = [
  {
    title: 'Identificação',
    description: 'Título, resumo, palavras-chave, tipo e idioma do trabalho.',
    fields: TCC_STEP_FIELDS.identificacao,
  },
  {
    title: 'Autoria e banca',
    description: 'Aluno responsável, orientação e composição da banca examinadora.',
    fields: TCC_STEP_FIELDS.autoria,
  },
  {
    title: 'Defesa e documento',
    description: 'Semestre de defesa, status inicial e o arquivo em PDF.',
    fields: TCC_STEP_FIELDS.defesa,
  },
] as const

const FORM_FIELDS = new Set<string>([
  'titulo',
  'resumo',
  'palavras_chave',
  'tipo',
  'idioma',
  'aluno',
  'orientador',
  'coorientador',
  'presidente',
  'primeiro_membro',
  'segundo_membro',
  'semestre_letivo_defesa',
  'status',
])

function fileNameFromPath(path: string | null | undefined): string | null {
  if (!path) return null
  const segments = path.split('/')
  return segments[segments.length - 1] || null
}

export function TccFormWizard({ mode, tcc = null }: TccFormWizardProps) {
  const navigate = useNavigate()
  const { showToast } = useToast()
  const { alunos, professores, cursos, departamentos } = useAcademicLookup()
  const createMutation = useCreateTccMutation()
  const updateMutation = useUpdateTccMutation()

  const [step, setStep] = useState(0)
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    trigger,
    setValue,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TccFormValues>({
    resolver: zodResolver(tccFormSchema),
    defaultValues: {
      titulo: tcc?.titulo ?? '',
      resumo: tcc?.resumo ?? '',
      palavras_chave: tcc?.palavras_chave ?? '',
      tipo: tcc?.tipo ?? 'MONOGRAFIA',
      idioma: tcc?.idioma ?? 'PT',
      aluno: tcc?.aluno ?? 0,
      orientador: tcc?.orientador ?? 0,
      coorientador: tcc?.coorientador ?? 0,
      presidente: tcc?.presidente ?? 0,
      primeiro_membro: tcc?.primeiro_membro ?? 0,
      segundo_membro: tcc?.segundo_membro ?? 0,
      semestre_letivo_defesa: tcc?.semestre_letivo_defesa ?? '',
      status: tcc?.status ?? '0',
    },
  })

  const alunoOptions = useMemo<SearchComboboxOption[]>(() => {
    const cursoById = new Map(cursos.map((curso) => [curso.id, curso]))
    return alunos
      .map((aluno) => ({
        id: aluno.id,
        label: aluno.nome,
        meta: [aluno.matricula, cursoById.get(aluno.curso)?.sigla].filter(Boolean).join(' · '),
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
  }, [alunos, cursos])

  const professorOptions = useMemo<SearchComboboxOption[]>(() => {
    const deptoById = new Map(departamentos.map((depto) => [depto.id, depto]))
    return professores
      .map((professor) => ({
        id: professor.id,
        label: professor.nome,
        meta: deptoById.get(professor.departamento)?.sigla,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'))
  }, [departamentos, professores])

  const goNext = async () => {
    const fields = [...STEPS[step].fields] as Path<TccFormValues>[]
    const isValid = await trigger(fields, { shouldFocus: true })
    if (isValid) setStep((current) => Math.min(current + 1, STEPS.length - 1))
  }

  const onSubmit = async (values: TccFormValues) => {
    setSubmitError(null)
    const payload = toTccPayload(values, pdfFile)

    try {
      if (mode === 'edit' && tcc) {
        setUploadProgress(pdfFile ? 0 : null)
        await updateMutation.mutateAsync({
          id: tcc.id,
          payload,
          onUploadProgress: setUploadProgress,
        })
        showToast({ variant: 'success', title: 'TCC atualizado', description: payload.titulo })
      } else {
        setUploadProgress(pdfFile ? 0 : null)
        await createMutation.mutateAsync({
          payload,
          onUploadProgress: setUploadProgress,
        })
        showToast({ variant: 'success', title: 'TCC cadastrado', description: payload.titulo })
      }
      void navigate('/tccs')
    } catch (error) {
      const normalized = normalizeApiError(error)
      for (const [field, message] of Object.entries(normalized.fieldErrors)) {
        if (FORM_FIELDS.has(field)) {
          setError(field as Path<TccFormValues>, { message })
        }
      }
      setSubmitError(normalized.message)
    } finally {
      setUploadProgress(null)
    }
  }

  const currentFileName = fileNameFromPath(tcc?.arquivo)

  return (
    <form
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
      className="space-y-5"
      noValidate
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--ink-primary)]">
            {mode === 'edit' ? 'Editar TCC' : 'Cadastrar TCC'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[var(--ink-secondary)]">
            {mode === 'edit'
              ? 'Atualize os metadados, a banca examinadora ou substitua o documento anexado.'
              : 'O cadastro é dividido em três etapas. Você pode voltar e revisar antes de salvar.'}
          </p>
        </div>
      </header>

      <ol className="flex flex-wrap items-center gap-x-6 gap-y-2 border-y border-[var(--rule-hairline)] px-1 py-3">
        {STEPS.map((item, index) => {
          const isDone = index < step
          const isCurrent = index === step
          return (
            <li key={item.title} className="flex items-center gap-2 text-sm">
              <span
                aria-current={isCurrent ? 'step' : undefined}
                className={`inline-flex h-5 w-5 items-center justify-center rounded-full border text-[11px] font-semibold tabular-nums ${
                  isDone
                    ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--ink-on-accent)]'
                    : isCurrent
                      ? 'border-[var(--accent)] text-[var(--accent-ink)]'
                      : 'border-[var(--rule-strong)] text-[var(--ink-muted)]'
                }`}
              >
                {isDone ? <Check size={12} weight="bold" /> : index + 1}
              </span>
              <span
                className={
                  isCurrent
                    ? 'font-medium text-[var(--ink-primary)]'
                    : 'text-[var(--ink-secondary)]'
                }
              >
                {item.title}
              </span>
            </li>
          )
        })}
      </ol>

      <section className="rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-5">
        <div className="border-b border-[var(--rule-hairline)] pb-3">
          <h2 className="text-base font-semibold text-[var(--ink-primary)]">
            {STEPS[step].title}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--ink-secondary)]">
            {STEPS[step].description}
          </p>
        </div>

        {submitError ? (
          <div
            role="alert"
            className="mt-4 rounded-[var(--radius-sm)] border border-[var(--danger)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger)]"
          >
            {submitError}
          </div>
        ) : null}

        <div className="mt-4 space-y-4">
          {step === 0 ? (
            <>
              <Field
                id="tcc-titulo"
                label="Título"
                required
                error={errors.titulo?.message}
              >
                <Input
                  id="tcc-titulo"
                  {...register('titulo')}
                  invalid={Boolean(errors.titulo)}
                  aria-describedby={fieldDescribedBy('tcc-titulo', undefined, errors.titulo?.message)}
                  placeholder="Título completo do trabalho"
                />
              </Field>

              <Field
                id="tcc-resumo"
                label="Resumo"
                required
                hint="Síntese do problema, método e resultados do trabalho."
                error={errors.resumo?.message}
              >
                <Textarea
                  id="tcc-resumo"
                  rows={6}
                  {...register('resumo')}
                  invalid={Boolean(errors.resumo)}
                  aria-describedby={fieldDescribedBy(
                    'tcc-resumo',
                    'Síntese do problema, método e resultados do trabalho.',
                    errors.resumo?.message,
                  )}
                />
              </Field>

              <Field
                id="tcc-palavras"
                label="Palavras-chave"
                required
                hint="Pressione Enter ou vírgula para adicionar cada termo."
                error={errors.palavras_chave?.message}
              >
                <Controller
                  control={control}
                  name="palavras_chave"
                  render={({ field }) => (
                    <TagInput
                      id="tcc-palavras"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      invalid={Boolean(errors.palavras_chave)}
                      describedBy={fieldDescribedBy(
                        'tcc-palavras',
                        'Pressione Enter ou vírgula para adicionar cada termo.',
                        errors.palavras_chave?.message,
                      )}
                    />
                  )}
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field id="tcc-tipo" label="Tipo de trabalho" required error={errors.tipo?.message}>
                  <select
                    id="tcc-tipo"
                    {...register('tipo')}
                    aria-invalid={Boolean(errors.tipo) || undefined}
                    aria-describedby={fieldDescribedBy('tcc-tipo', undefined, errors.tipo?.message)}
                    className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink-primary)]"
                  >
                    {TCC_TIPO_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field id="tcc-idioma" label="Idioma" required error={errors.idioma?.message}>
                  <select
                    id="tcc-idioma"
                    {...register('idioma')}
                    aria-invalid={Boolean(errors.idioma) || undefined}
                    aria-describedby={fieldDescribedBy(
                      'tcc-idioma',
                      undefined,
                      errors.idioma?.message,
                    )}
                    className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink-primary)]"
                  >
                    {TCC_IDIOMA_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field id="tcc-aluno" label="Aluno" required error={errors.aluno?.message}>
                  <Controller
                    control={control}
                    name="aluno"
                    render={({ field }) => (
                      <SearchCombobox
                        id="tcc-aluno"
                        value={field.value > 0 ? field.value : null}
                        onChange={(value) => field.onChange(value ?? 0)}
                        options={alunoOptions}
                        placeholder="Buscar por nome ou matrícula"
                        searchPlaceholder="Buscar aluno"
                        emptyMessage="Nenhum aluno encontrado."
                        invalid={Boolean(errors.aluno)}
                        describedBy={fieldDescribedBy(
                          'tcc-aluno',
                          undefined,
                          errors.aluno?.message,
                        )}
                      />
                    )}
                  />
                </Field>

                <Field
                  id="tcc-orientador"
                  label="Orientador"
                  required
                  error={errors.orientador?.message}
                >
                  <Controller
                    control={control}
                    name="orientador"
                    render={({ field }) => (
                      <SearchCombobox
                        id="tcc-orientador"
                        value={field.value > 0 ? field.value : null}
                        onChange={(value) => {
                          field.onChange(value ?? 0)
                          if (value && !getValues('presidente')) {
                            setValue('presidente', value, { shouldValidate: true })
                          }
                        }}
                        options={professorOptions}
                        placeholder="Buscar docente"
                        searchPlaceholder="Buscar orientador"
                        emptyMessage="Nenhum professor encontrado."
                        invalid={Boolean(errors.orientador)}
                        describedBy={fieldDescribedBy(
                          'tcc-orientador',
                          undefined,
                          errors.orientador?.message,
                        )}
                      />
                    )}
                  />
                </Field>

                <Field
                  id="tcc-coorientador"
                  label="Coorientador"
                  error={errors.coorientador?.message}
                  hint="Opcional."
                >
                  <Controller
                    control={control}
                    name="coorientador"
                    render={({ field }) => (
                      <SearchCombobox
                        id="tcc-coorientador"
                        value={field.value > 0 ? field.value : null}
                        onChange={(value) => field.onChange(value ?? 0)}
                        options={professorOptions}
                        placeholder="Sem coorientador"
                        searchPlaceholder="Buscar coorientador"
                        emptyMessage="Nenhum professor encontrado."
                        allowClear
                        invalid={Boolean(errors.coorientador)}
                        describedBy={fieldDescribedBy(
                          'tcc-coorientador',
                          'Opcional.',
                          errors.coorientador?.message,
                        )}
                      />
                    )}
                  />
                </Field>

                <Field
                  id="tcc-presidente"
                  label="Presidente da banca"
                  required
                  error={errors.presidente?.message}
                  hint="Sugerido a partir do orientador."
                >
                  <Controller
                    control={control}
                    name="presidente"
                    render={({ field }) => (
                      <SearchCombobox
                        id="tcc-presidente"
                        value={field.value > 0 ? field.value : null}
                        onChange={(value) => field.onChange(value ?? 0)}
                        options={professorOptions}
                        placeholder="Buscar docente"
                        searchPlaceholder="Buscar presidente"
                        emptyMessage="Nenhum professor encontrado."
                        invalid={Boolean(errors.presidente)}
                        describedBy={fieldDescribedBy(
                          'tcc-presidente',
                          'Sugerido a partir do orientador.',
                          errors.presidente?.message,
                        )}
                      />
                    )}
                  />
                </Field>

                <Field
                  id="tcc-primeiro-membro"
                  label="1º membro"
                  required
                  error={errors.primeiro_membro?.message}
                >
                  <Controller
                    control={control}
                    name="primeiro_membro"
                    render={({ field }) => (
                      <SearchCombobox
                        id="tcc-primeiro-membro"
                        value={field.value > 0 ? field.value : null}
                        onChange={(value) => field.onChange(value ?? 0)}
                        options={professorOptions}
                        placeholder="Buscar docente"
                        searchPlaceholder="Buscar 1º membro"
                        emptyMessage="Nenhum professor encontrado."
                        invalid={Boolean(errors.primeiro_membro)}
                        describedBy={fieldDescribedBy(
                          'tcc-primeiro-membro',
                          undefined,
                          errors.primeiro_membro?.message,
                        )}
                      />
                    )}
                  />
                </Field>

                <Field
                  id="tcc-segundo-membro"
                  label="2º membro"
                  required
                  error={errors.segundo_membro?.message}
                >
                  <Controller
                    control={control}
                    name="segundo_membro"
                    render={({ field }) => (
                      <SearchCombobox
                        id="tcc-segundo-membro"
                        value={field.value > 0 ? field.value : null}
                        onChange={(value) => field.onChange(value ?? 0)}
                        options={professorOptions}
                        placeholder="Buscar docente"
                        searchPlaceholder="Buscar 2º membro"
                        emptyMessage="Nenhum professor encontrado."
                        invalid={Boolean(errors.segundo_membro)}
                        describedBy={fieldDescribedBy(
                          'tcc-segundo-membro',
                          undefined,
                          errors.segundo_membro?.message,
                        )}
                      />
                    )}
                  />
                </Field>
              </div>

              <p className="text-xs text-[var(--ink-muted)]">
                {professores.length} docentes disponíveis. Use a busca para localizar pelo nome ou
                pela sigla do departamento.
              </p>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field
                  id="tcc-semestre"
                  label="Semestre de defesa"
                  hint="Deixe em branco se a defesa ainda não estiver agendada."
                  error={errors.semestre_letivo_defesa?.message}
                >
                  <select
                    id="tcc-semestre"
                    {...register('semestre_letivo_defesa')}
                    aria-describedby={fieldDescribedBy(
                      'tcc-semestre',
                      'Deixe em branco se a defesa ainda não estiver agendada.',
                      errors.semestre_letivo_defesa?.message,
                    )}
                    className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 font-mono-code text-sm text-[var(--ink-primary)]"
                  >
                    <option value="">Não informado</option>
                    {TCC_SEMESTRES.map((semestre) => (
                      <option key={semestre} value={semestre}>
                        {semestre}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  id="tcc-status"
                  label="Status inicial"
                  required
                  error={errors.status?.message}
                >
                  <select
                    id="tcc-status"
                    {...register('status')}
                    aria-describedby={fieldDescribedBy('tcc-status', undefined, errors.status?.message)}
                    className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-3 text-sm text-[var(--ink-primary)]"
                  >
                    {TCC_STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field
                id="tcc-arquivo"
                label="Documento em PDF"
                hint={
                  mode === 'edit'
                    ? 'Envie um novo arquivo apenas se quiser substituir o documento atual.'
                    : 'O envio do PDF é opcional neste momento e pode ser feito depois.'
                }
              >
                <FileDropzone
                  id="tcc-arquivo"
                  file={pdfFile}
                  onChange={setPdfFile}
                  currentFileName={mode === 'edit' ? currentFileName : null}
                  progress={uploadProgress}
                  describedBy="tcc-arquivo-hint"
                />
              </Field>
            </>
          ) : null}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="secondary"
          onClick={() => (step === 0 ? void navigate('/tccs') : setStep((current) => current - 1))}
          disabled={isSubmitting}
        >
          <ArrowLeft size={15} />
          {step === 0 ? 'Cancelar' : 'Voltar'}
        </Button>

        {step < STEPS.length - 1 ? (
          <Button
            key="advance"
            onClick={(event) => {
              event.preventDefault()
              void goNext()
            }}
          >
            Avançar
            <ArrowRight size={15} />
          </Button>
        ) : (
          <Button key="submit" type="submit" loading={isSubmitting}>
            {mode === 'edit' ? 'Salvar alterações' : 'Cadastrar TCC'}
          </Button>
        )}
      </div>
    </form>
  )
}
