from sqlalchemy.orm import Session
from sqlalchemy import func
from uuid import UUID
from app.models.folder import Folder
from app.models.snippet import Snippet
from app.schemas.folder import FolderCreate, FolderUpdate


class FolderRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, owner_id: UUID) -> list[Folder]:
        return self.db.query(Folder).filter(Folder.owner_id == owner_id).order_by(
            Folder.is_pinned.desc(), Folder.name
        ).all()

    def get_by_id(self, folder_id: UUID, owner_id: UUID) -> Folder | None:
        return self.db.query(Folder).filter(
            Folder.id == folder_id,
            Folder.owner_id == owner_id,
        ).first()

    def create(self, owner_id: UUID, data: FolderCreate) -> Folder:
        folder = Folder(owner_id=owner_id, **data.model_dump())
        self.db.add(folder)
        self.db.commit()
        self.db.refresh(folder)
        return folder

    def update(self, folder: Folder, data: FolderUpdate) -> Folder:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(folder, field, value)
        self.db.commit()
        self.db.refresh(folder)
        return folder

    def delete(self, folder: Folder) -> None:
        self.db.delete(folder)
        self.db.commit()

    def get_snippet_count(self, folder_id: UUID) -> int:
        return self.db.query(func.count(Snippet.id)).filter(
            Snippet.folder_id == folder_id
        ).scalar() or 0
