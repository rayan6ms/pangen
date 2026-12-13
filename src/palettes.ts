import type { PrimatePaletteId, SpeciesColors } from "./types.js";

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
    accentBright: "#fff",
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

const HEX_COLOR_RE = /^[0-9a-f]{6}$/i;

/** WCAG 2.1 relative luminance in [0, 1] for a `#rrggbb`, `#rgb`, `rrggbb`, or `rgb` hex color. */
export function hexLuminance(hex: string): number {
  if (typeof hex !== "string") return 0.5;
  const trimmed = hex.trim();
  let clean = trimmed.startsWith("#") ? trimmed.slice(1) : trimmed;
  if (clean.length === 3) {
    clean = clean[0]! + clean[0]! + clean[1]! + clean[1]! + clean[2]! + clean[2]!;
  }
  if (!HEX_COLOR_RE.test(clean)) return 0.5;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

/** Returns true when light strokes (`#f8fafc`) provide better contrast than dark ink (`#1c171a`). */
export function isDarkColor(hex: string): boolean {
  return hexLuminance(hex) < 0.22;
}

const RESOLVED_COLOR_CACHE = /*#__PURE__*/ new WeakMap<
  SpeciesColors,
  Partial<Record<PrimatePaletteId, SpeciesColors>>
>();

/**
 * Resolves colors for a species under a palette while preserving each species'
 * natural luminance contrast roles (e.g., Lemur dark eye patches on bright face,
 * Gibbon bright face ring around dark face, Colobus/Marmoset bright tufts).
 */
export function resolveSpeciesColors(
  natural: SpeciesColors,
  palette: PrimatePaletteId,
): SpeciesColors {
  const safePalette: PrimatePaletteId =
    palette === "natural" || !Object.hasOwn(SEMANTIC_THEMES, palette) ? "natural" : palette;
  const isObj = typeof natural === "object" && natural !== null;
  const cacheable = isObj && Object.isFrozen(natural);

  let perSpecies = cacheable ? RESOLVED_COLOR_CACHE.get(natural) : undefined;
  const cached = perSpecies?.[safePalette];
  if (cached) return cached;

  let resolved: SpeciesColors;
  if (safePalette === "natural") {
    resolved = cacheable
      ? natural
      : (Object.freeze({ ...(isObj ? natural : {}) }) as SpeciesColors);
  } else {
    const theme = SEMANTIC_THEMES[safePalette];
    const naturalFaceDark = hexLuminance(natural?.face) < 0.26;
    const naturalAccentLum = hexLuminance(natural?.accent);
    const naturalManeBright = hexLuminance(natural?.mane) > 0.65;
    const naturalNoseLight = hexLuminance(natural?.nose) > 0.22;

    const accent =
      naturalAccentLum > 0.65
        ? theme.accentBright
        : naturalAccentLum < 0.12
          ? theme.accentDark
          : theme.accentVivid;

    resolved = Object.freeze({
      fur: theme.fur,
      furDark: theme.furDark,
      furLight: theme.furLight,
      face: naturalFaceDark ? theme.faceDark : theme.faceLight,
      faceShadow: naturalFaceDark ? theme.faceShadowDark : theme.faceShadowLight,
      earInner: theme.earInner,
      accent,
      accentAlt: theme.accentVividAlt,
      nose: naturalNoseLight ? theme.faceShadowLight : theme.nose,
      mane: naturalManeBright ? theme.maneBright : theme.maneRich,
    });
  }

  if (cacheable) {
    if (!perSpecies) {
      perSpecies = {};
      RESOLVED_COLOR_CACHE.set(natural, perSpecies);
    }
    perSpecies[safePalette] = resolved;
  }
  return resolved;
}
