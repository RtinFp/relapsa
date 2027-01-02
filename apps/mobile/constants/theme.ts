/**
 * Relapsa brand tokens derived from claude-handout/Relapsa-Branding/04-Colour/relapsa.json
 * and Start-here.html usage rules.
 *
 * Usage rules:
 * - Dark mode: Ink (#0C0D0A) canvas, Citron (#E4F63E) accents, Ivory (#F5F2E9) copy.
 * - Light mode: Ivory (#F5F2E9) canvas, all-ink logo, Ink text on Ivory and Citron.
 *   Never render Citron body text on Ivory.
 * - Relapsa-Logotype font is strictly reserved for the English word "Relapsa".
 */

export const Brand = {
  ink: "#0C0D0A",
  citron: "#E4F63E",
  ivory: "#F5F2E9",
  black: "#000000",
  white: "#FFFFFF",
} as const;

export type ThemePalette = {
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;

  text: string;
  textSecondary: string;
  textMuted: string;
  textOnCitron: string;

  citron: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;

  barIn: string;
  barOut: string;

  positive: string;
  positiveSoft: string;
  positiveBorder: string;
  warning: string;
  warningSoft: string;
  warningBorder: string;
  danger: string;
  dangerSoft: string;
  dangerBorder: string;
  info: string;
  infoSoft: string;

  overlay: string;
};

export const DarkPalette: ThemePalette = {
  bg: Brand.ink,
  surface: "#151712",
  surfaceElevated: "#1C1F18",
  surfaceMuted: "#11130F",
  border: "#262921",
  borderStrong: "#383C31",

  text: Brand.ivory,
  textSecondary: "#B2B0A6",
  textMuted: "#7E7D75",
  textOnCitron: Brand.ink,

  citron: Brand.citron,
  accentText: Brand.citron,
  accentBg: "rgba(228, 246, 62, 0.14)",
  accentBorder: "rgba(228, 246, 62, 0.38)",

  barIn: Brand.ivory,
  barOut: Brand.citron,

  positive: "#8BE28B",
  positiveSoft: "rgba(139, 226, 139, 0.14)",
  positiveBorder: "rgba(139, 226, 139, 0.35)",
  warning: "#F2B950",
  warningSoft: "rgba(242, 185, 80, 0.14)",
  warningBorder: "rgba(242, 185, 80, 0.36)",
  danger: "#F26D5B",
  dangerSoft: "rgba(242, 109, 91, 0.15)",
  dangerBorder: "rgba(242, 109, 91, 0.42)",
  info: "#7EC8E3",
  infoSoft: "rgba(126, 200, 227, 0.14)",

  overlay: "rgba(0, 0, 0, 0.74)",
};

export const LightPalette: ThemePalette = {
  bg: Brand.ivory,
  surface: "#FFFDF7",
  surfaceElevated: "#F9F6EC",
  surfaceMuted: "#ECE8DA",
  border: "#DDD8C8",
  borderStrong: "#C4BEB0",

  text: Brand.ink,
  textSecondary: "#4B4D45",
  textMuted: "#75776D",
  textOnCitron: Brand.ink,

  citron: Brand.citron,
  // Per Start-here.html: never put Citron text on Ivory — use Ink for readable accents
  accentText: Brand.ink,
  accentBg: "rgba(228, 246, 62, 0.42)",
  accentBorder: "rgba(12, 13, 10, 0.18)",

  barIn: Brand.ink,
  barOut: "#9DB20C",

  positive: "#1F7A3E",
  positiveSoft: "rgba(31, 122, 62, 0.11)",
  positiveBorder: "rgba(31, 122, 62, 0.28)",
  warning: "#9A6200",
  warningSoft: "rgba(242, 185, 80, 0.24)",
  warningBorder: "rgba(154, 98, 0, 0.30)",
  danger: "#C93B2B",
  dangerSoft: "rgba(201, 59, 43, 0.10)",
  dangerBorder: "rgba(201, 59, 43, 0.30)",
  info: "#1E6F9F",
  infoSoft: "rgba(30, 111, 159, 0.12)",

  overlay: "rgba(12, 13, 10, 0.56)",
};

// Backwards-compatible default reference
export const Palette = DarkPalette;

export const Spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  xxl: 40,
} as const;

export const Radii = {
  sm: 10,
  md: 16,
  lg: 22,
  pill: 999,
} as const;

export const Fonts = {
  regular: "Vazirmatn_400Regular",
  medium: "Vazirmatn_500Medium",
  semibold: "Vazirmatn_600SemiBold",
  bold: "Vazirmatn_700Bold",
  extrabold: "Vazirmatn_800ExtraBold",
  logotype: "RelapsaLogotype",
} as const;

export const Layout = {
  maxContentWidth: 540,
} as const;
