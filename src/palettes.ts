import type { PrimatePaletteId, SpeciesColors } from "./types.js";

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
  id: string;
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

const OVERRIDE_PALETTES: Record<Exclude<PrimatePaletteId, "natural">, SpeciesColors> = {
  golden: {
    fur: "#d97706",
    furDark: "#92400e",
    furLight: "#fbbf24",
    face: "#fde68a",
    faceShadow: "#eab308",
    earInner: "#f59e0b",
    accent: "#fef08a",
    accentAlt: "#b45309",
    nose: "#78350f",
    mane: "#f59e0b",
  },
  frost: {
    fur: "#94a3b8",
    furDark: "#475569",
    furLight: "#e2e8f0",
    face: "#f1f5f9",
    faceShadow: "#cbd5e1",
    earInner: "#fda4af",
    accent: "#38bdf8",
    accentAlt: "#e0f2fe",
    nose: "#334155",
    mane: "#f8fafc",
  },
  midnight: {
    fur: "#312e81",
    furDark: "#1e1b4b",
    furLight: "#6366f1",
    face: "#c7d2fe",
    faceShadow: "#818cf8",
    earInner: "#a5b4fc",
    accent: "#38bdf8",
    accentAlt: "#f472b6",
    nose: "#1e1b4b",
    mane: "#4338ca",
  },
  jungle: {
    fur: "#15803d",
    furDark: "#14532d",
    furLight: "#4ade80",
    face: "#dcfce7",
    faceShadow: "#86efac",
    earInner: "#bbf7d0",
    accent: "#facc15",
    accentAlt: "#059669",
    nose: "#14532d",
    mane: "#22c55e",
  },
  berry: {
    fur: "#9d174d",
    furDark: "#500724",
    furLight: "#f472b6",
    face: "#fce7f3",
    faceShadow: "#f9a8d4",
    earInner: "#fbcfe8",
    accent: "#fbbf24",
    accentAlt: "#ec4899",
    nose: "#831843",
    mane: "#db2777",
  },
};

export function resolveSpeciesColors(
  natural: SpeciesColors,
  palette: PrimatePaletteId,
): SpeciesColors {
  if (palette === "natural") {
    return natural;
  }
  return OVERRIDE_PALETTES[palette];
}
