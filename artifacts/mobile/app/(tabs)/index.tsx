import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BudgetBanner } from "@/components/BudgetBanner";
import { DealCard, type DealData } from "@/components/DealCard";
import { DealSkeleton } from "@/components/DealSkeleton";
import { EmptyDeals } from "@/components/EmptyDeals";
import { FilterBar } from "@/components/FilterBar";
import Colors from "@/constants/colors";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

export default function DealsScreen() {
  const insets = useSafeAreaInsets();
  const [deals, setDeals] = useState<DealData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [selectedScore, setSelectedScore] = useState("all");
  const [selectedRegion, setSelectedRegion] = useState("all");

  const fetchDeals = useCallback(async () => {
    const params = new URLSearchParams();
    if (selectedScore !== "all") params.set("minScore", selectedScore);
    if (selectedRegion !== "all") params.set("region", selectedRegion);
    const url = `${API_BASE}/deals${params.toString() ? `?${params}` : ""}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch deals");
    return res.json() as Promise<DealData[]>;
  }, [selectedScore, selectedRegion]);

  useEffect(() => {
    setLoading(true);
    fetchDeals()
      .then(setDeals)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [fetchDeals]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDeals().then(setDeals).catch(console.error);
    setRefreshing(false);
  }, [fetchDeals]);

  const onScanDeals = useCallback(async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setScanning(true);
    try {
      await fetch(`${API_BASE}/deals/refresh`, { method: "POST" });
      const fresh = await fetchDeals();
      setDeals(fresh);
    } catch (e) {
      console.error(e);
    } finally {
      setScanning(false);
    }
  }, [fetchDeals]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>DEN Flight Deals</Text>
          <Text style={styles.headerSub}>Deals from Denver International</Text>
        </View>
        <Pressable
          onPress={onScanDeals}
          disabled={scanning}
          style={({ pressed }) => [
            styles.scanButton,
            pressed && { opacity: 0.8 },
            scanning && { opacity: 0.6 },
          ]}
        >
          <Feather name={scanning ? "loader" : "refresh-cw"} size={16} color={Colors.light.primary} />
        </Pressable>
      </View>

      <BudgetBanner />

      <FilterBar
        selectedScore={selectedScore}
        selectedRegion={selectedRegion}
        onScoreChange={setSelectedScore}
        onRegionChange={setSelectedRegion}
      />

      {loading ? (
        <FlatList
          data={[1, 2, 3, 4]}
          keyExtractor={(i) => String(i)}
          renderItem={() => <DealSkeleton />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          contentInsetAdjustmentBehavior="automatic"
        />
      ) : deals.length === 0 ? (
        <EmptyDeals onRefresh={onScanDeals} loading={scanning} />
      ) : (
        <FlatList
          data={deals}
          keyExtractor={(d) => String(d.id)}
          renderItem={({ item }) => <DealCard deal={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.light.primary} />
          }
          ListHeaderComponent={
            <Text style={styles.dealCount}>
              {deals.length} deal{deals.length !== 1 ? "s" : ""} found
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: Colors.light.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 1,
  },
  scanButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingTop: 12,
    paddingBottom: 100,
  },
  dealCount: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
});
