// ── Read Buddy warm cozy palette ─────────────────────────────────────────────

export const Colors = {
  cream: "#FFF8F0",
  deepBrown: "#3D2B1F",
  warmAmber: "#D4A574",
  forestGreen: "#2D5016",
  softGold: "#C9A96E",

  // Extended
  lightAmber: "#F5DEB3",
  darkAmber: "#8B6914",
  lightCream: "#FFFCF8",
  midBrown: "#6B4423",
  paleGreen: "#8FAF7E",
  accentRed: "#C0392B",
  accentBlue: "#2980B9",

  // Semantic
  background: "#FFF8F0",
  surface: "#FFFCF8",
  border: "#E8D5B7",
  text: "#3D2B1F",
  textSecondary: "#7A5C40",
  textMuted: "#B8966E",
  success: "#2D5016",
  warning: "#D4A574",
  error: "#C0392B",

  // Tab bar
  tabActive: "#3D2B1F",
  tabInactive: "#B8966E",
  tabBackground: "#FFF8F0",
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Radius = {
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

export const Typography = {
  displayXL: { fontSize: 48, fontWeight: "800" as const, letterSpacing: -1 },
  displayL: { fontSize: 36, fontWeight: "800" as const, letterSpacing: -0.5 },
  displayM: { fontSize: 28, fontWeight: "700" as const },
  title: { fontSize: 22, fontWeight: "700" as const },
  subtitle: { fontSize: 18, fontWeight: "600" as const },
  body: { fontSize: 16, fontWeight: "400" as const },
  bodyMed: { fontSize: 16, fontWeight: "500" as const },
  caption: { fontSize: 13, fontWeight: "400" as const },
  captionBold: { fontSize: 13, fontWeight: "600" as const },
  micro: { fontSize: 11, fontWeight: "500" as const },
} as const;
