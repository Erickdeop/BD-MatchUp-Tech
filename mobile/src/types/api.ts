export type Skill = {
  id: number;
  nome_da_habilidade: string;
};

export type Recommendation = {
  id: number;
  nome: string;
  objetivo: string;
  bio: string | null;
  skills: Skill[];
  complementary_score: number;
};

export type InteractionPayload = {
  from_user_id: number;
  to_user_id: number;
  status_da_interacao: "like" | "pass";
};

export type Match = {
  id: number;
  nome: string;
  objetivo: string;
  habilidades_principais: string[];
};
