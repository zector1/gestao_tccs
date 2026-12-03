import { createBrowserRouter } from 'react-router-dom'
import { AlunosPage } from '@/features/alunos/pages/AlunosPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { ProfessoresPage } from '@/features/professores/pages/ProfessoresPage'
import { AppShell } from './AppShell'
import { RoutePlaceholder } from './RoutePlaceholder'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: <DashboardPage />,
      },
      {
        path: 'tccs',
        element: (
          <RoutePlaceholder
            title="Trabalhos de Conclusão de Curso"
            description="Listagem filtrável, visualização em tabela/Kanban, detalhes e preview de PDF."
            ownerHint="Módulo atribuído ao Daniel — Fases 4 e 5 (Commits 12–17)"
          />
        ),
      },
      {
        path: 'tccs/novo',
        element: (
          <RoutePlaceholder
            title="Cadastrar TCC"
            description="Fluxo de cadastro em 3 etapas com upload de PDF."
            ownerHint="Módulo atribuído ao Daniel — Fase 4 (Commit 15)"
          />
        ),
      },
      {
        path: 'tccs/:id/editar',
        element: (
          <RoutePlaceholder
            title="Editar TCC"
            description="Edição de metadados, banca examinadora e documento PDF."
            ownerHint="Módulo atribuído ao Daniel — Fase 4 (Commit 15)"
          />
        ),
      },
      {
        path: 'alunos',
        element: <AlunosPage />,
      },
      {
        path: 'professores',
        element: <ProfessoresPage />,
      },
      {
        path: 'estrutura',
        element: (
          <RoutePlaceholder
            title="Estrutura Acadêmica"
            description="Gestão de Unidades Acadêmicas, Departamentos e Cursos."
            ownerHint="Módulo atribuído ao Daniel — Fase 7 (Commit 22)"
          />
        ),
      },
    ],
  },
])
