from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models import ObjectiveEnum, Skill, User


def create_user(db: Session, user_id: int, name: str, email: str) -> User:
    user = User(
        id=user_id,
        nome=name,
        email=email,
        objetivo=ObjectiveEnum.startup,
        bio=f"Bio de {name}",
    )
    db.add(user)
    db.flush()
    return user


def attach_skill(db: Session, user: User, skill_name: str) -> None:
    skill = db.query(Skill).filter(Skill.nome_da_habilidade == skill_name).first()
    if not skill:
        skill = Skill(nome_da_habilidade=skill_name)
        db.add(skill)
        db.flush()

    user.skills.append(skill)
    db.flush()


def test_no_match_without_reciprocal_like(client: TestClient, db_session: Session):
    create_user(db_session, 1, "Ana", "ana@test.com")
    create_user(db_session, 2, "Bruno", "bruno@test.com")
    db_session.commit()

    response = client.post(
        "/api/interactions",
        json={
            "from_user_id": 1,
            "to_user_id": 2,
            "status_da_interacao": "like",
        },
    )
    assert response.status_code == 200

    matches_response = client.get("/api/matches/1")
    assert matches_response.status_code == 200
    assert matches_response.json() == []


def test_match_created_with_reciprocal_like(client: TestClient, db_session: Session):
    user_1 = create_user(db_session, 1, "Ana", "ana2@test.com")
    user_2 = create_user(db_session, 2, "Bruno", "bruno2@test.com")
    attach_skill(db_session, user_2, "Python")
    attach_skill(db_session, user_2, "Marketing Digital")
    db_session.commit()

    first = client.post(
        "/api/interactions",
        json={
            "from_user_id": 2,
            "to_user_id": 1,
            "status_da_interacao": "like",
        },
    )
    assert first.status_code == 200

    second = client.post(
        "/api/interactions",
        json={
            "from_user_id": user_1.id,
            "to_user_id": user_2.id,
            "status_da_interacao": "like",
        },
    )
    assert second.status_code == 200

    matches_response = client.get("/api/matches/1")
    assert matches_response.status_code == 200

    matches = matches_response.json()
    assert len(matches) == 1
    assert matches[0]["id"] == 2
    assert matches[0]["nome"] == "Bruno"


def test_clear_interactions_resets_matches(client: TestClient, db_session: Session):
    create_user(db_session, 1, "Ana", "ana3@test.com")
    create_user(db_session, 2, "Bruno", "bruno3@test.com")
    db_session.commit()

    client.post(
        "/api/interactions",
        json={
            "from_user_id": 2,
            "to_user_id": 1,
            "status_da_interacao": "like",
        },
    )
    client.post(
        "/api/interactions",
        json={
            "from_user_id": 1,
            "to_user_id": 2,
            "status_da_interacao": "like",
        },
    )

    before_reset = client.get("/api/matches/1")
    assert len(before_reset.json()) == 1

    reset_response = client.delete("/api/interactions/from/1")
    assert reset_response.status_code == 200
    assert reset_response.json()["deleted"] >= 1

    after_reset = client.get("/api/matches/1")
    assert after_reset.status_code == 200
    assert after_reset.json() == []
