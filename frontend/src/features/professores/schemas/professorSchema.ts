import { z } from 'zod'

export const professorSchema = z.object({
  nome: z.string().trim().min(3, 'Informe o nome completo (mínimo 3 caracteres).').max(255),
  departamento: z
    .number({ message: 'Selecione um departamento.' })
    .int()
    .positive('Selecione um departamento.'),
})

export type ProfessorFormValues = z.infer<typeof professorSchema>
