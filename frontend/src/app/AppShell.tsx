import {
  Books,
  Buildings,
  ChalkboardTeacher,
  ChartBar,
  List,
  MagnifyingGlass,
  Plus,
  Student,
  X,
} from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import {
  useAlunosQuery,
  useCursosQuery,
  useDepartamentosQuery,
  useProfessoresQuery,
  useTccsQuery,
  useUnidadesQuery,
} from '@/shared/hooks/queries'

interface NavItem {
  to: string
  label: string
  icon: typeof ChartBar
  end?: boolean
  count?: number
}

export function AppShell() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  const { data: tccs } = useTccsQuery()
  const { data: alunos } = useAlunosQuery()
  const { data: professores } = useProfessoresQuery()
  const { data: cursos } = useCursosQuery()
  const { data: departamentos } = useDepartamentosQuery()
  const { data: unidades } = useUnidadesQuery()

  const estruturaCount =
    unidades && departamentos && cursos
      ? unidades.length + departamentos.length + cursos.length
      : undefined

  const navItems: NavItem[] = [
    { to: '/', label: 'Dashboard', icon: ChartBar, end: true },
    { to: '/tccs', label: 'TCCs', icon: Books, count: tccs?.length },
    { to: '/alunos', label: 'Alunos', icon: Student, count: alunos?.length },
    { to: '/professores', label: 'Professores', icon: ChalkboardTeacher, count: professores?.length },
    { to: '/estrutura', label: 'Estrutura', icon: Buildings, count: estruturaCount },
  ]

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen((prev) => !prev)
      }
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setMobileMenuOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)] lg:flex">
      {/* Barra lateral fixa em desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-[var(--rule-hairline)] bg-[var(--surface-raised)] transition-transform lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-[var(--rule-hairline)] px-4">
          <Link to="/" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--ink-primary)] font-mono-code text-xs text-[var(--ink-on-accent)]">
              T
            </span>
            <span>Acervo TCC</span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Fechar menu"
            className="rounded-[var(--radius-sm)] p-1 text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav aria-label="Navegação principal" className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent-ink)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink-primary)]'
                  }`
                }
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={18} weight="regular" />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' ? (
                  <span className="font-mono-code tabular-nums text-xs text-[var(--ink-muted)]">
                    {item.count}
                  </span>
                ) : null}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-[var(--rule-hairline)] px-4 py-3 text-xs text-[var(--ink-muted)]">
          <p className="font-medium text-[var(--ink-secondary)]">GAC116 — Programação Web</p>
          <p className="mt-0.5 font-mono-code">DRF + React TS</p>
        </div>
      </aside>

      {/* Backdrop mobile */}
      {mobileMenuOpen ? (
        <button
          type="button"
          aria-label="Fechar navegação"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/30 lg:hidden"
        />
      ) : null}

      {/* Área principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] p-1.5 text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] lg:hidden"
            >
              <List size={18} />
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-56 items-center justify-between rounded-[var(--radius-sm)] border border-[var(--rule-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--ink-muted)] transition-colors hover:border-[var(--rule-strong)] hover:text-[var(--ink-secondary)] sm:w-72"
            >
              <span className="flex items-center gap-2">
                <MagnifyingGlass size={15} />
                <span>Buscar no acervo...</span>
              </span>
              <kbd className="rounded border border-[var(--rule-hairline)] bg-[var(--surface-raised)] px-1.5 py-0.5 font-mono-code text-[11px] text-[var(--ink-muted)]">
                Ctrl+K
              </kbd>
            </button>
          </div>

          <Link
            to="/tccs/novo"
            className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--accent)] px-3.5 text-sm font-medium text-[var(--ink-on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            <Plus size={16} weight="bold" />
            <span>Cadastrar TCC</span>
          </Link>
        </header>

        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>

      {/* Ponto de encaixe da Busca Global (Commit 11 — Daniel) */}
      {searchOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Busca global"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/35 px-4 pt-20"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-[var(--radius-md)] border border-[var(--rule-hairline)] bg-[var(--surface-raised)] p-5 shadow-[var(--shadow-overlay)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--rule-hairline)] pb-3">
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">Busca Global</h2>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Fechar busca"
                className="rounded-[var(--radius-sm)] p-1 text-[var(--ink-muted)] hover:bg-[var(--surface-hover)]"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-3 text-sm text-[var(--ink-secondary)]">
              O modal unificado para TCCs, Alunos, Professores, Cursos, Departamentos e Unidades será conectado aqui no Commit 11.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  )
}
