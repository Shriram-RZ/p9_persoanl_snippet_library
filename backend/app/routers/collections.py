from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID
from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.models.collection import Collection
from app.models.snippet import Snippet
from app.schemas.collection import CollectionCreate, CollectionUpdate, CollectionResponse

router = APIRouter(prefix="/collections", tags=["collections"])


@router.get("", response_model=list[CollectionResponse])
def list_collections(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    collections = db.query(Collection).filter(
        Collection.owner_id == current_user.id
    ).order_by(Collection.is_pinned.desc(), Collection.name).all()
    result = []
    for c in collections:
        response = CollectionResponse.model_validate(c)
        response.snippet_count = len(c.snippets)
        result.append(response)
    return result


@router.post("", response_model=CollectionResponse, status_code=201)
def create_collection(
    data: CollectionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    collection = Collection(
        name=data.name,
        description=data.description,
        icon=data.icon,
        color=data.color,
        is_pinned=data.is_pinned,
        owner_id=current_user.id,
    )
    if data.snippet_ids:
        snippets = db.query(Snippet).filter(
            Snippet.id.in_(data.snippet_ids),
            Snippet.owner_id == current_user.id,
        ).all()
        collection.snippets = snippets
    db.add(collection)
    db.commit()
    db.refresh(collection)
    response = CollectionResponse.model_validate(collection)
    response.snippet_count = len(collection.snippets)
    return response


@router.patch("/{collection_id}", response_model=CollectionResponse)
def update_collection(
    collection_id: UUID,
    data: CollectionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    collection = db.query(Collection).filter(
        Collection.id == collection_id,
        Collection.owner_id == current_user.id,
    ).first()
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(collection, field, value)
    db.commit()
    db.refresh(collection)
    return collection


@router.delete("/{collection_id}", status_code=204)
def delete_collection(
    collection_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    collection = db.query(Collection).filter(
        Collection.id == collection_id,
        Collection.owner_id == current_user.id,
    ).first()
    if not collection:
        raise HTTPException(status_code=404, detail="Collection not found")
    db.delete(collection)
    db.commit()
