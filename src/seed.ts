import { curateV2 } from "./curate.js";
import { PRIMATE_BG_OPTIONS } from "./palettes-meta.js";
import { hexLuminance, resolveSpeciesColors } from "./palettes.js";
import { GROUP_SET, normalizeHex6, PALETTE_SET, SPECIES_SET } from "./validate.js";
import {
  PRIMATE_SPECIES_LIST,
  PRIMATE_SPECIES_MAP,
  speciesSupportsEarrings,
} from "./species-meta.js";
import {
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_EARRING_IDS,
  PRIMATE_EYE_IDS,
  PRIMATE_FACE_DETAIL_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_OUTFIT_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_SPECIES_IDS,
  type PrimateBackgroundStyle,
  type PrimateConfig,
  type PrimatePaletteId,
  type PrimateSpeciesId,
  type SeedOptions,
} from "./types.js";

const NON_NATURAL_PALETTES = PRIMATE_PALETTE_IDS.slice(1);
const NON_NONE_HEADWEAR = PRIMATE_HEADWEAR_IDS.slice(1);
const NON_NONE_GLASSES = PRIMATE_GLASSES_IDS.slice(1);
const NON_NONE_ACCESSORIES = PRIMATE_ACCESSORY_IDS.slice(1);
const NON_NONE_OUTFITS = PRIMATE_OUTFIT_IDS.slice(1);
const NON_NONE_EARRINGS = PRIMATE_EARRING_IDS.slice(1);
const NON_NONE_FACE_DETAILS = PRIMATE_FACE_DETAIL_IDS.slice(1);
const ALT_BG_STYLES: readonly PrimateBackgroundStyle[] = [
  "solid",
  "canopy",
  "sunburst",
  "rings",
  "dots",
  "stripes",
];

const LIGHT_BG_COLORS = /*#__PURE__*/ PRIMATE_BG_OPTIONS.filter((b) => b.tone === "light").map(
  (b) => b.id,
);
const DARK_BG_COLORS = /*#__PURE__*/ PRIMATE_BG_OPTIONS.filter((b) => b.tone === "dark").map(
  (b) => b.id,
);

