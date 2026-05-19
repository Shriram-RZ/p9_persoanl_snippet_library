from sqlalchemy import Column, String, DateTime, ForeignKey, Boolean, Text, Integer, Table
from sqlalchemy.dialects.postgresql import UUID, TSVECTOR
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import uuid
from app.database import Base

snippet_tags = Table(
    "snippet_tags",
    Base.metadata,
    Column("snippet_id", UUID(as_uuid=True), ForeignKey("snippets.id"), primary_key=True),
    Column("tag_id", UUID(as_uuid=True), ForeignKey("tags.id"), primary_key=True),
)


class Snippet(Base):
    __tablename__ = "snippets"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    content = Column(Text, nullable=False, default="")
    language = Column(String(50), default="plaintext")
    is_favorite = Column(Boolean, default=False)
    is_pinned = Column(Boolean, default=False)
    is_archived = Column(Boolean, default=False)
    is_public = Column(Boolean, default=False)
    view_count = Column(Integer, default=0)
    copy_count = Column(Integer, default=0)
    folder_id = Column(UUID(as_uuid=True), ForeignKey("folders.id"), nullable=True)
    owner_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    owner = relationship("User", back_populates="snippets")
    folder = relationship("Folder", back_populates="snippets")
    tags = relationship("Tag", secondary=snippet_tags, back_populates="snippets")
    versions = relationship("SnippetVersion", back_populates="snippet", cascade="all, delete-orphan", order_by="SnippetVersion.created_at.desc()")
    activities = relationship("RecentActivity", back_populates="snippet", cascade="all, delete-orphan")


class SnippetVersion(Base):
    __tablename__ = "snippet_versions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    snippet_id = Column(UUID(as_uuid=True), ForeignKey("snippets.id"), nullable=False)
    content = Column(Text, nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    version_number = Column(Integer, nullable=False)
    change_note = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    snippet = relationship("Snippet", back_populates="versions")
