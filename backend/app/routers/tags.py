from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.repositories.tag_repository import TagRepository
from app.schemas.tag import TagCreate, TagUpdate, TagResponse

router = APIRouter(prefix="/tags", tags=["tags"])


@router.get("", response_model=list[TagResponse])
def list_tags(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = TagRepository(db)
    tags = repo.get_all(current_user.id)
    result = []
    for t in tags:
        response = TagResponse.model_validate(t)
        response.snippet_count = repo.get_snippet_count(t.id)
        result.append(response)
    return result


@router.post("", response_model=TagResponse, status_code=201)
def create_tag(
    data: TagCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = TagRepository(db)
    existing = repo.get_by_name(data.name, current_user.id)
    if existing:
        raise HTTPException(status_code=400, detail="Tag with this name already exists")
    return repo.create(current_user.id, data)


@router.patch("/{tag_id}", response_model=TagResponse)
def update_tag(
    tag_id: UUID,
    data: TagUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = TagRepository(db)
    tag = repo.get_by_id(tag_id, current_user.id)
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    return repo.update(tag, data)


@router.delete("/{tag_id}", status_code=204)
def delete_tag(
    tag_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = TagRepository(db)
    tag = repo.get_by_id(tag_id, current_user.id)
    if not tag:
        raise HTTPException(status_code=404, detail="Tag not found")
    repo.delete(tag)
