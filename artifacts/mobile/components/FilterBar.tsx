import * as Haptics from "expo-haptics";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Colors from "@/constants/colors";

type Filter = {
  key: string;
  label: string;
};

const SCORE_FILTERS: Filter[] = [
  { key: "all", label: "All Deals" },
  { key: "insane", label: "Insane" },
  { key: "great", label: "Great" },
  { key: "good", label: "Good" },
];

const REGION_FILTERS: Filter[] = [
  { key: "all", label: "Anywhere" },
  { key: "domestic", label: "USA" },
  { key: "europe", label: "Europe" },
  { key: "mexico_caribbean", label: "Mexico" },
];

type FilterBarProps = {
  selectedScore: string;
  selectedRegion: string;
  onScoreChange: (score: string) => void;
  onRegionChange: (region: string) => void;
};

export function FilterBar({ selectedScore, selectedRegion, onScoreChange, onRegionChange }: FilterBarProps) {
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {REGION_FILTERS.map((f) => (
          <FilterChip
            key={f.key}
            label={f.label}
            selected={selectedRegion === f.key}
            onPress={() => {
              Haptics.selectionAsync();
              onRegionChange(f.key);
            }}
          />
        ))}
        <View style={styles.divider} />
        {SCORE_FILTERS.map((f) => (
          <FilterChip
            key={f.key}
            label={f.label}
            selected={selectedScore === f.key}
            onPress={() => {
              Haptics.selectionAsync();
              onScoreChange(f.key);
            }}
            scoreKey={f.key}
          />
        ))}
      </ScrollView>
    </View>
  );
}

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
  scoreKey?: string;
};

function FilterChip({ label, selected, onPress, scoreKey }: FilterChipProps) {
  const scoreColors: Record<string, { bg: string; text: string }> = {
    insane: { bg: selected ? Colors.light.insane : Colors.light.insaneLight, text: selected ? "#fff" : Colors.light.insane },
    great: { bg: selected ? Colors.light.great : Colors.light.greatLight, text: selected ? "#fff" : Colors.light.great },
    good: { bg: selected ? Colors.light.good : Colors.light.goodLight, text: selected ? "#fff" : Colors.light.good },
  };

  const scoreStyle = scoreKey && scoreKey !== "all" ? scoreColors[scoreKey] : null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && !scoreStyle && styles.chipSelected,
        scoreStyle && { backgroundColor: scoreStyle.bg },
        pressed && styles.chipPressed,
      ]}
    >
      <Text
        style={[
          styles.chipText,
          selected && !scoreStyle && styles.chipTextSelected,
          scoreStyle && { color: scoreStyle.text },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.light.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  divider: {
    width: 1,
    height: 20,
    backgroundColor: Colors.light.border,
    marginHorizontal: 2,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.light.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  chipSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  chipPressed: {
    opacity: 0.8,
  },
  chipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  chipTextSelected: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
  },
});
