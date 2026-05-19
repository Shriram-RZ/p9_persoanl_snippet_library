from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.repositories.folder_repository import FolderRepository
from app.schemas.folder import FolderCreate, FolderUpdate, FolderResponse

router = APIRouter(prefix="/folders", tags=["folders"])


@router.get("", response_model=list[FolderResponse])
def list_folders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = FolderRepository(db)
    folders = repo.get_all(current_user.id)
    result = []
    for f in folders:
        response = FolderResponse.model_validate(f)
        response.snippet_count = repo.get_snippet_count(f.id)
        result.append(response)
    return result


@router.post("", response_model=FolderResponse, status_code=201)
def create_folder(
    data: FolderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = FolderRepository(db)
    return repo.create(current_user.id, data)


@router.get("/{folder_id}", response_model=FolderResponse)
def get_folder(
    folder_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = FolderRepository(db)
    folder = repo.get_by_id(folder_id, current_user.id)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    response = FolderResponse.model_validate(folder)
    response.snippet_count = repo.get_snippet_count(folder_id)
    return response


@router.patch("/{folder_id}", response_model=FolderResponse)
def update_folder(
    folder_id: UUID,
    data: FolderUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = FolderRepository(db)
    folder = repo.get_by_id(folder_id, current_user.id)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    return repo.update(folder, data)


@router.delete("/{folder_id}", status_code=204)
def delete_folder(
    folder_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    repo = FolderRepository(db)
    folder = repo.get_by_id(folder_id, current_user.id)
    if not folder:
        raise HTTPException(status_code=404, detail="Folder not found")
    repo.delete(folder)
