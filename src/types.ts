export const PRIMATE_SPECIES_IDS = [
  "gorilla",
  "orangutan",
  "chimpanzee",
  "bonobo",
  "mandrill",
  "proboscis",
  "macaque",
  "baboon",
  "gibbon",
  "colobus",
  "golden-tamarin",
  "emperor-tamarin",
  "capuchin",
  "marmoset",
  "howler",
  "uakari",
  "squirrel-monkey",
  "spider-monkey",
  "lemur",
  "tarsier",
] as const;

export type PrimateSpeciesId = (typeof PRIMATE_SPECIES_IDS)[number];

export const PRIMATE_PALETTE_IDS = [
  "natural",
  "golden",
  "frost",
  "midnight",
  "jungle",
  "berry",
] as const;

export type PrimatePaletteId = (typeof PRIMATE_PALETTE_IDS)[number];

export const PRIMATE_EYE_IDS = [
  "bright",
  "happy",
  "chill",
  "wink",
  "curious",
  "fierce",
  "starry",
  "sleepy",
  "wide",
  "sparkle",
] as const;

export type PrimateEyeId = (typeof PRIMATE_EYE_IDS)[number];

export const PRIMATE_MOUTH_IDS = [
  "smile",
  "grin",
  "open",
  "smirk",
  "surprised",
  "whistle",
  "cheeky",
  "calm",
  "fang",
  "kiss",
] as const;

export type PrimateMouthId = (typeof PRIMATE_MOUTH_IDS)[number];

export const PRIMATE_HEADWEAR_IDS = [
  "none",
  "crown",
  "leaf",
  "explorer",
  "beanie",
  "headphones",
  "bandana",
  "gradcap",
  "flower",
  "halo",
] as const;

export type PrimateHeadwearId = (typeof PRIMATE_HEADWEAR_IDS)[number];

export const PRIMATE_GLASSES_IDS = [
  "none",
  "round",
  "shades",
  "aviator",
  "monocle",
  "visor",
] as const;

export type PrimateGlassesId = (typeof PRIMATE_GLASSES_IDS)[number];

export const PRIMATE_ACCESSORY_IDS = [
  "none",
  "bowtie",
  "scarf",
  "banana-pin",
  "collar",
  "bandaid",
] as const;

export type PrimateAccessoryId = (typeof PRIMATE_ACCESSORY_IDS)[number];

export const PRIMATE_BG_COLORS = [
  "fef3c7",
  "e0f2fe",
  "dcfce7",
  "ffedd5",
  "ede9fe",
  "fce7f3",
  "ccfbf1",
  "fde68a",
  "dbeafe",
  "ffe4e6",
  "ecfccb",
  "f3e8ff",
] as const;

export type PrimateBgColor = (typeof PRIMATE_BG_COLORS)[number];

export const PRIMATE_BG_STYLES = ["spotlight", "solid", "canopy", "sunburst", "none"] as const;

export type PrimateBackgroundStyle = (typeof PRIMATE_BG_STYLES)[number];

export type PrimateConfig = {
  species: PrimateSpeciesId;
  palette: PrimatePaletteId;
  eyes: PrimateEyeId;
  mouth: PrimateMouthId;
  headwear: PrimateHeadwearId;
  glasses: PrimateGlassesId;
  accessory: PrimateAccessoryId;
  bgColor: PrimateBgColor | (string & {});
  bgStyle?: PrimateBackgroundStyle;
};

export type PrimateCreateOptions = Partial<Omit<PrimateConfig, "bgColor">> & {
  /** Background hex color (preset token, any valid 6-digit hex with or without `#`, or `"transparent"`). */
  bgColor?: PrimateBgColor | "transparent" | (string & {});
  /** Optional deterministic seed string; fills any omitted trait deterministically. */
  seed?: string;
  /** Optional explicit width/height attributes on the root <svg>. Defaults to scalable viewBox-only SVG. */
  size?: number;
  /** Accessible <title> inside the SVG. */
  title?: string;
  /** Horizontally mirrors the primate portrait. */
  flip?: boolean;
};

export type PrimateAvatarResult = {
  config: PrimateConfig;
  id: `pangen:v1:${string}`;
  svg: string;
  toSvg: () => string;
  toDataUri: () => string;
};

export type SpeciesColors = {
  fur: string;
  furDark: string;
  furLight: string;
  face: string;
  faceShadow: string;
  earInner: string;
  accent: string;
  accentAlt: string;
  nose: string;
  mane: string;
};

export type PrimateSpeciesMeta = {
  id: PrimateSpeciesId;
  labelEn: string;
  labelPt: string;
  group: "great-ape" | "old-world" | "new-world" | "prosimian";
  natural: SpeciesColors;
};

export type PrimatePreset = {
  id: `primate-${PrimateSpeciesId}`;
  labelEn: string;
  labelPt: string;
  shell: `#${PrimateBgColor}`;
  ring: string;
  config: PrimateConfig;
};
