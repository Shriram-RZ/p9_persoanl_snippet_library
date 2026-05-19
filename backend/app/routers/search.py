from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.repositories.snippet_repository import SnippetRepository
from app.schemas.snippet import SnippetListResponse

router = APIRouter(prefix="/search", tags=["search"])


@router.get("", response_model=SnippetListResponse)
def search_snippets(
    q: str = Query(..., min_length=1),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = SnippetRepository(db)
    skip = (page - 1) * page_size
    snippets, total = repo.search(current_user.id, q, skip=skip, limit=page_size)
    return SnippetListResponse(
        snippets=snippets,
        total=total,
        page=page,
        page_size=page_size,
        has_more=(skip + page_size) < total,
    )
