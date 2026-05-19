import json
import io
import zipfile
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.models.snippet import Snippet

router = APIRouter(prefix="/export", tags=["export"])


@router.get("/json")
def export_json(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    snippets = db.query(Snippet).filter(
        Snippet.owner_id == current_user.id,
        Snippet.is_archived == False,
    ).all()

    data = {
        "exported_at": "2025-01-01T00:00:00Z",
        "user": current_user.username,
        "snippets": [
            {
                "id": str(s.id),
                "title": s.title,
                "description": s.description,
                "content": s.content,
                "language": s.language,
                "tags": [t.name for t in s.tags],
                "is_favorite": s.is_favorite,
                "created_at": s.created_at.isoformat() if s.created_at else None,
                "updated_at": s.updated_at.isoformat() if s.updated_at else None,
            }
            for s in snippets
        ],
    }

    content = json.dumps(data, indent=2)
    return StreamingResponse(
        io.StringIO(content),
        media_type="application/json",
        headers={"Content-Disposition": "attachment; filename=snipstack_export.json"},
    )


@router.get("/markdown")
def export_markdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    snippets = db.query(Snippet).filter(
        Snippet.owner_id == current_user.id,
        Snippet.is_archived == False,
    ).all()

    lines = [f"# SnipStack Export — {current_user.username}\n\n"]
    for s in snippets:
        lines.append(f"## {s.title}\n\n")
        if s.description:
            lines.append(f"{s.description}\n\n")
        lines.append(f"**Language:** {s.language}\n")
        if s.tags:
            lines.append(f"**Tags:** {', '.join(t.name for t in s.tags)}\n")
        lines.append(f"\n```{s.language}\n{s.content}\n```\n\n---\n\n")

    content = "".join(lines)
    return StreamingResponse(
        io.StringIO(content),
        media_type="text/markdown",
        headers={"Content-Disposition": "attachment; filename=snipstack_export.md"},
    )


@router.get("/zip")
def export_zip(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    snippets = db.query(Snippet).filter(
        Snippet.owner_id == current_user.id,
        Snippet.is_archived == False,
    ).all()

    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        for s in snippets:
            ext_map = {
                "python": "py", "javascript": "js", "typescript": "ts",
                "rust": "rs", "go": "go", "java": "java", "cpp": "cpp",
                "c": "c", "sql": "sql", "bash": "sh", "html": "html",
                "css": "css", "json": "json", "yaml": "yaml", "markdown": "md",
            }
            ext = ext_map.get(s.language, "txt")
            safe_title = "".join(c if c.isalnum() or c in " -_" else "_" for c in s.title)
            zf.writestr(f"{safe_title}.{ext}", s.content)

    buffer.seek(0)
    return StreamingResponse(
        buffer,
        media_type="application/zip",
        headers={"Content-Disposition": "attachment; filename=snipstack_export.zip"},
    )
