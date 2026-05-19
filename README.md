# SnipStack — Personal Code Snippet Library

> A premium developer productivity platform for saving, organizing, and instantly accessing your code knowledge base.

![SnipStack Banner](https://via.placeholder.com/1200x400/0d1117/6366f1?text=SnipStack+%E2%80%94+Your+Code+Knowledge+Base)

## ✨ Features

- **Monaco Editor** — VS Code-grade code editing with syntax highlighting, auto-indent, and multi-language support
- **Smart Search** — Instant full-text search across all snippets, titles, descriptions, and code
- **Command Palette** — Raycast-inspired Cmd+K interface for lightning-fast navigation
- **Folder System** — Organize snippets into color-coded, pinnable folders
- **Tag System** — Color-coded tags with instant filtering
- **Favorites & Pinning** — Quick access to your most-used snippets
- **Version History** — Automatic versioning on every edit with restore capability
- **Export System** — Export as JSON, Markdown, or ZIP archive
- **Dark/Light Mode** — VS Code-inspired dark mode by default
- **JWT Authentication** — Secure signup/login with bcrypt password hashing
- **Framer Motion Animations** — Smooth, immersive micro-interactions throughout
- **Responsive Design** — Works beautifully on desktop, tablet, and mobile

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| UI Library | ShadCN UI, Radix UI primitives |
| Animations | Framer Motion |
| Code Editor | Monaco Editor (VS Code engine) |
| State | Zustand + React Query |
| Backend | Python FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy 2.0 |
| Auth | JWT + bcrypt |
| Deployment | Docker, Railway/Render |

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Python 3.12+
- PostgreSQL 15+

### 1. Clone & setup

```bash
git clone https://github.com/yourname/snipstack
cd snipstack
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database URL and secret key

# Run
uvicorn app.main:app --reload
```

### 3. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

### 4. Or use Docker Compose

```bash
docker-compose up --build
```

Frontend: http://localhost:5173  
Backend API: http://localhost:8000  
API Docs: http://localhost:8000/docs

## 🗂️ Project Structure

```
snipstack/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI app + CORS + route mounting
│   │   ├── config.py            # Settings via pydantic-settings
│   │   ├── database.py          # SQLAlchemy engine + session
│   │   ├── models/              # SQLAlchemy ORM models
│   │   │   ├── user.py
│   │   │   ├── snippet.py       # Snippet + SnippetVersion + snippet_tags
│   │   │   ├── folder.py
│   │   │   ├── tag.py
│   │   │   ├── collection.py
│   │   │   └── activity.py
│   │   ├── schemas/             # Pydantic request/response models
│   │   ├── routers/             # FastAPI route handlers
│   │   │   ├── auth.py          # Login, register, /me
│   │   │   ├── snippets.py      # Full CRUD + duplicate + versions
│   │   │   ├── folders.py
│   │   │   ├── tags.py
│   │   │   ├── search.py        # Full-text search
│   │   │   ├── dashboard.py     # Aggregated stats + recent
│   │   │   ├── export.py        # JSON / Markdown / ZIP
│   │   │   └── collections.py
│   │   ├── repositories/        # Data access layer
│   │   ├── middleware/          # JWT auth dependency
│   │   └── utils/               # JWT + bcrypt helpers
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.tsx              # Router + providers
│   │   ├── api/                 # Axios API clients
│   │   ├── components/
│   │   │   ├── auth/            # AuthGuard
│   │   │   ├── layout/          # Sidebar + AppLayout
│   │   │   ├── search/          # CommandPalette (Cmd+K)
│   │   │   ├── snippets/        # SnippetCard + SnippetForm
│   │   │   └── ui/              # Button, Input, Dialog, Toast, Select
│   │   ├── pages/               # Dashboard, Snippets, Detail, Folders, Tags...
│   │   ├── store/               # Zustand auth + UI stores
│   │   ├── types/               # TypeScript interfaces
│   │   └── utils/               # cn(), format utilities
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── Dockerfile
├── docker-compose.yml
└── railway.toml
```

## 🔑 Environment Variables

```env
# Backend .env
DATABASE_URL=postgresql://user:pass@host:5432/snipstack
SECRET_KEY=your-secret-key-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=10080
CORS_ORIGINS=http://localhost:5173
```

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Create account |
| POST | `/api/v1/auth/login` | Login → JWT token |
| GET | `/api/v1/auth/me` | Current user |
| GET | `/api/v1/snippets` | List snippets (paginated) |
| POST | `/api/v1/snippets` | Create snippet |
| GET | `/api/v1/snippets/:id` | Get snippet |
| PATCH | `/api/v1/snippets/:id` | Update snippet |
| DELETE | `/api/v1/snippets/:id` | Delete snippet |
| POST | `/api/v1/snippets/:id/duplicate` | Duplicate snippet |
| GET | `/api/v1/snippets/:id/versions` | Version history |
| GET | `/api/v1/search?q=` | Full-text search |
| GET | `/api/v1/dashboard` | Stats + recent + favorites |
| GET | `/api/v1/folders` | List folders |
| POST | `/api/v1/folders` | Create folder |
| GET | `/api/v1/tags` | List tags |
| POST | `/api/v1/tags` | Create tag |
| GET | `/api/v1/export/json` | JSON export |
| GET | `/api/v1/export/markdown` | Markdown export |
| GET | `/api/v1/export/zip` | ZIP export |

Full interactive docs at: `http://localhost:8000/docs`

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd/Ctrl + K` | Open Command Palette |
| `↑↓` | Navigate command palette |
| `Enter` | Execute command / open snippet |
| `Escape` | Close palette / modals |

## 🚢 Deployment

### Railway (Recommended)

1. Fork this repo
2. Connect to Railway
3. Create PostgreSQL service
4. Set environment variables
5. Deploy backend and frontend separately

### Render

1. Create Web Service → Backend (Docker)
2. Create Static Site → Frontend (build: `npm run build`, dir: `dist`)
3. Create PostgreSQL database
4. Set `DATABASE_URL` in backend env

## 🛡️ Security

- Passwords hashed with bcrypt (cost factor 12)
- JWT tokens expire in 7 days
- All routes protected by Bearer token validation
- SQL injection protected via SQLAlchemy ORM
- CORS restricted to configured origins

## 📄 License

MIT — build your developer empire.
