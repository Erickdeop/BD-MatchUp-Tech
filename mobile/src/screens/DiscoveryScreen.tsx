import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { ProfileCard } from "../components/ProfileCard";
import { clearDiscoveryQueue, fetchRecommendations, registerInteraction } from "../services/matchup";
import { Recommendation } from "../types/api";

const DEMO_USER_ID = 1;

export function DiscoveryScreen() {
  const [profiles, setProfiles] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendingAction, setSendingAction] = useState(false);

  const currentProfile = useMemo(() => profiles[0], [profiles]);

  const loadRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      const items = await fetchRecommendations(DEMO_USER_ID);
      setProfiles(items);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Falha ao carregar recomendacoes";
      Alert.alert("Erro de API", message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  async function handleAction(status: "like" | "pass") {
    if (!currentProfile || sendingAction) {
      return;
    }

    try {
      setSendingAction(true);
      await registerInteraction({
        from_user_id: DEMO_USER_ID,
        to_user_id: currentProfile.id,
        status_da_interacao: status,
      });

      setProfiles((prev) => prev.slice(1));
    } catch {
      Alert.alert("Erro", "Nao foi possivel enviar sua acao.");
    } finally {
      setSendingAction(false);
    }
  }

  async function handleResetQueue() {
    try {
      setSendingAction(true);
      await clearDiscoveryQueue(DEMO_USER_ID);
      await loadRecommendations();
    } catch {
      Alert.alert("Erro", "Nao foi possivel reiniciar a fila.");
    } finally {
      setSendingAction(false);
    }
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadRecommendations} />}
    >
      <Text style={styles.header}>Descoberta</Text>
      <Text style={styles.subheader}>Conexoes por habilidades complementares.</Text>

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#D55600" />
        </View>
      ) : null}

      {!loading && currentProfile ? <ProfileCard profile={currentProfile} /> : null}

      {!loading && !currentProfile ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Fila finalizada.</Text>
          <Text style={styles.emptyDescription}>Atualize para buscar novas sugestoes.</Text>
          <Pressable style={styles.resetButton} onPress={handleResetQueue}>
            <Text style={styles.resetText}>Reiniciar fila</Text>
          </Pressable>
        </View>
      ) : null}

      {!loading && currentProfile ? (
        <View style={styles.actionRow}>
          <Pressable
            style={[styles.actionButton, styles.skipButton]}
            onPress={() => handleAction("pass")}
            disabled={sendingAction}
          >
            <Text style={styles.skipText}>{sendingAction ? "Enviando..." : "Pular"}</Text>
          </Pressable>
          <Pressable
            style={[styles.actionButton, styles.likeButton]}
            onPress={() => handleAction("like")}
            disabled={sendingAction}
          >
            <Text style={styles.likeText}>{sendingAction ? "Enviando..." : "Tenho Interesse"}</Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#FFFDF8",
    paddingHorizontal: 18,
    paddingTop: 28,
    paddingBottom: 30,
    gap: 16,
  },
  header: {
    fontSize: 34,
    fontWeight: "900",
    color: "#1F2D3A",
    letterSpacing: -0.5,
  },
  subheader: {
    fontSize: 15,
    color: "#5D5D5D",
    marginBottom: 6,
  },
  centerContent: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyState: {
    backgroundColor: "#FFF1DE",
    borderRadius: 18,
    padding: 18,
    gap: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#6E3200",
  },
  emptyDescription: {
    fontSize: 14,
    color: "#7D5A3D",
  },
  resetButton: {
    marginTop: 10,
    alignSelf: "flex-start",
    backgroundColor: "#FFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F0B97B",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  resetText: {
    color: "#9A3A00",
    fontWeight: "700",
    fontSize: 13,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  skipButton: {
    backgroundColor: "#E8ECF2",
  },
  likeButton: {
    backgroundColor: "#FC6A03",
  },
  skipText: {
    color: "#3A4A5A",
    fontWeight: "700",
    fontSize: 15,
  },
  likeText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15,
  },
});
