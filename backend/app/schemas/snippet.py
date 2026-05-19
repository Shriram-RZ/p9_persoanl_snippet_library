from pydantic import BaseModel
from datetime import datetime
from uuid import UUID
from app.schemas.tag import TagResponse


class SnippetBase(BaseModel):
    title: str
    description: str | None = None
    content: str = ""
    language: str = "plaintext"
    is_favorite: bool = False
    is_pinned: bool = False
    is_public: bool = False
    folder_id: UUID | None = None


class SnippetCreate(SnippetBase):
    tag_ids: list[UUID] = []


class SnippetUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    content: str | None = None
    language: str | None = None
    is_favorite: bool | None = None
    is_pinned: bool | None = None
    is_archived: bool | None = None
    is_public: bool | None = None
    folder_id: UUID | None = None
    tag_ids: list[UUID] | None = None


class SnippetVersionResponse(BaseModel):
    id: UUID
    snippet_id: UUID
    content: str
    title: str
    description: str | None
    version_number: int
    change_note: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class SnippetResponse(SnippetBase):
    id: UUID
    owner_id: UUID
    is_archived: bool
    view_count: int
    copy_count: int
    tags: list[TagResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class SnippetListResponse(BaseModel):
    snippets: list[SnippetResponse]
    total: int
    page: int
    page_size: int
    has_more: bool


class DuplicateSnippetRequest(BaseModel):
    title: str | None = None
