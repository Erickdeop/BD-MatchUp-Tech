import { StyleSheet, Text, View } from "react-native";

import { Recommendation } from "../types/api";

type Props = {
  profile: Recommendation;
};

export function ProfileCard({ profile }: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.name}>{profile.nome}</Text>
      <Text style={styles.objective}>{profile.objetivo}</Text>
      <Text style={styles.bio}>{profile.bio || "Sem bio cadastrada."}</Text>

      <View style={styles.skillWrap}>
        {profile.skills.map((skill) => (
          <View key={skill.id} style={styles.skillChip}>
            <Text style={styles.skillText}>{skill.nome_da_habilidade}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.score}>
        Score de complementaridade: {profile.complementary_score}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFF4E6",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#F7D5A6",
    gap: 10,
    shadowColor: "#7A4A00",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 20,
    elevation: 6,
  },
  name: {
    fontSize: 28,
    color: "#1F2D3A",
    fontWeight: "800",
  },
  objective: {
    fontSize: 14,
    color: "#9A3A00",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  bio: {
    fontSize: 15,
    lineHeight: 22,
    color: "#2A2A2A",
  },
  skillWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 4,
  },
  skillChip: {
    backgroundColor: "#FFE0BA",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  skillText: {
    fontSize: 13,
    color: "#713300",
    fontWeight: "600",
  },
  score: {
    marginTop: 8,
    fontSize: 12,
    color: "#5E4B37",
    fontWeight: "700",
  },
});
