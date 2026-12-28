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

export const PRIMATE_EARLESS_SPECIES = ["orangutan", "golden-tamarin", "marmoset"] as const;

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
  "heart",
  "dizzy",
  "side-eye",
  "tears",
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
  "bubblegum",
  "cat-smile",
  "banana-bite",
  "yawn",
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
  "cap",
  "beret",
  "wizard",
  "party-hat",
] as const;

export type PrimateHeadwearId = (typeof PRIMATE_HEADWEAR_IDS)[number];

export const PRIMATE_GLASSES_IDS = [
  "none",
  "round",
  "shades",
  "aviator",
  "monocle",
  "visor",
  "heart",
  "pixel",
] as const;

export type PrimateGlassesId = (typeof PRIMATE_GLASSES_IDS)[number];

export const PRIMATE_ACCESSORY_IDS = [
  "none",
  "bowtie",
  "scarf",
  "banana-pin",
  "collar",
  "bandaid",
  "gold-chain",
  "lei",
] as const;

export type PrimateAccessoryId = (typeof PRIMATE_ACCESSORY_IDS)[number];

export const PRIMATE_OUTFIT_IDS = [
  "none",
  "hoodie",
  "tuxedo",
  "hawaiian",
  "sweater",
  "space-suit",
  "jersey",
] as const;

export type PrimateOutfitId = (typeof PRIMATE_OUTFIT_IDS)[number];

export const PRIMATE_EARRING_IDS = [
  "none",
  "gold-hoop",
  "double-hoop",
  "star-drop",
  "pearl",
  "lightning",
] as const;

export type PrimateEarringId = (typeof PRIMATE_EARRING_IDS)[number];

export const PRIMATE_FACE_DETAIL_IDS = [
  "none",
  "blush",
  "freckles",
  "scar",
  "star-sticker",
  "sweat-drop",
  "war-paint",
] as const;

export type PrimateFaceDetailId = (typeof PRIMATE_FACE_DETAIL_IDS)[number];

export const PRIMATE_BG_COLORS = [
  // Light pastel tones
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
  // Dark / rich tones
  "1e293b",
  "1e1b4b",
  "14532d",
  "3b0764",
  "292524",
  "0c4a6e",
] as const;

export type PrimateBgColor = (typeof PRIMATE_BG_COLORS)[number];

export const PRIMATE_BG_STYLES = [
  "spotlight",
  "solid",
  "canopy",
  "sunburst",
  "rings",
  "dots",
  "stripes",
  "none",
] as const;

export type PrimateBackgroundStyle = (typeof PRIMATE_BG_STYLES)[number];

export const PRIMATE_SHAPES = ["square", "rounded", "circle"] as const;

export type PrimateShape = (typeof PRIMATE_SHAPES)[number];

export const PRIMATE_CLIP_MODES = ["css", "defs"] as const;

export type PrimateClipMode = (typeof PRIMATE_CLIP_MODES)[number];

export const PRIMATE_GROUPS = ["great-ape", "old-world", "new-world", "prosimian"] as const;

export type PrimateGroup = (typeof PRIMATE_GROUPS)[number];

export type PrimateBorderOption =
  | string
  | {
      /** 6-digit hex color (with or without `#`). */
      color: string;
      /** Stroke width in viewBox units (clamped to `[1, 24]`, default `8`). */
      width?: number | undefined;
    };

export const PRIMATE_SEED_VERSIONS = { curated: 2, unrestricted: 1 } as const;

export type SeedOptions = {
  mode?: keyof typeof PRIMATE_SEED_VERSIONS | undefined;
  /** Restrict species selection to a subset of species IDs. */
  species?: readonly PrimateSpeciesId[] | undefined;
  /** Exclude species IDs already assigned (useful for incremental room/lobby joins). */
  excludeSpecies?: readonly PrimateSpeciesId[] | undefined;
  /** Restrict species selection to one or more taxonomic groups. */
  groups?: readonly PrimateGroup[] | undefined;
  /** Restrict palettes to a subset of palette IDs. */
  palettes?: readonly PrimatePaletteId[] | undefined;
  /** Probability in [0, 1] of choosing `"natural"` palette when available (default `0.72`). */
  naturalWeight?: number | undefined;
  /** Headwear chance; 0 disables, 1 requests it subject to fit. Unrestricted default: 0.45. */
  headwearChance?: number | undefined;
  /** Glasses chance; 0 disables, 1 requests it subject to fit. Unrestricted default: 0.28. */
  glassesChance?: number | undefined;
  /** Accessory chance; 0 disables, 1 requests it subject to fit. Unrestricted default: 0.35. */
  accessoryChance?: number | undefined;
  /** Outfit chance subject to fit. Unrestricted default: 0. */
  outfitChance?: number | undefined;
  /** Earring chance on compatible species without headphones. Unrestricted default: 0. */
  earringChance?: number | undefined;
  /** Face detail chance subject to fit. Unrestricted default: 0. */
  faceDetailChance?: number | undefined;
  /** Explicit pool of 6-digit hex background colors. */
  bgColors?: readonly string[] | undefined;
  /** Filter built-in backgrounds by tone. Omit for automatic contrast in curated mode. */
  bgTone?: "all" | "light" | "dark" | undefined;
  /** Probability in [0, 1] of selecting a non-spotlight `bgStyle` (default `0`). */
  bgStyleChance?: number | undefined;
};

