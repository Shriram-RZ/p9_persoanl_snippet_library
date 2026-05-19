from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class CollectionBase(BaseModel):
    name: str
    description: str | None = None
    icon: str = "collection"
    color: str = "#8b5cf6"
    is_pinned: bool = False


class CollectionCreate(CollectionBase):
    snippet_ids: list[UUID] = []


class CollectionUpdate(BaseModel):
    name: str | None = None
    description: str | None = None
    icon: str | None = None
    color: str | None = None
    is_pinned: bool | None = None


class CollectionResponse(CollectionBase):
    id: UUID
    owner_id: UUID
    snippet_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True
