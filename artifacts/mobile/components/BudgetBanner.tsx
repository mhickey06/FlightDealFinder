import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";
import { useUser } from "@/contexts/UserContext";

export function BudgetBanner() {
  const { user } = useUser();
  if (!user) return null;

  return (
    <Pressable
      onPress={() => {
        Haptics.selectionAsync();
        router.push("/settings");
      }}
      style={({ pressed }) => [styles.banner, pressed && styles.pressed]}
    >
      <View style={styles.left}>
        <Feather name="bell" size={14} color={Colors.light.primary} />
        <Text style={styles.text}>
          Alerts on for deals under <Text style={styles.bold}>${user.maxBudget}</Text>
        </Text>
      </View>
      <Feather name="settings" size={14} color={Colors.light.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.light.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  pressed: {
    opacity: 0.8,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  text: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
  },
  bold: {
    fontFamily: "Inter_700Bold",
    color: Colors.light.primary,
  },
});
