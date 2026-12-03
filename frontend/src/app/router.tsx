import { createBrowserRouter } from 'react-router-dom'
import { AlunosPage } from '@/features/alunos/pages/AlunosPage'
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage'
import { EstruturaPage } from '@/features/estrutura/pages/EstruturaPage'
import { ProfessoresPage } from '@/features/professores/pages/ProfessoresPage'
import { TccCreatePage } from '@/features/tccs/pages/TccCreatePage'
import { TccEditPage } from '@/features/tccs/pages/TccEditPage'
import { TccsPage } from '@/features/tccs/pages/TccsPage'
import { AppShell } from './AppShell'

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
        element: <TccsPage />,
      },
      {
        path: 'tccs/novo',
        element: <TccCreatePage />,
      },
      {
        path: 'tccs/:id/editar',
        element: <TccEditPage />,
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
        element: <EstruturaPage />,
      },
    ],
  },
])
