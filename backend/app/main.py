from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Base, engine
import app.models  # noqa: F401 — registers all models

from app.routers import auth, snippets, folders, tags, search, dashboard, export, collections, users

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SnipStack API",
    description="Personal Code Snippet Library — Production API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1")
app.include_router(snippets.router, prefix="/api/v1")
app.include_router(folders.router, prefix="/api/v1")
app.include_router(tags.router, prefix="/api/v1")
app.include_router(search.router, prefix="/api/v1")
app.include_router(dashboard.router, prefix="/api/v1")
app.include_router(export.router, prefix="/api/v1")
app.include_router(collections.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")


@app.get("/health")
def health():
    return {"status": "ok", "service": "SnipStack API"}
