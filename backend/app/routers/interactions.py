from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Interaction, InteractionStatusEnum, User
from app.schemas import InteractionCreate, InteractionOut

router = APIRouter(prefix="/api/interactions", tags=["interactions"])


@router.post("", response_model=InteractionOut)
def register_interaction(payload: InteractionCreate, db: Session = Depends(get_db)):
    if payload.from_user_id == payload.to_user_id:
        raise HTTPException(status_code=400, detail="Interacao invalida")

    users_count = db.query(User).filter(User.id.in_([payload.from_user_id, payload.to_user_id])).count()
    if users_count != 2:
        raise HTTPException(status_code=404, detail="Usuario nao encontrado")

    interaction = (
        db.query(Interaction)
        .filter(
            Interaction.from_user_id == payload.from_user_id,
            Interaction.to_user_id == payload.to_user_id,
        )
        .first()
    )

    if interaction:
        interaction.status_da_interacao = InteractionStatusEnum(payload.status_da_interacao)
    else:
        interaction = Interaction(
            from_user_id=payload.from_user_id,
            to_user_id=payload.to_user_id,
            status_da_interacao=InteractionStatusEnum(payload.status_da_interacao),
        )
        db.add(interaction)

    db.commit()
    db.refresh(interaction)
    return interaction


@router.delete("/from/{from_user_id}")
def clear_interactions_from_user(from_user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == from_user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario nao encontrado")

    deleted_count = db.query(Interaction).filter(Interaction.from_user_id == from_user_id).delete()
    db.commit()
    return {"deleted": deleted_count}
