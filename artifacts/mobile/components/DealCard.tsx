import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as Linking from "expo-linking";
import React from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Colors from "@/constants/colors";

export type DealData = {
  id: number;
  destination: string;
  destinationCity: string;
  destinationCountry: string;
  region: string;
  price: number;
  baselinePrice: number;
  discountPercent: number;
  score: string;
  scoreLabel: string;
  departureDate: string;
  returnDate: string;
  bookingLink: string;
  airline: string | null;
  createdAt: string;
};

type DealCardProps = {
  deal: DealData;
};

const SCORE_CONFIG = {
  insane: {
    label: "INSANE DEAL",
    bg: Colors.light.insaneLight,
    text: Colors.light.insane,
    icon: "zap" as const,
    borderColor: "#FECACA",
  },
  great: {
    label: "GREAT DEAL",
    bg: Colors.light.greatLight,
    text: Colors.light.great,
    icon: "trending-up" as const,
    borderColor: "#FDE68A",
  },
  good: {
    label: "GOOD DEAL",
    bg: Colors.light.goodLight,
    text: Colors.light.good,
    icon: "thumbs-up" as const,
    borderColor: "#A7F3D0",
  },
};

const REGION_CONFIG: Record<string, { label: string; bg: string; text: string }> = {
  domestic: { label: "USA", bg: Colors.light.tagDomestic, text: Colors.light.tagDomesticText },
  europe: { label: "Europe", bg: Colors.light.tagEurope, text: Colors.light.tagEuropeText },
  mexico_caribbean: { label: "Mexico", bg: Colors.light.tagMexico, text: Colors.light.tagMexicoText },
};

export function DealCard({ deal }: DealCardProps) {
  const scoreConf = SCORE_CONFIG[deal.score as keyof typeof SCORE_CONFIG] ?? SCORE_CONFIG.good;
  const regionConf = REGION_CONFIG[deal.region] ?? { label: deal.region, bg: Colors.light.surfaceSecondary, text: Colors.light.textSecondary };

  const handleBook = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Linking.openURL(deal.bookingLink);
  };

  return (
    <Pressable
      onPress={handleBook}
      style={({ pressed }) => [
        styles.card,
        { borderColor: scoreConf.borderColor, opacity: pressed ? 0.95 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
      ]}
    >
      {/* Score badge */}
      <View style={[styles.scoreBadge, { backgroundColor: scoreConf.bg }]}>
        <Feather name={scoreConf.icon} size={11} color={scoreConf.text} />
        <Text style={[styles.scoreBadgeText, { color: scoreConf.text }]}>{scoreConf.label}</Text>
      </View>

      <View style={styles.content}>
        {/* Route */}
        <View style={styles.routeRow}>
          <View style={styles.originBox}>
            <Text style={styles.iataCode}>DEN</Text>
            <Text style={styles.cityName}>Denver</Text>
          </View>
          <View style={styles.arrowContainer}>
            <View style={styles.line} />
            <Feather name="arrow-right" size={16} color={Colors.light.primary} />
          </View>
          <View style={styles.destBox}>
            <Text style={styles.iataCode}>{deal.destination}</Text>
            <Text style={styles.cityName}>{deal.destinationCity}</Text>
          </View>
        </View>

        {/* Price row */}
        <View style={styles.priceRow}>
          <View>
            <Text style={styles.price}>${deal.price}</Text>
            <Text style={styles.baseline}>normally ${deal.baselinePrice}</Text>
          </View>
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{deal.discountPercent}%</Text>
          </View>
        </View>

        {/* Meta */}
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Feather name="calendar" size={12} color={Colors.light.textSecondary} />
            <Text style={styles.metaText}>{deal.departureDate} – {deal.returnDate}</Text>
          </View>
          {deal.airline && (
            <View style={styles.metaItem}>
              <Feather name="send" size={12} color={Colors.light.textSecondary} />
              <Text style={styles.metaText}>{deal.airline}</Text>
            </View>
          )}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={[styles.regionTag, { backgroundColor: regionConf.bg }]}>
            <Text style={[styles.regionText, { color: regionConf.text }]}>{regionConf.label}</Text>
          </View>
          <View style={styles.bookButton}>
            <Text style={styles.bookText}>Book Now</Text>
            <Feather name="external-link" size={12} color={Colors.light.primary} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  scoreBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  scoreBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.8,
  },
  content: {
    padding: 14,
    paddingTop: 6,
    gap: 10,
  },
  routeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  originBox: {
    alignItems: "center",
    minWidth: 48,
  },
  destBox: {
    alignItems: "center",
    minWidth: 48,
  },
  arrowContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.light.border,
  },
  iataCode: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    letterSpacing: 1,
  },
  cityName: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 1,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  price: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    letterSpacing: -0.5,
  },
  baseline: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
    textDecorationLine: "line-through",
    marginTop: 1,
  },
  discountBadge: {
    backgroundColor: Colors.light.insaneLight,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  discountText: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    color: Colors.light.insane,
  },
  metaRow: {
    flexDirection: "row",
    gap: 14,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: Colors.light.borderLight,
  },
  regionTag: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  regionText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  bookButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  bookText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.primary,
  },
});
