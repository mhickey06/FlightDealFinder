const Colors = {
  light: {
    primary: "#1A56DB",
    primaryLight: "#EBF0FF",
    accent: "#FF6B35",
    background: "#F7F8FC",
    surface: "#FFFFFF",
    surfaceSecondary: "#F0F2F8",
    text: "#0D1117",
    textSecondary: "#6B7280",
    textTertiary: "#9CA3AF",
    border: "#E5E7EB",
    borderLight: "#F3F4F6",
    tint: "#1A56DB",
    tabIconDefault: "#9CA3AF",
    tabIconSelected: "#1A56DB",
    // Deal score colors
    insane: "#DC2626",
    great: "#D97706",
    good: "#059669",
    insaneLight: "#FEF2F2",
    greatLight: "#FFFBEB",
    goodLight: "#ECFDF5",
    // Tags
    tagDomestic: "#EFF6FF",
    tagDomesticText: "#1D4ED8",
    tagEurope: "#FDF4FF",
    tagEuropeText: "#7C3AED",
    tagMexico: "#FFF7ED",
    tagMexicoText: "#C2410C",
  },
};

export default Colors;
export type ColorScheme = typeof Colors.light;