/** FNV-1a 32-bit hash followed by a Murmur3 fmix32 avalanche finalizer. */
export function hashSeed(seed: string): number {
  const input = typeof seed === "string" ? seed : "";
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Murmur3 fmix32 avalanche so sequential seeds ("user1", "user2", "user3") scatter evenly
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Deterministic Mulberry32 PRNG returning floats in [0, 1). */
export function createPrng(seed: string): () => number {
  let a = hashSeed(seed) || 0x9e3779b9;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(list: readonly T[], rng: () => number): T {
  const index = Math.floor(rng() * list.length);
  return list[index] ?? list[0]!;
}

function clamp01(value: number | undefined, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}

export function resolveSpeciesPool(options?: SeedOptions): readonly PrimateSpeciesId[] {
  const validGroups = Array.isArray(options?.groups)
    ? new Set(options.groups.filter((g) => GROUP_SET.has(g)))
    : null;
  const validSpecies = Array.isArray(options?.species)
    ? new Set(options.species.filter((id) => SPECIES_SET.has(id)))
    : null;
  const hasGroups = validGroups !== null && validGroups.size > 0;
  const hasSpecies = validSpecies !== null && validSpecies.size > 0;
  const hasExclude = Array.isArray(options?.excludeSpecies) && options.excludeSpecies.length > 0;
  if (!hasSpecies && !hasGroups && !hasExclude) {
    return PRIMATE_SPECIES_IDS;
  }

  let pool: PrimateSpeciesId[] = hasGroups
    ? PRIMATE_SPECIES_LIST.filter((s) => validGroups.has(s.group)).map((s) => s.id)
    : [...PRIMATE_SPECIES_IDS];

  if (hasSpecies) {
    pool = pool.filter((id) => validSpecies.has(id));
  }

  const basePool = pool.length > 0 ? pool : PRIMATE_SPECIES_IDS;

  if (hasExclude) {
    const excluded = new Set<string>(options.excludeSpecies);
    const remaining = basePool.filter((id) => !excluded.has(id));
    if (remaining.length > 0) return remaining;
  }

  return basePool;
}

function resolvePalettePool(options?: SeedOptions): readonly PrimatePaletteId[] {
  if (!Array.isArray(options?.palettes)) return PRIMATE_PALETTE_IDS;
  const filtered = [...new Set(options.palettes.filter((p) => PALETTE_SET.has(p)))];
  return filtered.length > 0 ? filtered : PRIMATE_PALETTE_IDS;
}

function resolveBgPool(options?: SeedOptions): {
  pool: readonly string[];
  hasCustomBg: boolean;
} {
  if (Array.isArray(options?.bgColors)) {
    const normalized = [
      ...new Set(
        options.bgColors.map((c) => normalizeHex6(c)).filter((c): c is string => c !== null),
      ),
    ];
    if (normalized.length > 0) return { pool: normalized, hasCustomBg: true };
  }
  if (options?.bgTone === "light") return { pool: LIGHT_BG_COLORS, hasCustomBg: false };
  if (options?.bgTone === "dark") return { pool: DARK_BG_COLORS, hasCustomBg: false };
  return { pool: PRIMATE_BG_COLORS, hasCustomBg: false };
}

/**
 * Generates a balanced, visually appealing PrimateConfig from any seed string.
 * Natural species palettes are weighted higher (72% by default) so primates stay iconic,
 * while headwear, glasses, and accessories appear cleanly without overcrowding.
 */
export function configFromSeed(seed: string, options?: SeedOptions): PrimateConfig {
  return seedWithOverrides(seed, options, {});
}

export function seedWithOverrides(
  seed: string,
  seedOptions: SeedOptions | undefined,
  fixed: Partial<PrimateConfig>,
): PrimateConfig {
  const options = seedOptions ?? {};
  const rng = createPrng(seed);
  const speciesPool = resolveSpeciesPool(options);
  const palettePool = resolvePalettePool(options);
  const { pool: bgPool, hasCustomBg } = resolveBgPool(options);

  const naturalWeight = clamp01(options.naturalWeight, 0.72);
  const bgStyleChance = clamp01(options.bgStyleChance, 0);

  const species = pick(speciesPool, rng);

  let palette: PrimatePaletteId;
  const hasNatural = palettePool.includes("natural");
  const nonNaturalPool =
    palettePool === PRIMATE_PALETTE_IDS
      ? NON_NATURAL_PALETTES
      : palettePool.filter((p) => p !== "natural");
  if (hasNatural && nonNaturalPool.length > 0) {
    palette = rng() < naturalWeight ? "natural" : pick(nonNaturalPool, rng);
  } else {
    palette = pick(palettePool, rng);
  }

  if (options.mode !== "unrestricted") {
    const subject = fixed.species ?? species;
    const colors = resolveSpeciesColors(
      PRIMATE_SPECIES_MAP[subject].natural,
      fixed.palette ?? palette,
    );
    const hasValidBgTone =
      options.bgTone === "all" || options.bgTone === "light" || options.bgTone === "dark";
    const preferLight =
      (rng() < 0.7 || hexLuminance(colors.fur) < 0.12) && !hasValidBgTone && !hasCustomBg;
    const bgColor = pick(preferLight ? LIGHT_BG_COLORS : bgPool, rng);
    const config: PrimateConfig = {
      species: subject,
      palette,
      headwear: "none",
      glasses: "none",
      accessory: "none",
      bgColor,
      ...curateV2(subject, options, fixed, rng),
    };
    if (bgStyleChance > 0 && rng() < bgStyleChance) config.bgStyle = pick(ALT_BG_STYLES, rng);
    return config;
  }

  const headwearChance = clamp01(options.headwearChance, 0.45);
  const glassesChance = clamp01(options.glassesChance, 0.28);
  const accessoryChance = clamp01(options.accessoryChance, 0.35);
  const outfitChance = clamp01(options.outfitChance, 0);
  const earringChance = clamp01(options.earringChance, 0);
  const faceDetailChance = clamp01(options.faceDetailChance, 0);
  const eyes = pick(PRIMATE_EYE_IDS, rng);
  const mouth = pick(PRIMATE_MOUTH_IDS, rng);
  const headwear = rng() < headwearChance ? pick(NON_NONE_HEADWEAR, rng) : "none";
  const glasses = rng() < glassesChance ? pick(NON_NONE_GLASSES, rng) : "none";
  const accessory = rng() < accessoryChance ? pick(NON_NONE_ACCESSORIES, rng) : "none";
  const bgColor = pick(bgPool, rng);

  const config: PrimateConfig = {
    species,
    palette,
    eyes,
    mouth,
    headwear,
    glasses,
    accessory,
    bgColor,
  };

  if (bgStyleChance > 0 && rng() < bgStyleChance) {
    config.bgStyle = pick(ALT_BG_STYLES, rng);
  }
  if (outfitChance > 0 && rng() < outfitChance) {
    config.outfit = pick(NON_NONE_OUTFITS, rng);
  }
  const effectiveSpecies = fixed.species ?? species;
  const effectiveHeadwear = fixed.headwear ?? headwear;
  if (
    earringChance > 0 &&
    speciesSupportsEarrings(effectiveSpecies) &&
    effectiveHeadwear !== "headphones" &&
    rng() < earringChance
  ) {
    config.earring = pick(NON_NONE_EARRINGS, rng);
  }
  if (faceDetailChance > 0 && rng() < faceDetailChance) {
    config.faceDetail = pick(NON_NONE_FACE_DETAILS, rng);
  }

  return config;
}
