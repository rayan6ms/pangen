import { createPrimateAvatar } from "./render.js";
import { resolveSpeciesPool } from "./seed.js";
import type { PrimateAvatarResult, PrimateRosterOptions, PrimateSpeciesId } from "./types.js";

/**
 * Deterministically generates avatars for a room, lobby, or team while avoiding
 * duplicate primate species (until the allowed species pool is exhausted, then
 * wrapping evenly). Appending new seeds preserves earlier players' avatars.
 */
export function createPrimateRoster(
  seeds: readonly string[],
  options: PrimateRosterOptions = {},
): PrimateAvatarResult[] {
  const { uniqueSpecies = true, seedOptions, ...rest } = options;
  const fullAllowedPool = resolveSpeciesPool(
    seedOptions ? { ...seedOptions, excludeSpecies: undefined } : undefined,
  );
  const initialExcluded = seedOptions?.excludeSpecies ?? [];
  const used = new Set<PrimateSpeciesId>(initialExcluded);
  const results: PrimateAvatarResult[] = [];

  for (const seed of seeds) {
    if (!uniqueSpecies) {
      results.push(createPrimateAvatar({ ...rest, seed, seedOptions }));
      continue;
    }

    const availableCount = fullAllowedPool.filter((id) => !used.has(id)).length;
    if (availableCount === 0) {
      used.clear();
    }

    const mergedSeedOptions = {
      ...seedOptions,
      excludeSpecies: [...used],
    };
    const avatar = createPrimateAvatar({ ...rest, seed, seedOptions: mergedSeedOptions });
    used.add(avatar.config.species);
    results.push(avatar);
  }

  return results;
}
