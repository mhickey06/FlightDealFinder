import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useUser } from "@/contexts/UserContext";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

export default function AlertsScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useUser();
  const [testEmail, setTestEmail] = useState(user?.email ?? "");
  const [sending, setSending] = useState(false);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleTestEmail = async () => {
    if (!testEmail) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSending(true);
    try {
      const res = await fetch(`${API_BASE}/deals/test-email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: testEmail }),
      });
      const data = await res.json();
      Alert.alert("Done", data.message ?? "Test email sent!");
    } catch {
      Alert.alert("Error", "Could not send test email.");
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPad }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.title}>Deal Alerts</Text>
      <Text style={styles.subtitle}>Stay notified when cheap flights from DEN go live.</Text>

      {/* How it works */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How It Works</Text>
        <View style={styles.card}>
          {[
            { icon: "search", title: "We scan twice daily", desc: "Our engine checks flights from Denver every 12 hours." },
            { icon: "filter", title: "Rule-based scoring", desc: "Deals are ranked Good, Great, or Insane based on savings vs. average prices." },
            { icon: "mail", title: "Email digest", desc: "You get a daily email with the best deals matching your budget & regions." },
          ].map((step, i) => (
            <View key={i} style={[styles.step, i > 0 && styles.stepBorder]}>
              <View style={styles.stepIcon}>
                <Feather name={step.icon as any} size={18} color={Colors.light.primary} />
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDesc}>{step.desc}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      {/* Baselines */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Baseline Prices from DEN</Text>
        <View style={styles.card}>
          {[
            { dest: "New York (JFK)", price: "$250" },
            { dest: "Los Angeles (LAX)", price: "$200" },
            { dest: "Chicago (ORD)", price: "$180" },
            { dest: "Miami (MIA)", price: "$300" },
            { dest: "Cancún (CUN)", price: "$400" },
            { dest: "London (LHR)", price: "$900" },
            { dest: "Paris (CDG)", price: "$850" },
          ].map((row, i) => (
            <View key={i} style={[styles.baselineRow, i > 0 && styles.baselineBorder]}>
              <Text style={styles.baselineDest}>{row.dest}</Text>
              <Text style={styles.baselinePrice}>{row.price}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Test email */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Test Your Email Digest</Text>
        <View style={styles.card}>
          <Text style={styles.cardDesc}>Send yourself a preview of what the daily digest looks like.</Text>
          <TextInput
            style={styles.input}
            value={testEmail}
            onChangeText={setTestEmail}
            placeholder="your@email.com"
            placeholderTextColor={Colors.light.textTertiary}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Pressable
            onPress={handleTestEmail}
            disabled={sending || !testEmail}
            style={({ pressed }) => [
              styles.sendButton,
              (pressed || sending || !testEmail) && styles.sendButtonDisabled,
            ]}
          >
            <Feather name="send" size={14} color="#fff" />
            <Text style={styles.sendButtonText}>{sending ? "Sending..." : "Send Test Email"}</Text>
          </Pressable>
        </View>
      </View>

      {!user && (
        <View style={styles.signupCta}>
          <Feather name="bell-off" size={20} color={Colors.light.textSecondary} />
          <Text style={styles.ctaText}>Sign up to receive deal alerts to your inbox.</Text>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push("/settings");
            }}
            style={styles.ctaButton}
          >
            <Text style={styles.ctaButtonText}>Get Alerts</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
    gap: 20,
  },
  title: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
    letterSpacing: -0.4,
    marginTop: 6,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    lineHeight: 20,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
    overflow: "hidden",
  },
  step: {
    flexDirection: "row",
    padding: 14,
    gap: 12,
    alignItems: "flex-start",
  },
  stepBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.borderLight,
  },
  stepIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.light.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  stepContent: {
    flex: 1,
    gap: 2,
  },
  stepTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.text,
  },
  stepDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    lineHeight: 18,
  },
  baselineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  baselineBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.borderLight,
  },
  baselineDest: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
  },
  baselinePrice: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
  },
  cardDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    padding: 14,
    paddingBottom: 8,
  },
  input: {
    marginHorizontal: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
    backgroundColor: Colors.light.background,
  },
  sendButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    margin: 14,
    marginTop: 0,
    backgroundColor: Colors.light.primary,
    borderRadius: 10,
    paddingVertical: 12,
  },
  sendButtonDisabled: {
    opacity: 0.6,
  },
  sendButtonText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  signupCta: {
    backgroundColor: Colors.light.surface,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  ctaText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    textAlign: "center",
  },
  ctaButton: {
    backgroundColor: Colors.light.primary,
    borderRadius: 10,
    paddingHorizontal: 24,
    paddingVertical: 10,
    marginTop: 4,
  },
  ctaButtonText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
});
