from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, selectinload

from app.database import get_db
from app.models import Interaction, Skill, User, user_skills
from app.schemas import RecommendationOut, SkillOut

router = APIRouter(prefix="/api/recommendations", tags=["recommendations"])


@router.get("/{user_id}", response_model=list[RecommendationOut])
def get_recommendations(
    user_id: int,
    limit: int = Query(default=10, ge=1, le=50),
    db: Session = Depends(get_db),
):
    current_user = db.query(User).filter(User.id == user_id).first()
    if not current_user:
        raise HTTPException(status_code=404, detail="Usuario nao encontrado")

    current_skill_ids = {
        skill_id
        for (skill_id,) in db.query(Skill.id)
        .join(user_skills, Skill.id == user_skills.c.skill_id)
        .filter(user_skills.c.user_id == user_id)
        .all()
    }

    interacted_ids = {
        target_id
        for (target_id,) in db.query(Interaction.to_user_id)
        .filter(Interaction.from_user_id == user_id)
        .all()
    }

    candidates_query = db.query(User).options(selectinload(User.skills)).filter(User.id != user_id)
    if interacted_ids:
        candidates_query = candidates_query.filter(~User.id.in_(interacted_ids))

    candidates = candidates_query.all()

    ranked: list[RecommendationOut] = []
    for candidate in candidates:
        complementary_skills = [skill for skill in candidate.skills if skill.id not in current_skill_ids]
        score = len(complementary_skills)
        if score == 0:
            continue

        ranked.append(
            RecommendationOut(
                id=candidate.id,
                nome=candidate.nome,
                objetivo=candidate.objetivo.value,
                bio=candidate.bio,
                skills=[SkillOut.model_validate(skill) for skill in candidate.skills],
                complementary_score=score,
            )
        )

    ranked.sort(key=lambda item: item.complementary_score, reverse=True)
    return ranked[:limit]
