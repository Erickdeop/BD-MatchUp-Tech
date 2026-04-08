from sqlalchemy import and_
from sqlalchemy.orm import Session, aliased, selectinload
from fastapi import APIRouter, Depends, HTTPException

from app.database import get_db
from app.models import Interaction, InteractionStatusEnum, User
from app.schemas import MatchOut

router = APIRouter(prefix="/api/matches", tags=["matches"])


def build_matches_for_user(user_id: int, db: Session) -> list[MatchOut]:
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Usuario nao encontrado")

    forward = aliased(Interaction)
    reverse = aliased(Interaction)

    rows = (
        db.query(forward.to_user_id)
        .join(
            reverse,
            and_(
                reverse.from_user_id == forward.to_user_id,
                reverse.to_user_id == forward.from_user_id,
            ),
        )
        .filter(
            forward.from_user_id == user_id,
            forward.status_da_interacao == InteractionStatusEnum.like,
            reverse.status_da_interacao == InteractionStatusEnum.like,
        )
        .all()
    )

    match_ids = [row[0] for row in rows]
    if not match_ids:
        return []

    matched_users = (
        db.query(User)
        .options(selectinload(User.skills))
        .filter(User.id.in_(match_ids))
        .all()
    )

    return [
        MatchOut(
            id=matched.id,
            nome=matched.nome,
            objetivo=matched.objetivo.value,
            habilidades_principais=[skill.nome_da_habilidade for skill in matched.skills[:3]],
        )
        for matched in matched_users
    ]


@router.get("/{user_id}", response_model=list[MatchOut])
def list_matches(user_id: int, db: Session = Depends(get_db)):
    return build_matches_for_user(user_id, db)


@router.get("/{user_id}/refresh", response_model=list[MatchOut])
def refresh_matches(user_id: int, db: Session = Depends(get_db)):
    return build_matches_for_user(user_id, db)
