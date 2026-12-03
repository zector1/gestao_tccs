import { z } from 'zod'

export const alunoSchema = z.object({
  nome: z.string().trim().min(3, 'Informe o nome completo (mínimo 3 caracteres).').max(255),
  matricula: z.string().trim().min(3, 'Informe a matrícula.').max(50),
  curso: z.number({ message: 'Selecione um curso.' }).int().positive('Selecione um curso.'),
})

export type AlunoFormValues = z.infer<typeof alunoSchema>
