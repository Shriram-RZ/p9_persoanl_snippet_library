from sqlalchemy.orm import Session
from uuid import UUID
from app.models.tag import Tag
from app.schemas.tag import TagCreate, TagUpdate


class TagRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, owner_id: UUID) -> list[Tag]:
        return self.db.query(Tag).filter(Tag.owner_id == owner_id).order_by(Tag.name).all()

    def get_by_id(self, tag_id: UUID, owner_id: UUID) -> Tag | None:
        return self.db.query(Tag).filter(
            Tag.id == tag_id,
            Tag.owner_id == owner_id,
        ).first()

    def get_by_name(self, name: str, owner_id: UUID) -> Tag | None:
        return self.db.query(Tag).filter(
            Tag.name == name,
            Tag.owner_id == owner_id,
        ).first()

    def create(self, owner_id: UUID, data: TagCreate) -> Tag:
        tag = Tag(owner_id=owner_id, **data.model_dump())
        self.db.add(tag)
        self.db.commit()
        self.db.refresh(tag)
        return tag

    def update(self, tag: Tag, data: TagUpdate) -> Tag:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(tag, field, value)
        self.db.commit()
        self.db.refresh(tag)
        return tag

    def delete(self, tag: Tag) -> None:
        self.db.delete(tag)
        self.db.commit()

    def get_snippet_count(self, tag_id: UUID) -> int:
        tag = self.db.query(Tag).filter(Tag.id == tag_id).first()
        return len(tag.snippets) if tag else 0
