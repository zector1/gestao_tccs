import { z } from 'zod'
import { TCC_SEMESTRES, type TccPayload } from '@/shared/api/types'

const TCC_TIPO_VALUES = ['MONOGRAFIA', 'RELATORIO_ESTAGIO', 'RELATORIO_TECNICO', 'ARTIGO'] as const
const TCC_IDIOMA_VALUES = ['PT', 'EN'] as const
const TCC_STATUS_VALUES = ['0', '1', '2', '3'] as const

export const tccFormSchema = z
  .object({
    titulo: z
      .string()
      .trim()
      .min(5, 'Informe um título com pelo menos 5 caracteres.')
      .max(255, 'O título deve ter no máximo 255 caracteres.'),
    resumo: z
      .string()
      .trim()
      .min(30, 'O resumo precisa de pelo menos 30 caracteres.')
      .max(8000, 'O resumo deve ter no máximo 8000 caracteres.'),
    palavras_chave: z
      .string()
      .trim()
      .min(3, 'Informe ao menos uma palavra-chave.')
      .max(255, 'As palavras-chave devem somar no máximo 255 caracteres.'),
    tipo: z.enum(TCC_TIPO_VALUES, { message: 'Selecione o tipo de trabalho.' }),
    idioma: z.enum(TCC_IDIOMA_VALUES, { message: 'Selecione o idioma.' }),
    aluno: z.number().int().min(1, 'Selecione o aluno responsável.'),
    orientador: z.number().int().min(1, 'Selecione o orientador.'),
    coorientador: z.number().int().min(0),
    presidente: z.number().int().min(1, 'Selecione o presidente da banca.'),
    primeiro_membro: z.number().int().min(1, 'Selecione o primeiro membro.'),
    segundo_membro: z.number().int().min(1, 'Selecione o segundo membro.'),
    semestre_letivo_defesa: z
      .string()
      .refine(
        (value) => value === '' || (TCC_SEMESTRES as readonly string[]).includes(value),
        'Selecione um semestre válido.',
      ),
    status: z.enum(TCC_STATUS_VALUES, { message: 'Selecione o status inicial.' }),
  })
  .superRefine((values, ctx) => {
    if (values.coorientador > 0 && values.coorientador === values.orientador) {
      ctx.addIssue({
        code: 'custom',
        path: ['coorientador'],
        message: 'O coorientador deve ser diferente do orientador.',
      })
    }

    const banca = [
      { field: 'primeiro_membro' as const, value: values.primeiro_membro, label: '1º membro' },
      { field: 'segundo_membro' as const, value: values.segundo_membro, label: '2º membro' },
      { field: 'presidente' as const, value: values.presidente, label: 'presidente' },
    ]

    const seen = new Map<number, string>()
    for (const member of banca) {
      const previous = seen.get(member.value)
      if (previous) {
        ctx.addIssue({
          code: 'custom',
          path: [member.field],
          message: `O ${member.label} não pode ser o mesmo docente do ${previous}.`,
        })
      } else {
        seen.set(member.value, member.label)
      }
    }
  })

export type TccFormValues = z.infer<typeof tccFormSchema>

export const TCC_STEP_FIELDS = {
  identificacao: ['titulo', 'resumo', 'palavras_chave', 'tipo', 'idioma'],
  autoria: [
    'aluno',
    'orientador',
    'coorientador',
    'presidente',
    'primeiro_membro',
    'segundo_membro',
  ],
  defesa: ['semestre_letivo_defesa', 'status'],
} as const satisfies Record<string, ReadonlyArray<keyof TccFormValues>>

export function toTccPayload(values: TccFormValues, arquivo?: File | null): TccPayload {
  const payload: TccPayload = {
    titulo: values.titulo.trim(),
    resumo: values.resumo.trim(),
    palavras_chave: values.palavras_chave.trim(),
    tipo: values.tipo,
    idioma: values.idioma,
    aluno: values.aluno,
    orientador: values.orientador,
    coorientador: values.coorientador > 0 ? values.coorientador : null,
    presidente: values.presidente,
    primeiro_membro: values.primeiro_membro,
    segundo_membro: values.segundo_membro,
    semestre_letivo_defesa:
      values.semestre_letivo_defesa === ''
        ? null
        : (values.semestre_letivo_defesa as TccPayload['semestre_letivo_defesa']),
    status: values.status,
  }

  if (arquivo) payload.arquivo = arquivo

  return payload
}
