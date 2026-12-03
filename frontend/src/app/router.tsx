import { createBrowserRouter } from 'react-router-dom'
import { AppShell } from './AppShell'
import { RoutePlaceholder } from './RoutePlaceholder'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      {
        index: true,
        element: (
          <RoutePlaceholder
            title="Dashboard"
            description="Painel analítico com indicadores e recortes de TCCs."
            ownerHint="Em construção — Fase 6 (Commits 18 e 19)"
          />
        ),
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
        element: (
          <RoutePlaceholder
            title="Alunos"
            description="Listagem, busca por matrícula/nome, cadastro e histórico de TCCs."
            ownerHint="Em construção — Fase 7 (Commit 20)"
          />
        ),
      },
      {
        path: 'professores',
        element: (
          <RoutePlaceholder
            title="Professores"
            description="Listagem, busca, filtros por departamento e carga de orientações/bancas."
            ownerHint="Em construção — Fase 7 (Commit 21)"
          />
        ),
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
