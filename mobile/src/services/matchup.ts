import { api } from "./api";
import { InteractionPayload, Match, Recommendation } from "../types/api";

export async function fetchRecommendations(userId: number) {
  const { data } = await api.get<Recommendation[]>(`/api/recommendations/${userId}`);
  return data;
}

export async function registerInteraction(payload: InteractionPayload) {
  await api.post("/api/interactions", payload);
}

export async function clearDiscoveryQueue(userId: number) {
  await api.delete(`/api/interactions/from/${userId}`);
}

export async function fetchMatches(userId: number) {
  const { data } = await api.get<Match[]>(`/api/matches/${userId}`, {
    params: {
      _t: Date.now(),
    },
    headers: {
      "Cache-Control": "no-cache",
      Pragma: "no-cache",
    },
  });
  return data;
}

export async function refreshMatches(userId: number) {
  const { data } = await api.get<Match[]>(`/api/matches/${userId}/refresh`);
  return data;
}
