from typing import List, Literal

from pydantic import BaseModel, ConfigDict, EmailStr


InteractionStatus = Literal["like", "pass"]


class SkillBase(BaseModel):
    nome_da_habilidade: str


class SkillOut(SkillBase):
    id: int

    model_config = ConfigDict(from_attributes=True)


class UserCreate(BaseModel):
    nome: str
    email: EmailStr
    objetivo: str
    bio: str | None = None
    skill_ids: List[int] = []


class UserOut(BaseModel):
    id: int
    nome: str
    email: EmailStr
    objetivo: str
    bio: str | None = None
    skills: List[SkillOut] = []

    model_config = ConfigDict(from_attributes=True)


class RecommendationOut(BaseModel):
    id: int
    nome: str
    objetivo: str
    bio: str | None = None
    skills: List[SkillOut]
    complementary_score: int


class InteractionCreate(BaseModel):
    from_user_id: int
    to_user_id: int
    status_da_interacao: InteractionStatus


class InteractionOut(BaseModel):
    id: int
    from_user_id: int
    to_user_id: int
    status_da_interacao: InteractionStatus

    model_config = ConfigDict(from_attributes=True)


class MatchOut(BaseModel):
    id: int
    nome: str
    objetivo: str
    habilidades_principais: List[str]
