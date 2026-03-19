import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import Colors from "@/constants/colors";

function SkeletonBlock({ width, height, borderRadius = 6 }: { width: number | string; height: number; borderRadius?: number }) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.block,
        { width: width as number, height, borderRadius, opacity },
      ]}
    />
  );
}

export function DealSkeleton() {
  return (
    <View style={styles.card}>
      <View style={styles.badge}>
        <SkeletonBlock width={90} height={14} />
      </View>
      <View style={styles.content}>
        <View style={styles.routeRow}>
          <SkeletonBlock width={48} height={28} borderRadius={4} />
          <SkeletonBlock width={60} height={8} borderRadius={4} />
          <SkeletonBlock width={48} height={28} borderRadius={4} />
        </View>
        <View style={styles.priceRow}>
          <SkeletonBlock width={100} height={32} borderRadius={6} />
          <SkeletonBlock width={56} height={28} borderRadius={8} />
        </View>
        <SkeletonBlock width={160} height={12} borderRadius={4} />
        <View style={styles.footer}>
          <SkeletonBlock width={60} height={22} borderRadius={6} />
          <SkeletonBlock width={80} height={16} borderRadius={4} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    marginHorizontal: 16,
    marginBottom: 12,
    overflow: "hidden",
  },
  badge: {
    padding: 12,
    paddingBottom: 6,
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
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
  },
  block: {
    backgroundColor: Colors.light.border,
  },
});
