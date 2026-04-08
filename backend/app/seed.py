from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models import Interaction, InteractionStatusEnum, ObjectiveEnum, Skill, User

SKILLS = [
    "Python",
    "React",
    "React Native",
    "Node.js",
    "SQL",
    "UX Design",
    "Marketing Digital",
    "Gestao de Produtos",
    "Vendas B2B",
    "Data Science",
    "Figma",
    "Pitch de Negocios",
]

USERS = [
    {
        "nome": "Ana Lima",
        "email": "ana.lima@example.com",
        "objetivo": ObjectiveEnum.startup,
        "bio": "Dev Python buscando cofundador com perfil de produto.",
        "skills": ["Python", "SQL", "Data Science"],
    },
    {
        "nome": "Bruno Rocha",
        "email": "bruno.rocha@example.com",
        "objetivo": ObjectiveEnum.startup,
        "bio": "Focado em produto e validacao de mercado.",
        "skills": ["Gestao de Produtos", "Pitch de Negocios", "Marketing Digital"],
    },
    {
        "nome": "Carla Souza",
        "email": "carla.souza@example.com",
        "objetivo": ObjectiveEnum.internship,
        "bio": "UX designer em busca de estagio em startup.",
        "skills": ["UX Design", "Figma", "React Native"],
    },
    {
        "nome": "Diego Nunes",
        "email": "diego.nunes@example.com",
        "objetivo": ObjectiveEnum.freelancer,
        "bio": "Dev mobile para MVPs e apps de validacao.",
        "skills": ["React Native", "Node.js", "React"],
    },
    {
        "nome": "Elaine Martins",
        "email": "elaine.martins@example.com",
        "objetivo": ObjectiveEnum.internship,
        "bio": "Interesse em dados e analytics para negocio.",
        "skills": ["Python", "SQL", "Marketing Digital"],
    },
    {
        "nome": "Felipe Costa",
        "email": "felipe.costa@example.com",
        "objetivo": ObjectiveEnum.freelancer,
        "bio": "Especialista em growth e vendas para SaaS.",
        "skills": ["Vendas B2B", "Marketing Digital", "Pitch de Negocios"],
    },
]

PREEXISTING_LIKES = [
    ("bruno.rocha@example.com", "ana.lima@example.com"),
    ("carla.souza@example.com", "ana.lima@example.com"),
    ("felipe.costa@example.com", "ana.lima@example.com"),
]


def run_seed(db: Session) -> None:
    skill_map: dict[str, Skill] = {}
    for skill_name in SKILLS:
        skill = db.query(Skill).filter(Skill.nome_da_habilidade == skill_name).first()
        if not skill:
            skill = Skill(nome_da_habilidade=skill_name)
            db.add(skill)
        skill_map[skill_name] = skill

    db.flush()

    user_map: dict[str, User] = {}

    for user_data in USERS:
        user = db.query(User).filter(User.email == user_data["email"]).first()
        if not user:
            user = User(
                nome=user_data["nome"],
                email=user_data["email"],
                objetivo=user_data["objetivo"],
                bio=user_data["bio"],
            )
            db.add(user)
        else:
            user.nome = user_data["nome"]
            user.objetivo = user_data["objetivo"]
            user.bio = user_data["bio"]

        user.skills = [skill_map[name] for name in user_data["skills"]]
        user_map[user.email] = user

    db.flush()

    for from_email, to_email in PREEXISTING_LIKES:
        from_user = user_map.get(from_email)
        to_user = user_map.get(to_email)
        if not from_user or not to_user:
            continue

        interaction = (
            db.query(Interaction)
            .filter(
                Interaction.from_user_id == from_user.id,
                Interaction.to_user_id == to_user.id,
            )
            .first()
        )

        if not interaction:
            interaction = Interaction(
                from_user_id=from_user.id,
                to_user_id=to_user.id,
                status_da_interacao=InteractionStatusEnum.like,
            )
            db.add(interaction)
        else:
            interaction.status_da_interacao = InteractionStatusEnum.like

    db.commit()


if __name__ == "__main__":
    session = SessionLocal()
    try:
        run_seed(session)
        print("Seed executado com sucesso")
    finally:
        session.close()
