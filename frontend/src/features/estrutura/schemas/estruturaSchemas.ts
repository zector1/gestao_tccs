import { z } from 'zod'

const siglaSchema = z
  .string()
  .trim()
  .min(2, 'A sigla precisa de pelo menos 2 caracteres.')
  .max(10, 'A sigla deve ter no máximo 10 caracteres.')

const nomeSchema = z
  .string()
  .trim()
  .min(3, 'Informe um nome com pelo menos 3 caracteres.')
  .max(255, 'O nome deve ter no máximo 255 caracteres.')

export const unidadeSchema = z.object({
  nome: nomeSchema,
  sigla: siglaSchema,
})

export type UnidadeFormValues = z.infer<typeof unidadeSchema>

export const departamentoSchema = z.object({
  nome: nomeSchema,
  sigla: siglaSchema,
  unidade_academica: z.number().int().min(1, 'Selecione a unidade acadêmica.'),
})

export type DepartamentoFormValues = z.infer<typeof departamentoSchema>

export const cursoSchema = z.object({
  nome: nomeSchema,
  sigla: siglaSchema,
  codigo: z
    .string()
    .trim()
    .min(2, 'Informe o código do curso.')
    .max(50, 'O código deve ter no máximo 50 caracteres.'),
})

export type CursoFormValues = z.infer<typeof cursoSchema>
