# Sistema de Gestão de TCCs — GAC116

Aplicação web para gerenciamento de Trabalhos de Conclusão de Curso (TCCs), alunos, professores e estrutura acadêmica, integrada a uma API REST em Django REST Framework.

## Estrutura do Repositório

- `backend/` — API REST em Django + Django REST Framework.
- `frontend/` — Aplicação React + TypeScript + Vite.
- `.agents/` — Diretrizes e skills do projeto (Anti-AI UI Guide).

## Como Executar Localmente

### 1. Backend (Django REST Framework)

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py makemigrations core
python manage.py migrate
python load.py
python manage.py runserver
```

A API ficará disponível em `http://127.0.0.1:8000/api/`.

### 2. Frontend (React + TypeScript)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

A interface ficará disponível em `http://localhost:5173`.
