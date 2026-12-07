import {
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_EYE_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_SPECIES_IDS,
  type PrimateConfig,
} from "./types.js";

const NON_NATURAL_PALETTES = PRIMATE_PALETTE_IDS.slice(1);
const NON_NONE_HEADWEAR = PRIMATE_HEADWEAR_IDS.slice(1);
const NON_NONE_GLASSES = PRIMATE_GLASSES_IDS.slice(1);
const NON_NONE_ACCESSORIES = PRIMATE_ACCESSORY_IDS.slice(1);

/** FNV-1a 32-bit hash followed by a Murmur3 fmix32 avalanche finalizer. */
export function hashSeed(seed: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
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

/**
 * Generates a balanced, visually appealing PrimateConfig from any seed string.
 * Natural species palettes are weighted higher (72%) so primates stay iconic,
 * while headwear, glasses, and accessories appear cleanly without overcrowding.
 */
export function configFromSeed(seed: string): PrimateConfig {
  const rng = createPrng(seed);
  const species = pick(PRIMATE_SPECIES_IDS, rng);
  const palette = rng() < 0.72 ? "natural" : pick(NON_NATURAL_PALETTES, rng);
  const eyes = pick(PRIMATE_EYE_IDS, rng);
  const mouth = pick(PRIMATE_MOUTH_IDS, rng);
  const headwear = rng() < 0.45 ? pick(NON_NONE_HEADWEAR, rng) : "none";
  const glasses = rng() < 0.28 ? pick(NON_NONE_GLASSES, rng) : "none";
  const accessory = rng() < 0.35 ? pick(NON_NONE_ACCESSORIES, rng) : "none";
  const bgColor = pick(PRIMATE_BG_COLORS, rng);

  return {
    species,
    palette,
    eyes,
    mouth,
    headwear,
    glasses,
    accessory,
    bgColor,
  };
}
