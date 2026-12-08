import type { PrimateBgColor, PrimatePaletteId } from "./types.js";

export type PaletteOptionMeta = {
  id: PrimatePaletteId;
  labelEn: string;
  labelPt: string;
  swatch: string;
};

export type BgOptionMeta = {
  id: PrimateBgColor;
  labelEn: string;
  labelPt: string;
  tone: "light" | "dark";
};

export const PRIMATE_PALETTE_OPTIONS: readonly PaletteOptionMeta[] = [
  { id: "natural", labelEn: "Natural", labelPt: "Natural", swatch: "#8b5a2b" },
  { id: "golden", labelEn: "Sunlit Gold", labelPt: "Dourado", swatch: "#e59a24" },
  { id: "frost", labelEn: "Arctic Frost", labelPt: "Ártico", swatch: "#cbd5e1" },
  { id: "midnight", labelEn: "Midnight", labelPt: "Noturno", swatch: "#312e81" },
  { id: "jungle", labelEn: "Emerald", labelPt: "Selva", swatch: "#15803d" },
  { id: "berry", labelEn: "Tropical Berry", labelPt: "Açaí", swatch: "#be185d" },
] as const;

export const PRIMATE_BG_OPTIONS: readonly BgOptionMeta[] = [
  { id: "fef3c7", labelEn: "Sunbeam", labelPt: "Sol", tone: "light" },
  { id: "e0f2fe", labelEn: "Sky", labelPt: "Céu", tone: "light" },
  { id: "dcfce7", labelEn: "Canopy", labelPt: "Mata", tone: "light" },
  { id: "ffedd5", labelEn: "Papaya", labelPt: "Papaia", tone: "light" },
  { id: "ede9fe", labelEn: "Orchid", labelPt: "Orquídea", tone: "light" },
  { id: "fce7f3", labelEn: "Hibiscus", labelPt: "Hibisco", tone: "light" },
  { id: "ccfbf1", labelEn: "Lagoon", labelPt: "Lagoa", tone: "light" },
  { id: "fde68a", labelEn: "Banana", labelPt: "Banana", tone: "light" },
  { id: "dbeafe", labelEn: "River", labelPt: "Rio", tone: "light" },
  { id: "ffe4e6", labelEn: "Guava", labelPt: "Goiaba", tone: "light" },
  { id: "ecfccb", labelEn: "Lime", labelPt: "Lima", tone: "light" },
  { id: "f3e8ff", labelEn: "Lilac", labelPt: "Lilás", tone: "light" },
  { id: "1e293b", labelEn: "Slate", labelPt: "Ardósia", tone: "dark" },
  { id: "1e1b4b", labelEn: "Nightfall", labelPt: "Noite", tone: "dark" },
  { id: "14532d", labelEn: "Deep Forest", labelPt: "Floresta", tone: "dark" },
  { id: "3b0764", labelEn: "Plum", labelPt: "Ameixa", tone: "dark" },
  { id: "292524", labelEn: "Espresso", labelPt: "Café", tone: "dark" },
  { id: "0c4a6e", labelEn: "Abyss", labelPt: "Abismo", tone: "dark" },
] as const;
