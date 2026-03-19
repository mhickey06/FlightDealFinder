import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";
import { useUser, type UserPrefs } from "@/contexts/UserContext";

const API_BASE = process.env.EXPO_PUBLIC_DOMAIN
  ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/api`
  : "/api";

const REGIONS = [
  { key: "domestic", label: "USA (Domestic)", icon: "flag" as const },
  { key: "europe", label: "Europe", icon: "map" as const },
  { key: "mexico_caribbean", label: "Mexico & Caribbean", icon: "sun" as const },
];

const BUDGET_PRESETS = [200, 300, 400, 500, 700];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, setUser, clearUser } = useUser();
  const [email, setEmail] = useState(user?.email ?? "");
  const [budget, setBudget] = useState(user?.maxBudget?.toString() ?? "500");
  const [regions, setRegions] = useState<string[]>(user?.regions ?? ["domestic"]);
  const [notifications, setNotifications] = useState(user?.notificationsEnabled ?? true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  useEffect(() => {
    if (user) {
      setEmail(user.email);
      setBudget(user.maxBudget.toString());
      setRegions(user.regions);
      setNotifications(user.notificationsEnabled);
    }
  }, [user]);

  const toggleRegion = (key: string) => {
    Haptics.selectionAsync();
    setRegions((prev) =>
      prev.includes(key) ? prev.filter((r) => r !== key) : [...prev, key]
    );
  };

  const handleSave = async () => {
    const bv = Number(budget);
    if (!email || isNaN(bv) || bv <= 0) {
      Alert.alert("Error", "Please enter a valid email and budget.");
      return;
    }
    if (regions.length === 0) {
      Alert.alert("Error", "Please select at least one region.");
      return;
    }

    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSaving(true);

    try {
      if (!user) {
        // Signup
        const res = await fetch(`${API_BASE}/users/signup`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, maxBudget: bv, regions, notificationsEnabled: notifications }),
        });

        if (res.status === 409) {
          // Already exists — load and update
          const patchRes = await fetch(`${API_BASE}/users/${encodeURIComponent(email)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ maxBudget: bv, regions, notificationsEnabled: notifications }),
          });
          const updated = await patchRes.json();
          setUser({ email: updated.email, maxBudget: updated.maxBudget, regions: updated.regions, notificationsEnabled: updated.notificationsEnabled });
        } else {
          const created = await res.json();
          if (!res.ok) throw new Error(created.error);
          setUser({ email: created.email, maxBudget: created.maxBudget, regions: created.regions, notificationsEnabled: created.notificationsEnabled });
        }
      } else {
        // Update
        const res = await fetch(`${API_BASE}/users/${encodeURIComponent(user.email)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ maxBudget: bv, regions, notificationsEnabled: notifications }),
        });
        const updated = await res.json();
        if (!res.ok) throw new Error(updated.error);
        setUser({ email: updated.email, maxBudget: updated.maxBudget, regions: updated.regions, notificationsEnabled: updated.notificationsEnabled });
      }

      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (e: any) {
      Alert.alert("Error", e.message ?? "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert("Remove Profile", "This will clear your local preferences.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: () => {
          clearUser();
          setEmail("");
          setBudget("500");
          setRegions(["domestic"]);
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={[styles.container, { paddingTop: topPad }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text style={styles.title}>{user ? "Your Profile" : "Get Deal Alerts"}</Text>
      <Text style={styles.subtitle}>
        {user
          ? "Manage your preferences for DEN flight deal alerts."
          : "Sign up once and we'll email you cheap flights from Denver."}
      </Text>

      {/* Email */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>EMAIL</Text>
        <View style={styles.card}>
          <View style={styles.inputRow}>
            <Feather name="mail" size={16} color={Colors.light.textSecondary} />
            <TextInput
              style={[styles.input, user && styles.inputDisabled]}
              value={email}
              onChangeText={setEmail}
              placeholder="you@email.com"
              placeholderTextColor={Colors.light.textTertiary}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!user}
            />
          </View>
        </View>
        {user && (
          <Text style={styles.hintText}>Email cannot be changed after signup.</Text>
        )}
      </View>

      {/* Budget */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>MAX BUDGET (ONE-WAY)</Text>
        <View style={styles.card}>
          <View style={styles.inputRow}>
            <Text style={styles.dollarSign}>$</Text>
            <TextInput
              style={styles.input}
              value={budget}
              onChangeText={setBudget}
              keyboardType="number-pad"
              placeholder="500"
              placeholderTextColor={Colors.light.textTertiary}
            />
          </View>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.presetRow}>
          {BUDGET_PRESETS.map((p) => (
            <Pressable
              key={p}
              onPress={() => { Haptics.selectionAsync(); setBudget(p.toString()); }}
              style={({ pressed }) => [
                styles.presetChip,
                budget === p.toString() && styles.presetChipSelected,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={[styles.presetText, budget === p.toString() && styles.presetTextSelected]}>
                ${p}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Regions */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>PREFERRED DESTINATIONS</Text>
        <View style={styles.card}>
          {REGIONS.map((r, i) => (
            <Pressable
              key={r.key}
              onPress={() => toggleRegion(r.key)}
              style={({ pressed }) => [
                styles.regionRow,
                i > 0 && styles.regionBorder,
                pressed && { backgroundColor: Colors.light.surfaceSecondary },
              ]}
            >
              <View style={styles.regionLeft}>
                <View style={[styles.regionIcon, regions.includes(r.key) && styles.regionIconSelected]}>
                  <Feather name={r.icon} size={14} color={regions.includes(r.key) ? "#fff" : Colors.light.textSecondary} />
                </View>
                <Text style={styles.regionLabel}>{r.label}</Text>
              </View>
              <View style={[styles.checkbox, regions.includes(r.key) && styles.checkboxSelected]}>
                {regions.includes(r.key) && <Feather name="check" size={12} color="#fff" />}
              </View>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Notifications */}
      <View style={styles.section}>
        <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchLeft}>
              <Feather name="mail" size={16} color={Colors.light.textSecondary} />
              <View>
                <Text style={styles.switchTitle}>Email Digest</Text>
                <Text style={styles.switchSub}>Receive daily deal summaries</Text>
              </View>
            </View>
            <Switch
              value={notifications}
              onValueChange={(v) => { Haptics.selectionAsync(); setNotifications(v); }}
              trackColor={{ false: Colors.light.border, true: Colors.light.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>
      </View>

      {/* Save button */}
      <Pressable
        onPress={handleSave}
        disabled={saving}
        style={({ pressed }) => [styles.saveButton, (pressed || saving) && styles.saveButtonPressed]}
      >
        {saved ? (
          <>
            <Feather name="check-circle" size={16} color="#fff" />
            <Text style={styles.saveButtonText}>Saved!</Text>
          </>
        ) : (
          <>
            <Feather name={user ? "save" : "bell"} size={16} color="#fff" />
            <Text style={styles.saveButtonText}>{saving ? "Saving..." : user ? "Save Preferences" : "Start Getting Deals"}</Text>
          </>
        )}
      </Pressable>

      {user && (
        <Pressable onPress={handleSignOut} style={styles.signOutButton}>
          <Text style={styles.signOutText}>Remove Profile</Text>
        </Pressable>
      )}

      <View style={{ height: Platform.OS === "web" ? 34 : 0 }} />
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
    gap: 16,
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
    gap: 6,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textTertiary,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    paddingLeft: 4,
  },
  card: {
    backgroundColor: Colors.light.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.light.border,
    overflow: "hidden",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dollarSign: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
  },
  inputDisabled: {
    color: Colors.light.textSecondary,
  },
  hintText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textTertiary,
    paddingLeft: 4,
  },
  presetRow: {
    gap: 8,
    paddingHorizontal: 2,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.light.surfaceSecondary,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  presetChipSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  presetText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  presetTextSelected: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
  },
  regionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  regionBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.light.borderLight,
  },
  regionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  regionIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: Colors.light.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  regionIconSelected: {
    backgroundColor: Colors.light.primary,
  },
  regionLabel: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    color: Colors.light.text,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxSelected: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  switchLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  switchTitle: {
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  switchSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginTop: 1,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.light.primary,
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 4,
  },
  saveButtonPressed: {
    opacity: 0.85,
  },
  saveButtonText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  signOutButton: {
    alignItems: "center",
    paddingVertical: 12,
  },
  signOutText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: Colors.light.insane,
  },
});
