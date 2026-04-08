import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect, useIsFocused, useRoute } from "@react-navigation/native";
import {
  Animated,
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { fetchMatches, refreshMatches } from "../services/matchup";
import { Match } from "../types/api";

const DEMO_USER_ID = 1;

export function MatchesScreen() {
  const route = useRoute<any>();
  const isFocused = useIsFocused();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewMatchBanner, setShowNewMatchBanner] = useState(false);
  const previousCountRef = useRef(0);
  const hasLoadedOnceRef = useRef(false);
  const bannerOpacity = useRef(new Animated.Value(0)).current;
  const cardsOpacity = useRef(new Animated.Value(0)).current;
  const cardsTranslateY = useRef(new Animated.Value(8)).current;

  const animateCards = useCallback(() => {
    cardsOpacity.setValue(0);
    cardsTranslateY.setValue(8);
    Animated.parallel([
      Animated.timing(cardsOpacity, {
        toValue: 1,
        duration: 260,
        useNativeDriver: true,
      }),
      Animated.timing(cardsTranslateY, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start();
  }, [cardsOpacity, cardsTranslateY]);

  const animateNewMatchBanner = useCallback(() => {
    setShowNewMatchBanner(true);
    bannerOpacity.setValue(0);

    Animated.sequence([
      Animated.timing(bannerOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.delay(1300),
      Animated.timing(bannerOpacity, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start(() => setShowNewMatchBanner(false));
  }, [bannerOpacity]);

  const loadMatches = useCallback(async (forceRefresh = false) => {
    try {
      setLoading(true);
      const data = forceRefresh
        ? await refreshMatches(DEMO_USER_ID)
        : await fetchMatches(DEMO_USER_ID);

      const previousCount = previousCountRef.current;
      const currentCount = data.length;

      setMatches(data);
      previousCountRef.current = currentCount;
      animateCards();

      if (hasLoadedOnceRef.current && currentCount > previousCount) {
        animateNewMatchBanner();
      }

      hasLoadedOnceRef.current = true;
    } finally {
      setLoading(false);
    }
  }, [animateCards, animateNewMatchBanner]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  useFocusEffect(
    useCallback(() => {
      loadMatches();
    }, [loadMatches])
  );

  useEffect(() => {
    if (isFocused) {
      loadMatches();
    }
  }, [isFocused, loadMatches]);

  useEffect(() => {
    const refreshNonce = route?.params?.refreshNonce;
    if (refreshNonce) {
      loadMatches();
    }
  }, [route?.params?.refreshNonce, loadMatches]);

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={loadMatches} />}
    >
      <Text style={styles.header}>Matches</Text>
      <Text style={styles.subheader}>Curtidas reciprocas para iniciar contato.</Text>

      <Pressable style={styles.refreshButton} onPress={() => loadMatches(true)}>
        <Text style={styles.refreshButtonText}>Atualizar matches</Text>
      </Pressable>

      {showNewMatchBanner ? (
        <Animated.View style={[styles.newMatchBanner, { opacity: bannerOpacity }]}> 
          <Text style={styles.newMatchText}>Novo match encontrado!</Text>
        </Animated.View>
      ) : null}

      {loading ? (
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#D55600" />
        </View>
      ) : null}

      {!loading && matches.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Nenhum match por enquanto.</Text>
          <Text style={styles.emptyDescription}>Envie likes na tela Descoberta para gerar conexoes.</Text>
        </View>
      ) : null}

      {!loading ? (
        <Animated.View style={{ opacity: cardsOpacity, transform: [{ translateY: cardsTranslateY }] }}>
          {matches.map((match) => (
            <View key={match.id} style={styles.matchCard}>
              <Text style={styles.name}>{match.nome}</Text>
              <Text style={styles.objective}>{match.objetivo}</Text>
              <Text style={styles.skills}>{match.habilidades_principais.join(" • ") || "Sem habilidades listadas"}</Text>
            </View>
          ))}
        </Animated.View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#F9FCFF",
    paddingHorizontal: 18,
    paddingTop: 28,
    paddingBottom: 30,
    gap: 12,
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
    marginBottom: 2,
  },
  refreshButton: {
    alignSelf: "flex-start",
    backgroundColor: "#EDF5FF",
    borderWidth: 1,
    borderColor: "#B9D6F5",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 6,
  },
  refreshButtonText: {
    color: "#1E5B93",
    fontSize: 13,
    fontWeight: "700",
  },
  newMatchBanner: {
    backgroundColor: "#E8FFF2",
    borderColor: "#91E3B0",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  newMatchText: {
    color: "#1E7A4A",
    fontWeight: "700",
    fontSize: 13,
  },
  centerContent: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyState: {
    backgroundColor: "#EAF4FF",
    borderRadius: 18,
    padding: 18,
    gap: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#174C84",
  },
  emptyDescription: {
    fontSize: 14,
    color: "#2C5F96",
  },
  matchCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: "#D6E8FA",
    gap: 4,
  },
  name: {
    fontSize: 20,
    fontWeight: "800",
    color: "#14212D",
  },
  objective: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    color: "#2363A0",
    fontWeight: "700",
  },
  skills: {
    fontSize: 14,
    color: "#364B63",
    marginTop: 2,
  },
});
