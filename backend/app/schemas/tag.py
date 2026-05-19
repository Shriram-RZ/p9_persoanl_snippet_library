from pydantic import BaseModel
from datetime import datetime
from uuid import UUID


class TagBase(BaseModel):
    name: str
    color: str = "#6366f1"


class TagCreate(TagBase):
    pass


class TagUpdate(BaseModel):
    name: str | None = None
    color: str | None = None


class TagResponse(TagBase):
    id: UUID
    owner_id: UUID
    created_at: datetime
    snippet_count: int = 0

    class Config:
        from_attributes = True
