from sqlalchemy.orm import Session
from sqlalchemy import or_, func, text
from uuid import UUID
from app.models.snippet import Snippet, SnippetVersion
from app.models.tag import Tag
from app.schemas.snippet import SnippetCreate, SnippetUpdate


class SnippetRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(
        self,
        owner_id: UUID,
        skip: int = 0,
        limit: int = 20,
        language: str | None = None,
        folder_id: UUID | None = None,
        tag_id: UUID | None = None,
        is_favorite: bool | None = None,
        is_archived: bool | None = None,
        is_pinned: bool | None = None,
    ) -> tuple[list[Snippet], int]:
        query = self.db.query(Snippet).filter(
            Snippet.owner_id == owner_id,
            Snippet.is_archived == (is_archived or False),
        )
        if language:
            query = query.filter(Snippet.language == language)
        if folder_id:
            query = query.filter(Snippet.folder_id == folder_id)
        if is_favorite is not None:
            query = query.filter(Snippet.is_favorite == is_favorite)
        if is_pinned is not None:
            query = query.filter(Snippet.is_pinned == is_pinned)
        if tag_id:
            query = query.filter(Snippet.tags.any(Tag.id == tag_id))

        total = query.count()
        snippets = query.order_by(Snippet.updated_at.desc()).offset(skip).limit(limit).all()
        return snippets, total

    def get_by_id(self, snippet_id: UUID, owner_id: UUID) -> Snippet | None:
        return self.db.query(Snippet).filter(
            Snippet.id == snippet_id,
            Snippet.owner_id == owner_id,
        ).first()

    def search(self, owner_id: UUID, query: str, skip: int = 0, limit: int = 20) -> tuple[list[Snippet], int]:
        search_filter = or_(
            Snippet.title.ilike(f"%{query}%"),
            Snippet.description.ilike(f"%{query}%"),
            Snippet.content.ilike(f"%{query}%"),
        )
        base_query = self.db.query(Snippet).filter(
            Snippet.owner_id == owner_id,
            Snippet.is_archived == False,
            search_filter,
        )
        total = base_query.count()
        snippets = base_query.order_by(Snippet.updated_at.desc()).offset(skip).limit(limit).all()
        return snippets, total

    def create(self, owner_id: UUID, data: SnippetCreate) -> Snippet:
        snippet = Snippet(
            title=data.title,
            description=data.description,
            content=data.content,
            language=data.language,
            is_favorite=data.is_favorite,
            is_pinned=data.is_pinned,
            is_public=data.is_public,
            folder_id=data.folder_id,
            owner_id=owner_id,
        )
        if data.tag_ids:
            tags = self.db.query(Tag).filter(
                Tag.id.in_(data.tag_ids),
                Tag.owner_id == owner_id,
            ).all()
            snippet.tags = tags

        self.db.add(snippet)
        self.db.flush()
        self._save_version(snippet, "Initial version")
        self.db.commit()
        self.db.refresh(snippet)
        return snippet

    def update(self, snippet: Snippet, data: SnippetUpdate) -> Snippet:
        content_changed = data.content is not None and data.content != snippet.content
        for field, value in data.model_dump(exclude_unset=True, exclude={"tag_ids"}).items():
            setattr(snippet, field, value)

        if data.tag_ids is not None:
            tags = self.db.query(Tag).filter(
                Tag.id.in_(data.tag_ids),
                Tag.owner_id == snippet.owner_id,
            ).all()
            snippet.tags = tags

        if content_changed:
            self._save_version(snippet, "Updated")

        self.db.commit()
        self.db.refresh(snippet)
        return snippet

    def delete(self, snippet: Snippet) -> None:
        self.db.delete(snippet)
        self.db.commit()

    def increment_view(self, snippet: Snippet) -> None:
        snippet.view_count += 1
        self.db.commit()

    def increment_copy(self, snippet: Snippet) -> None:
        snippet.copy_count += 1
        self.db.commit()

    def _save_version(self, snippet: Snippet, note: str) -> None:
        version_count = self.db.query(SnippetVersion).filter(
            SnippetVersion.snippet_id == snippet.id
        ).count()
        version = SnippetVersion(
            snippet_id=snippet.id,
            content=snippet.content,
            title=snippet.title,
            description=snippet.description,
            version_number=version_count + 1,
            change_note=note,
        )
        self.db.add(version)

    def get_versions(self, snippet_id: UUID) -> list[SnippetVersion]:
        return self.db.query(SnippetVersion).filter(
            SnippetVersion.snippet_id == snippet_id
        ).order_by(SnippetVersion.created_at.desc()).all()

    def duplicate(self, snippet: Snippet, new_title: str | None = None) -> Snippet:
        new_snippet = Snippet(
            title=new_title or f"{snippet.title} (copy)",
            description=snippet.description,
            content=snippet.content,
            language=snippet.language,
            folder_id=snippet.folder_id,
            owner_id=snippet.owner_id,
            tags=list(snippet.tags),
        )
        self.db.add(new_snippet)
        self.db.flush()
        self._save_version(new_snippet, "Duplicated from " + snippet.title)
        self.db.commit()
        self.db.refresh(new_snippet)
        return new_snippet

    def get_language_stats(self, owner_id: UUID) -> list[dict]:
        results = (
            self.db.query(Snippet.language, func.count(Snippet.id).label("count"))
            .filter(Snippet.owner_id == owner_id, Snippet.is_archived == False)
            .group_by(Snippet.language)
            .order_by(func.count(Snippet.id).desc())
            .limit(10)
            .all()
        )
        return [{"language": r.language, "count": r.count} for r in results]
