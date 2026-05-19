from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.models.snippet import Snippet
from app.models.activity import RecentActivity
from app.repositories.snippet_repository import SnippetRepository
from app.schemas.snippet import SnippetResponse
from pydantic import BaseModel

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


class DashboardStats(BaseModel):
    total_snippets: int
    total_favorites: int
    total_folders: int
    total_tags: int
    languages: list[dict]


class DashboardResponse(BaseModel):
    stats: DashboardStats
    recent_snippets: list[SnippetResponse]
    pinned_snippets: list[SnippetResponse]
    favorite_snippets: list[SnippetResponse]


@router.get("", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.models.folder import Folder
    from app.models.tag import Tag

    repo = SnippetRepository(db)

    total_snippets = db.query(func.count(Snippet.id)).filter(
        Snippet.owner_id == current_user.id,
        Snippet.is_archived == False
    ).scalar() or 0

    total_favorites = db.query(func.count(Snippet.id)).filter(
        Snippet.owner_id == current_user.id,
        Snippet.is_favorite == True,
        Snippet.is_archived == False
    ).scalar() or 0

    total_folders = db.query(func.count(Folder.id)).filter(
        Folder.owner_id == current_user.id
    ).scalar() or 0

    total_tags = db.query(func.count(Tag.id)).filter(
        Tag.owner_id == current_user.id
    ).scalar() or 0

    languages = repo.get_language_stats(current_user.id)

    recent_snippets = (
        db.query(Snippet)
        .filter(Snippet.owner_id == current_user.id, Snippet.is_archived == False)
        .order_by(Snippet.updated_at.desc())
        .limit(6)
        .all()
    )

    pinned_snippets = (
        db.query(Snippet)
        .filter(
            Snippet.owner_id == current_user.id,
            Snippet.is_pinned == True,
            Snippet.is_archived == False
        )
        .limit(6)
        .all()
    )

    favorite_snippets = (
        db.query(Snippet)
        .filter(
            Snippet.owner_id == current_user.id,
            Snippet.is_favorite == True,
            Snippet.is_archived == False
        )
        .order_by(Snippet.updated_at.desc())
        .limit(6)
        .all()
    )

    return DashboardResponse(
        stats=DashboardStats(
            total_snippets=total_snippets,
            total_favorites=total_favorites,
            total_folders=total_folders,
            total_tags=total_tags,
            languages=languages,
        ),
        recent_snippets=recent_snippets,
        pinned_snippets=pinned_snippets,
        favorite_snippets=favorite_snippets,
    )
