import type { PrimateBgColor, PrimatePaletteId, SpeciesColors } from "./types.js";

export type PaletteOptionMeta = {
  id: PrimatePaletteId;
  labelEn: string;
  labelPt: string;
  swatch: string;
};

export const PRIMATE_PALETTE_OPTIONS: readonly PaletteOptionMeta[] = [
  { id: "natural", labelEn: "Natural", labelPt: "Natural", swatch: "#8b5a2b" },
  { id: "golden", labelEn: "Sunlit Gold", labelPt: "Dourado", swatch: "#e59a24" },
  { id: "frost", labelEn: "Arctic Frost", labelPt: "Ártico", swatch: "#cbd5e1" },
  { id: "midnight", labelEn: "Midnight", labelPt: "Noturno", swatch: "#312e81" },
  { id: "jungle", labelEn: "Emerald", labelPt: "Selva", swatch: "#15803d" },
  { id: "berry", labelEn: "Tropical Berry", labelPt: "Açaí", swatch: "#be185d" },
] as const;

export const PRIMATE_BG_OPTIONS: ReadonlyArray<{
  id: PrimateBgColor;
  labelEn: string;
  labelPt: string;
}> = [
  { id: "fef3c7", labelEn: "Sunbeam", labelPt: "Sol" },
  { id: "e0f2fe", labelEn: "Sky", labelPt: "Céu" },
  { id: "dcfce7", labelEn: "Canopy", labelPt: "Mata" },
  { id: "ffedd5", labelEn: "Papaya", labelPt: "Papaia" },
  { id: "ede9fe", labelEn: "Orchid", labelPt: "Orquídea" },
  { id: "fce7f3", labelEn: "Hibiscus", labelPt: "Hibisco" },
  { id: "ccfbf1", labelEn: "Lagoon", labelPt: "Lagoa" },
  { id: "fde68a", labelEn: "Banana", labelPt: "Banana" },
  { id: "dbeafe", labelEn: "River", labelPt: "Rio" },
  { id: "ffe4e6", labelEn: "Guava", labelPt: "Goiaba" },
  { id: "ecfccb", labelEn: "Lime", labelPt: "Lima" },
  { id: "f3e8ff", labelEn: "Lilac", labelPt: "Lilás" },
];

type SemanticTheme = {
  fur: string;
  furDark: string;
  furLight: string;
  faceLight: string;
  faceShadowLight: string;
  faceDark: string;
  faceShadowDark: string;
  earInner: string;
  accentBright: string;
  accentDark: string;
  accentVivid: string;
  accentVividAlt: string;
  nose: string;
  maneBright: string;
  maneRich: string;
};

const SEMANTIC_THEMES: Record<Exclude<PrimatePaletteId, "natural">, SemanticTheme> = {
  golden: {
    fur: "#c26d0a",
    furDark: "#78350f",
    furLight: "#fbbf24",
    faceLight: "#fef3c7",
    faceShadowLight: "#f59e0b",
    faceDark: "#693812",
    faceShadowDark: "#4a250a",
    earInner: "#f59e0b",
    accentBright: "#fffbeb",
    accentDark: "#3b1d07",
    accentVivid: "#f59e0b",
    accentVividAlt: "#dc2626",
    nose: "#451a03",
    maneBright: "#fef08a",
    maneRich: "#f59e0b",
  },
  frost: {
    fur: "#64748b",
    furDark: "#334155",
    furLight: "#cbd5e1",
    faceLight: "#f8fafc",
    faceShadowLight: "#cbd5e1",
    faceDark: "#334155",
    faceShadowDark: "#1e293b",
    earInner: "#fda4af",
    accentBright: "#ffffff",
    accentDark: "#1e293b",
    accentVivid: "#0284c7",
    accentVividAlt: "#e11d48",
    nose: "#1e293b",
    maneBright: "#f8fafc",
    maneRich: "#94a3b8",
  },
  midnight: {
    fur: "#312e81",
    furDark: "#1e1b4b",
    furLight: "#6366f1",
    faceLight: "#e0e7ff",
    faceShadowLight: "#a5b4fc",
    faceDark: "#27235c",
    faceShadowDark: "#1a1742",
    earInner: "#a5b4fc",
    accentBright: "#eef2ff",
    accentDark: "#141133",
    accentVivid: "#38bdf8",
    accentVividAlt: "#f472b6",
    nose: "#141133",
    maneBright: "#c7d2fe",
    maneRich: "#4338ca",
  },
  jungle: {
    fur: "#15803d",
    furDark: "#14532d",
    furLight: "#4ade80",
    faceLight: "#ecfdf5",
    faceShadowLight: "#86efac",
    faceDark: "#164e33",
    faceShadowDark: "#0f3824",
    earInner: "#86efac",
    accentBright: "#f0fdf4",
    accentDark: "#0a2e1a",
    accentVivid: "#eab308",
    accentVividAlt: "#ef4444",
    nose: "#0f3824",
    maneBright: "#bbf7d0",
    maneRich: "#22c55e",
  },
  berry: {
    fur: "#9d174d",
    furDark: "#500724",
    furLight: "#f472b6",
    faceLight: "#fdf2f8",
    faceShadowLight: "#f9a8d4",
    faceDark: "#5c1130",
    faceShadowDark: "#3d0a1f",
    earInner: "#f9a8d4",
    accentBright: "#fff1f2",
    accentDark: "#36071a",
    accentVivid: "#f59e0b",
    accentVividAlt: "#38bdf8",
    nose: "#3d0a1f",
    maneBright: "#fbcfe8",
    maneRich: "#db2777",
  },
};

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2.1 relative luminance in [0, 1] for a `#rrggbb` or `rrggbb` hex color. */
export function hexLuminance(hex: string): number {
  const clean = hex.startsWith("#") ? hex.slice(1) : hex;
  if (clean.length !== 6) return 0.5;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return 0.5;
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

/** Returns true when light strokes (`#f8fafc`) provide better contrast than dark ink (`#1c171a`). */
export function isDarkColor(hex: string): boolean {
  return hexLuminance(hex) < 0.22;
}

/**
 * Resolves colors for a species under a palette while preserving each species'
 * natural luminance contrast roles (e.g., Lemur dark eye patches on bright face,
 * Gibbon bright face ring around dark face, Colobus/Marmoset bright tufts).
 */
export function resolveSpeciesColors(
  natural: SpeciesColors,
  palette: PrimatePaletteId,
): SpeciesColors {
  if (palette === "natural") {
    return natural;
  }

  const theme = SEMANTIC_THEMES[palette];
  const naturalFaceDark = hexLuminance(natural.face) < 0.26;
  const naturalAccentLum = hexLuminance(natural.accent);
  const naturalManeBright = hexLuminance(natural.mane) > 0.65;

  const accent =
    naturalAccentLum > 0.65
      ? theme.accentBright
      : naturalAccentLum < 0.12
        ? theme.accentDark
        : theme.accentVivid;

  return {
    fur: theme.fur,
    furDark: theme.furDark,
    furLight: theme.furLight,
    face: naturalFaceDark ? theme.faceDark : theme.faceLight,
    faceShadow: naturalFaceDark ? theme.faceShadowDark : theme.faceShadowLight,
    earInner: theme.earInner,
    accent,
    accentAlt: theme.accentVividAlt,
    nose: theme.nose,
    mane: naturalManeBright ? theme.maneBright : theme.maneRich,
  };
}
