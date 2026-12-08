import type { PrimateBgColor, PrimatePaletteId } from "./types.js";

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
