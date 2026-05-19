from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from uuid import UUID
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.models.activity import RecentActivity
from app.repositories.snippet_repository import SnippetRepository
from app.schemas.snippet import (
    SnippetCreate, SnippetUpdate, SnippetResponse,
    SnippetListResponse, SnippetVersionResponse, DuplicateSnippetRequest
)

router = APIRouter(prefix="/snippets", tags=["snippets"])


@router.get("", response_model=SnippetListResponse)
def list_snippets(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    language: str | None = None,
    folder_id: UUID | None = None,
    tag_id: UUID | None = None,
    is_favorite: bool | None = None,
    is_archived: bool | None = None,
    is_pinned: bool | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    skip = (page - 1) * page_size
    snippets, total = repo.get_all(
        owner_id=current_user.id,
        skip=skip,
        limit=page_size,
        language=language,
        folder_id=folder_id,
        tag_id=tag_id,
        is_favorite=is_favorite,
        is_archived=is_archived,
        is_pinned=is_pinned,
    )
    return SnippetListResponse(
        snippets=snippets,
        total=total,
        page=page,
        page_size=page_size,
        has_more=(skip + page_size) < total,
    )


@router.post("", response_model=SnippetResponse, status_code=201)
def create_snippet(
    data: SnippetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    snippet = repo.create(current_user.id, data)
    db.add(RecentActivity(user_id=current_user.id, snippet_id=snippet.id, action="created"))
    db.commit()
    return snippet


@router.get("/{snippet_id}", response_model=SnippetResponse)
def get_snippet(
    snippet_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    snippet = repo.get_by_id(snippet_id, current_user.id)
    if not snippet:
        raise HTTPException(status_code=404, detail="Snippet not found")
    repo.increment_view(snippet)
    db.add(RecentActivity(user_id=current_user.id, snippet_id=snippet.id, action="viewed"))
    db.commit()
    return snippet


@router.patch("/{snippet_id}", response_model=SnippetResponse)
def update_snippet(
    snippet_id: UUID,
    data: SnippetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    snippet = repo.get_by_id(snippet_id, current_user.id)
    if not snippet:
        raise HTTPException(status_code=404, detail="Snippet not found")
    snippet = repo.update(snippet, data)
    db.add(RecentActivity(user_id=current_user.id, snippet_id=snippet.id, action="edited"))
    db.commit()
    return snippet


@router.delete("/{snippet_id}", status_code=204)
def delete_snippet(
    snippet_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    snippet = repo.get_by_id(snippet_id, current_user.id)
    if not snippet:
        raise HTTPException(status_code=404, detail="Snippet not found")
    repo.delete(snippet)


@router.post("/{snippet_id}/duplicate", response_model=SnippetResponse, status_code=201)
def duplicate_snippet(
    snippet_id: UUID,
    data: DuplicateSnippetRequest = DuplicateSnippetRequest(),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    snippet = repo.get_by_id(snippet_id, current_user.id)
    if not snippet:
        raise HTTPException(status_code=404, detail="Snippet not found")
    return repo.duplicate(snippet, data.title)


@router.post("/{snippet_id}/copy", response_model=SnippetResponse)
def record_copy(
    snippet_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    snippet = repo.get_by_id(snippet_id, current_user.id)
    if not snippet:
        raise HTTPException(status_code=404, detail="Snippet not found")
    repo.increment_copy(snippet)
    db.add(RecentActivity(user_id=current_user.id, snippet_id=snippet.id, action="copied"))
    db.commit()
    return snippet


@router.get("/{snippet_id}/versions", response_model=list[SnippetVersionResponse])
def get_versions(
    snippet_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    snippet = repo.get_by_id(snippet_id, current_user.id)
    if not snippet:
        raise HTTPException(status_code=404, detail="Snippet not found")
    return repo.get_versions(snippet_id)
