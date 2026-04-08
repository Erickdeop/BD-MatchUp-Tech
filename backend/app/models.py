import enum

from sqlalchemy import Column, Enum, ForeignKey, Integer, String, Table, Text, UniqueConstraint
from sqlalchemy.orm import relationship

from app.database import Base


class ObjectiveEnum(str, enum.Enum):
    startup = "Criar Start-up"
    internship = "Procurar Estagio"
    freelancer = "Freelancer"


class InteractionStatusEnum(str, enum.Enum):
    like = "like"
    passed = "pass"


user_skills = Table(
    "user_skills",
    Base.metadata,
    Column("user_id", ForeignKey("users.id", ondelete="CASCADE"), primary_key=True),
    Column("skill_id", ForeignKey("skills.id", ondelete="CASCADE"), primary_key=True),
)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    nome = Column(String(120), nullable=False)
    email = Column(String(255), nullable=False, unique=True, index=True)
    objetivo = Column(
        Enum(
            ObjectiveEnum,
            name="objective_enum",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False,
    )
    bio = Column(Text, nullable=True)

    skills = relationship("Skill", secondary=user_skills, back_populates="users")


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    nome_da_habilidade = Column(String(120), nullable=False, unique=True, index=True)

    users = relationship("User", secondary=user_skills, back_populates="skills")


class Interaction(Base):
    __tablename__ = "interactions"
    __table_args__ = (UniqueConstraint("from_user_id", "to_user_id", name="uq_interaction_pair"),)

    id = Column(Integer, primary_key=True, index=True)
    from_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    to_user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    status_da_interacao = Column(
        Enum(
            InteractionStatusEnum,
            name="interaction_status_enum",
            values_callable=lambda enum_cls: [item.value for item in enum_cls],
        ),
        nullable=False,
    )

    from_user = relationship("User", foreign_keys=[from_user_id])
    to_user = relationship("User", foreign_keys=[to_user_id])
