import { Feather } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";

type EmptyDealsProps = {
  onRefresh: () => void;
  loading?: boolean;
};

export function EmptyDeals({ onRefresh, loading }: EmptyDealsProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Feather name="search" size={40} color={Colors.light.primary} />
      </View>
      <Text style={styles.title}>No deals found</Text>
      <Text style={styles.subtitle}>
        Try adjusting your filters or refresh to scan for new deals from Denver.
      </Text>
      <Pressable
        onPress={onRefresh}
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        disabled={loading}
      >
        <Feather name="refresh-cw" size={14} color="#fff" />
        <Text style={styles.buttonText}>{loading ? "Scanning..." : "Scan for Deals"}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
    gap: 12,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.primaryLight,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
    lineHeight: 20,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.light.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
