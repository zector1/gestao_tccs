# Sistema de Gestão de TCCs — GAC116

Aplicação web para gerenciar Trabalhos de Conclusão de Curso, alunos, professores e a estrutura acadêmica (unidades, departamentos e cursos). O front-end consome uma API REST em Django REST Framework.

## Funcionalidades

- **Dashboard** com total de trabalhos, taxa de aprovação, distribuição por status, evolução por semestre, recortes por curso/departamento/unidade, ranking de orientadores e coorientadores, tipo e idioma. Os gráficos navegam para a listagem já filtrada.
- **TCCs**: listagem com busca combinada (título, resumo, palavras-chave, aluno, orientador), filtros de status, tipo, idioma, semestre, curso e presença de PDF, ordenação, paginação e exportação CSV. Os filtros ficam na URL.
- **Kanban por status** com arrastar e soltar, contagem por coluna e atualização otimista.
- **Detalhes do TCC** em painel lateral com vínculos acadêmicos, resumo, palavras-chave, banca examinadora e documento.
- **Cadastro e edição em três etapas** com validação Zod, combobox pesquisável para aluno e docentes, entrada de palavras-chave por tags e sugestão do presidente da banca a partir do orientador.
- **PDF**: upload com validação de tipo/tamanho e progresso real, substituição de arquivo, download e pré-visualização em modal.
- **Alunos, professores e estrutura acadêmica** com busca, contagens de vínculo e CRUD completo, incluindo tratamento de siglas e códigos duplicados.
- **Busca global (`Ctrl+K`)** em TCCs, alunos, professores, cursos, departamentos e unidades, com navegação direta ao contexto do resultado.

## Stack

- React 19 + TypeScript (strict) + Vite
- TanStack Query para cache e invalidação
- React Router para rotas e filtros em `searchParams`
- React Hook Form + Zod nos formulários
- Radix UI como base dos primitivos (dialog, drawer, popover, tabs, dropdown menu)
- Tailwind CSS 4 com tokens CSS próprios
- Recharts nos gráficos e `@dnd-kit` no Kanban
- Phosphor Icons

## Estrutura do front-end

```text
frontend/src/
  app/                  shell, rotas e providers
  features/
    tccs/               listagem, filtros, drawer, wizard, status e Kanban
    alunos/
    professores/
    estrutura/          unidades, departamentos e cursos
    dashboard/
    search/             busca global Ctrl+K
  shared/
    api/                tipos do DRF, endpoints e cliente Axios
    components/         DataTable, combobox, tags, upload, PDF e primitivos de UI
    hooks/              consultas, mutações e hidratação relacional
    styles/             tokens e cores dos gráficos
```

## Decisões técnicas

- **Hidratação relacional**: o DRF devolve apenas IDs nas chaves estrangeiras. `useAcademicLookup` monta mapas `id → entidade` memoizados a partir das consultas já carregadas, evitando requisições N+1 e exibindo nomes, siglas e cadeias hierárquicas.
- **Invalidação cruzada**: alterações em TCCs invalidam lista, detalhe e estatísticas; alterações de curso, departamento ou unidade invalidam as entidades dependentes.
- **Status otimista**: a troca de status (tabela, drawer ou Kanban) atualiza o cache antes da resposta, com rollback e notificação em caso de erro.
- **Filtros persistentes**: toda a listagem de TCCs é derivada de `useSearchParams`, então recarregar a página ou compartilhar o link mantém o recorte.
- **Pré-visualização de PDF**: o arquivo é buscado como `Blob` e exibido por `URL.createObjectURL`, o que evita o bloqueio de iframe causado por `X-Frame-Options: DENY` no Django. A URL é revogada ao fechar o modal.
- **CSV**: exportação em UTF-8 com BOM e separador `;`, respeitando os filtros e a ordenação aplicados na tela.
- **Design**: tokens semânticos em `src/styles/tokens.css` concentram superfícies, tinta, divisórias, destaque e cores de status; a tipografia usa Public Sans e IBM Plex Mono com números tabulares.

## Como executar

Requisitos: Python 3.13+, Node.js 20+.

### Backend

```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python load.py
python manage.py runserver
```

`load.py` recria a base SQLite com 9 unidades acadêmicas, 7 departamentos, 4 cursos, 20 professores, 100 alunos e 100 TCCs de exemplo.

A API fica em `http://127.0.0.1:8000/api/` e os arquivos enviados em `http://127.0.0.1:8000/media/`.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

A interface fica em `http://localhost:5173`. Para apontar para outra API, ajuste `VITE_API_BASE_URL` no `.env`.

### Verificações

```bash
cd frontend
npm run build
npm run lint
```

## Endpoints consumidos

| Recurso | Rota |
| --- | --- |
| Unidades acadêmicas | `/api/unidades-academicas/` |
| Departamentos | `/api/departamentos/` |
| Cursos | `/api/cursos/` |
| Alunos | `/api/alunos/` |
| Professores | `/api/professores/` |
| TCCs | `/api/tccs/` |
| Estatísticas | `/api/tccs/estatisticas/` |