export type PrimateConfig = {
  species: PrimateSpeciesId;
  palette: PrimatePaletteId;
  eyes: PrimateEyeId;
  mouth: PrimateMouthId;
  headwear: PrimateHeadwearId;
  glasses: PrimateGlassesId;
  accessory: PrimateAccessoryId;
  bgColor: PrimateBgColor | (string & {});
  bgStyle?: PrimateBackgroundStyle | undefined;
  outfit?: PrimateOutfitId | undefined;
  earring?: PrimateEarringId | undefined;
  faceDetail?: PrimateFaceDetailId | undefined;
};

export type PrimateRenderOptions = {
  /** Optional explicit width/height attributes on the root <svg>. Defaults to scalable viewBox-only SVG. */
  size?: number | undefined;
  /** Accessible <title> and aria-label inside the SVG. */
  title?: string | undefined;
  /** Override background style at render time. */
  bgStyle?: PrimateBackgroundStyle | undefined;
  /** Override background hex color (or `"transparent"`) at render time. */
  bgHex?: string | undefined;
  /** Alias for `bgHex` matching `PrimateCreateOptions.bgColor`. */
  bgColor?: PrimateBgColor | "transparent" | (string & {}) | undefined;
  /** Horizontally mirrors the primate portrait. */
  flip?: boolean | undefined;
  /** Outer clipping shape (`"square"` | `"rounded"` | `"circle"`). Defaults to `"square"`. */
  shape?: PrimateShape | undefined;
  /** Clipping strategy for non-square shapes: `"css"` (default, zero `<defs>` IDs for browsers) or `"defs"` (`<clipPath>` for `resvg`, Sharp, Inkscape). */
  clipMode?: PrimateClipMode | undefined;
  /** Optional outer ring/border matching `shape` (hex color or `{ color, width }`). */
  border?: PrimateBorderOption | undefined;
  /** Optional 6-digit hex color to tint themeable headwear, glasses, outfits, earrings, face details, and accessories. */
  accentColor?: string | undefined;
  /** Optional per-token hex color overrides merged onto the resolved species palette. */
  colors?: Partial<SpeciesColors> | undefined;
  /** Opt-in subtle idle CSS animations (eye blink & floating halo), respecting `prefers-reduced-motion`. */
  animate?: boolean | undefined;
};

export type PrimateCreateOptions = {
  [K in keyof Omit<PrimateConfig, "bgColor">]?: PrimateConfig[K] | undefined;
} & {
  /** Background hex color (preset token, any valid 6-digit hex with or without `#`, or `"transparent"`). */
  bgColor?: PrimateBgColor | "transparent" | (string & {}) | undefined;
  /** Optional serialized `pangen:v1:...` ID used as base config (explicit traits override it). */
  id?: string | undefined;
  /** Optional deterministic seed string; fills any omitted trait deterministically. */
  seed?: string | undefined;
  /** Optional constraints applied when generating from `seed`. */
  seedOptions?: SeedOptions | undefined;
  /** Optional explicit width/height attributes on the root <svg>. Defaults to scalable viewBox-only SVG. */
  size?: number | undefined;
  /** Accessible <title> and aria-label inside the SVG. */
  title?: string | undefined;
  /** Horizontally mirrors the primate portrait. */
  flip?: boolean | undefined;
  /** Outer clipping shape (`"square"` | `"rounded"` | `"circle"`). Defaults to `"square"`. */
  shape?: PrimateShape | undefined;
  /** Clipping strategy for non-square shapes: `"css"` (default, zero `<defs>` IDs for browsers) or `"defs"` (`<clipPath>` for `resvg`, Sharp, Inkscape). */
  clipMode?: PrimateClipMode | undefined;
  /** Optional outer ring/border matching `shape` (hex color or `{ color, width }`). */
  border?: PrimateBorderOption | undefined;
  /** Optional 6-digit hex color to tint themeable headwear, glasses, outfits, earrings, face details, and accessories. */
  accentColor?: string | undefined;
  /** Optional per-token hex color overrides merged onto the resolved species palette. */
  colors?: Partial<SpeciesColors> | undefined;
  /** Opt-in subtle idle CSS animations (eye blink & floating halo), respecting `prefers-reduced-motion`. */
  animate?: boolean | undefined;
};

export type PrimateRosterOptions = Omit<PrimateCreateOptions, "seed" | "id" | "species"> & {
  /** Guarantee distinct species across entries until the allowed pool is exhausted (default `true`). */
  uniqueSpecies?: boolean | undefined;
};

/**
 * Resolves to the platform `Blob` type when DOM or `@types/node` globals are present,
 * and falls back to a structural Blob-compatible type for strict ES-only backend builds.
 */
export type PrimatePngBlob = typeof globalThis extends {
  Blob: abstract new (...args: never[]) => infer B;
}
  ? B
  : {
      readonly size: number;
      readonly type: string;
      arrayBuffer(): Promise<ArrayBuffer>;
      text(): Promise<string>;
    };

export type PrimateAvatarResult = {
  config: PrimateConfig;
  id: `pangen:v1:${string}`;
  svg: string;
  toSvg: () => string;
  toDataUri: () => string;
  toBase64DataUri: () => string;
  toPngBlob: (size?: number) => Promise<PrimatePngBlob>;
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
  group: PrimateGroup;
  /** Whether this species has visible ears compatible with earrings (`false` for maned/flanged/tufted species). */
  supportsEarrings: boolean;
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
