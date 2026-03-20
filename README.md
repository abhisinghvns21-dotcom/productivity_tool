# FlowTask — Local VS Code Setup

A full-stack productivity task manager with a React frontend and Express backend.

## Prerequisites

- Node.js 18+
- PostgreSQL (local or via Docker)
- npm / pnpm

---

## Quick Start

### 1. Install dependencies

```bash
# Install backend deps
cd backend && npm install

# Install frontend deps  
cd ../frontend && npm install
```

### 2. Set up the database

Start PostgreSQL and create a database:

```bash
psql -U postgres -c "CREATE DATABASE flowtask;"
```

### 3. Configure environment variables

**Backend** — create `backend/.env`:
```
PORT=3001
DATABASE_URL=postgresql://postgres:password@localhost:5432/flowtask
NODE_ENV=development
```

**Frontend** — create `frontend/.env`:
```
VITE_API_URL=http://localhost:3001
```

### 4. Run database migrations

```bash
cd backend
npm run db:push
```

### 5. Start development servers

Open **two terminals**:

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

App runs at: http://localhost:5173  
API runs at: http://localhost:3001

---

## Project Structure

```
flowtask-vscode/
├── backend/          Express + Drizzle ORM API
│   └── src/
│       ├── routes/   API route handlers
│       ├── lib/      Logger, DB client
│       └── index.ts  Entry point
├── frontend/         React + Vite frontend
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── lib/
│       └── pages/
└── shared/           Shared Zod schemas & types
```
