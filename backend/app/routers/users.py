from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import ObjectiveEnum, Skill, User
from app.schemas import UserCreate, UserOut

router = APIRouter(prefix="/api/users", tags=["users"])


@router.get("", response_model=list[UserOut])
def list_users(db: Session = Depends(get_db)):
    return db.query(User).options(selectinload(User.skills)).all()


@router.post("", response_model=UserOut)
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=409, detail="Email ja cadastrado")

    try:
        objective = ObjectiveEnum(payload.objetivo)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Objetivo invalido") from exc

    user = User(
        nome=payload.nome,
        email=payload.email,
        objetivo=objective,
        bio=payload.bio,
    )

    if payload.skill_ids:
        skills = db.query(Skill).filter(Skill.id.in_(payload.skill_ids)).all()
        user.skills = skills

    db.add(user)
    db.commit()
    db.refresh(user)
    return user
