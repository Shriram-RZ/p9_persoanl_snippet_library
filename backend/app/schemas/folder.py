from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class FolderBase(BaseModel):
    name: str
    description: str | None = None
    icon: str = "folder"
    color: str = "#6366f1"
    is_pinned: bool = False
    parent_id: UUID | None = None


class FolderCreate(FolderBase):
    pass


class FolderUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    icon: str | None = None
    color: str | None = None
    is_pinned: bool | None = None
    parent_id: UUID | None = None


class FolderResponse(FolderBase):
    id: UUID
    owner_id: UUID
    snippet_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True
