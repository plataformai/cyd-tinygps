/* GENERATED FROM tokens.json -- DO NOT EDIT. Run scripts/build-tokens.mjs. */
// Portable design tokens (colors as hex). Web consumes the theme via
// src/index.css; mobile (Expo) and any other platform import this object so the
// whole product shares one source of truth.
export const tokens = {
  "color": {
    "light": {
      "background": "#F4F8F8",
      "foreground": "#152122",
      "border": "#D7E3E4",
      "card": "#FFFFFF",
      "cardForeground": "#152122",
      "popover": "#FFFFFF",
      "popoverForeground": "#152122",
      "primary": "#007C86",
      "primaryForeground": "#FFFFFF",
      "secondary": "#E8F0F1",
      "secondaryForeground": "#213638",
      "muted": "#E9F0F1",
      "mutedForeground": "#526466",
      "accent": "#D8F3F5",
      "accentForeground": "#163A3D",
      "destructive": "#B42318",
      "destructiveForeground": "#FFFFFF",
      "input": "#CCDADB",
      "ring": "#007C86",
      "chart1": "#007C86",
      "chart2": "#B46600",
      "chart3": "#426C78",
      "chart4": "#7454A1",
      "chart5": "#A53C5C",
      "sidebar": "#EEF4F5",
      "sidebarForeground": "#263638",
      "sidebarBorder": "#D7E3E4",
      "sidebarPrimary": "#007C86",
      "sidebarPrimaryForeground": "#FFFFFF",
      "sidebarAccent": "#D8F3F5",
      "sidebarAccentForeground": "#163A3D",
      "sidebarRing": "#007C86"
    },
    "dark": {
      "background": "#212021",
      "foreground": "#DEDEDE",
      "border": "#424242",
      "card": "#000000",
      "cardForeground": "#DEDEDE",
      "popover": "#080A0A",
      "popoverForeground": "#DEDEDE",
      "primary": "#28C1CC",
      "primaryForeground": "#071D1F",
      "secondary": "#252525",
      "secondaryForeground": "#DEDEDE",
      "muted": "#252525",
      "mutedForeground": "#9B9B9B",
      "accent": "#28C1CC",
      "accentForeground": "#071D1F",
      "destructive": "#7F1D1D",
      "destructiveForeground": "#FFE4E6",
      "input": "#3B4748",
      "ring": "#28C1CC",
      "chart1": "#28C1CC",
      "chart2": "#E49B45",
      "chart3": "#7CA3B0",
      "chart4": "#B49AE4",
      "chart5": "#E28CA6",
      "sidebar": "#171B1C",
      "sidebarForeground": "#E3E7E7",
      "sidebarBorder": "#364142",
      "sidebarPrimary": "#28C1CC",
      "sidebarPrimaryForeground": "#071D1F",
      "sidebarAccent": "#26393B",
      "sidebarAccentForeground": "#D0F6F7",
      "sidebarRing": "#28C1CC"
    }
  },
  "fontFamily": {
    "sans": [
      "Inter",
      "sans-serif"
    ],
    "serif": [
      "Georgia",
      "serif"
    ],
    "mono": [
      "Menlo",
      "monospace"
    ]
  },
  "radius": "1.125rem",
  "spacing": "0.25rem"
} as const;

export type Tokens = typeof tokens;
export default tokens;
