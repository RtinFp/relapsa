import { Brand, Palette } from "./theme";

export default {
  light: {
    text: Brand.ink,
    background: Brand.ivory,
    tint: Brand.ink,
    tabIconDefault: "#7E7D75",
    tabIconSelected: Brand.ink,
  },
  dark: {
    text: Palette.text,
    background: Palette.bg,
    tint: Palette.citron,
    tabIconDefault: Palette.textMuted,
    tabIconSelected: Palette.citron,
  },
};
