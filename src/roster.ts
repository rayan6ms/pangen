import { createPrimateAvatar } from "./render.js";
import { resolveSpeciesPool } from "./seed.js";
import type { PrimateAvatarResult, PrimateRosterOptions, PrimateSpeciesId } from "./types.js";

function coerceSeed(rawSeed: unknown): string {
  if (typeof rawSeed === "string") return rawSeed;
  if (rawSeed === null || rawSeed === undefined) return "";
  try {
    return String(rawSeed);
  } catch {
    return "";
  }
}

/**
 * Deterministically generates avatars for a room, lobby, or team while avoiding
 * duplicate primate species (until the allowed species pool is exhausted, then
 * wrapping evenly). Appending new seeds preserves earlier players' avatars.
 */
export function createPrimateRoster(
  seeds: readonly string[],
  options?: PrimateRosterOptions,
): PrimateAvatarResult[] {
  if (typeof seeds === "string" || !seeds || typeof seeds[Symbol.iterator] !== "function") {
    return [];
  }
  const { uniqueSpecies = true, seedOptions, ...rawRest } = options ?? {};
  const rest = { ...rawRest, id: undefined, species: undefined, seed: undefined };
  const allowed = resolveSpeciesPool(seedOptions);
  const used = new Set<PrimateSpeciesId>();
  const results: PrimateAvatarResult[] = [];

  for (const rawSeed of seeds) {
    const seed = coerceSeed(rawSeed);
    if (!uniqueSpecies) {
      results.push(createPrimateAvatar({ ...rest, seed, seedOptions }));
      continue;
    }

    if (used.size === allowed.length) used.clear();

    const mergedSeedOptions = {
      ...seedOptions,
      species: allowed,
      groups: undefined,
      excludeSpecies: [...used],
    };
    const avatar = createPrimateAvatar({ ...rest, seed, seedOptions: mergedSeedOptions });
    used.add(avatar.config.species);
    results.push(avatar);
  }

  return results;
}
