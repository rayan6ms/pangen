import { speciesSupportsEarrings } from "./species-meta.js";
import {
  PRIMATE_EYE_IDS,
  type PrimateConfig,
  type PrimateEyeId,
  type PrimateMouthId,
  type PrimateSpeciesId,
  type SeedOptions,
} from "./types.js";

const slots = ["headwear", "glasses", "accessory", "outfit", "earring", "faceDetail"] as const;
type Slot = (typeof slots)[number];
type Look = Partial<Pick<PrimateConfig, Slot>>;

const looks: Look[] = [
  { headwear: "gradcap", glasses: "round", accessory: "bowtie" },
  { headwear: "crown", outfit: "tuxedo", accessory: "gold-chain" },
  { headwear: "headphones", outfit: "hoodie", glasses: "pixel" },
  { headwear: "explorer", outfit: "hawaiian", glasses: "aviator" },
  { headwear: "leaf", accessory: "banana-pin", faceDetail: "freckles" },
  { headwear: "cap", outfit: "jersey", accessory: "collar" },
  { headwear: "beanie", outfit: "sweater", faceDetail: "blush" },
  { headwear: "flower", accessory: "lei", earring: "pearl" },
  { headwear: "beret", accessory: "scarf", glasses: "round" },
  { headwear: "wizard", faceDetail: "star-sticker", earring: "star-drop" },
  { headwear: "halo", outfit: "sweater", earring: "pearl" },
  { headwear: "bandana", faceDetail: "war-paint", earring: "gold-hoop" },
  { headwear: "party-hat", glasses: "heart", earring: "star-drop" },
  { outfit: "space-suit", glasses: "visor", earring: "lightning" },
  { outfit: "jersey", faceDetail: "sweat-drop", accessory: "collar" },
  { outfit: "hoodie", accessory: "bandaid", earring: "lightning" },
  { outfit: "hawaiian", accessory: "lei", glasses: "shades" },
  { outfit: "tuxedo", accessory: "bowtie", glasses: "monocle" },
  { outfit: "jersey", faceDetail: "scar", earring: "gold-hoop" },
  { glasses: "shades", accessory: "gold-chain", earring: "double-hoop" },
  { glasses: "round", outfit: "sweater", earring: "pearl" },
  { accessory: "scarf", faceDetail: "freckles", earring: "pearl" },
];

function fits(species: PrimateSpeciesId, slot: Slot, value: string): boolean {
  switch (slot) {
    case "earring":
      return (
        speciesSupportsEarrings(species) && (species !== "emperor-tamarin" || value === "pearl")
      );
    case "headwear":
      if (species === "golden-tamarin") return ["halo", "flower", "crown"].includes(value);
      return species !== "marmoset" || value !== "headphones";
    case "glasses":
      if (species === "tarsier") return value === "round" || value === "monocle";
      if (species === "mandrill" || species === "proboscis")
        return value === "round" || value === "shades";
      return species !== "emperor-tamarin" || value !== "monocle";
    case "accessory":
      return (
        value !== "bandaid" ||
        !["gorilla", "mandrill", "emperor-tamarin", "proboscis", "gibbon", "tarsier"].includes(
          species,
        )
      );
    case "faceDetail":
      if (species === "mandrill" || species === "emperor-tamarin") return value === "sweat-drop";
      return species !== "tarsier" || value === "blush" || value === "freckles";
    case "outfit":
      return true;
  }
}

const wardrobes = looks.map((look) => ({ look, order: Object.keys(look) as Slot[] }));

const slotValues = Object.fromEntries(
  slots.map((slot) => [
    slot,
    [...new Set(looks.map((look) => look[slot]).filter((v): v is NonNullable<typeof v> => !!v))],
  ]),
) as unknown as Record<Slot, readonly string[]>;

function allowsSlotValue(
  species: PrimateSpeciesId,
  slot: Slot,
  value: string,
  fixed: Partial<PrimateConfig>,
  mouthProp: boolean,
  chosen?: Look,
  requestedEarring = false,
): boolean {
  if (!fits(species, slot, value)) return false;
  if (slot === "earring" && (fixed.headwear === "headphones" || chosen?.headwear === "headphones"))
    return false;
  if (
    value === "headphones" &&
    ((((fixed.earring && fixed.earring !== "none") || requestedEarring) &&
      speciesSupportsEarrings(species)) ||
      (chosen?.earring && chosen.earring !== "none"))
  )
    return false;
  if (
    fixed.eyes === "tears" &&
    (slot === "glasses" || slot === "faceDetail" || value === "bandaid")
  )
    return false;
  if (value === "pixel" || value === "shades") {
    if (fixed.eyes && !opaqueEyes.includes(fixed.eyes)) return false;
    if (fixed.mouth && !opaqueEyes.some((eye) => expressions[eye].includes(fixed.mouth!)))
      return false;
  }
  if (mouthProp) {
    return value !== "monocle" && value !== "bandaid" && slot !== "faceDetail";
  }
  return true;
}

function dress(
  species: PrimateSpeciesId,
  options: SeedOptions,
  fixed: Partial<PrimateConfig>,
  random: () => number,
): Look {
  const roll = random();
  const mouthProp = fixed.mouth === "bubblegum" || fixed.mouth === "banana-bite";
  const limit = mouthProp ? 1 : 3;
  const budget = Math.min(limit, roll < 0.25 ? 0 : roll < 0.7 ? 1 : roll < 0.95 ? 2 : 3);
  const requested = new Set<Slot>();
  const disabled = new Set<Slot>();
  const pinned = slots.filter(
    (slot) =>
      fixed[slot] &&
      fixed[slot] !== "none" &&
      (slot !== "earring" || (speciesSupportsEarrings(species) && fixed.headwear !== "headphones")),
  );
  for (const slot of slots) {
    if (fixed[slot] !== undefined) {
      disabled.add(slot);
      continue;
    }
    const chance = options[`${slot}Chance`];
    if (typeof chance === "number" && Number.isFinite(chance)) {
      if (random() < chance) requested.add(slot);
      else disabled.add(slot);
    }
  }
  const count = Math.min(limit - pinned.length, Math.max(budget - pinned.length, requested.size));
  if (count <= 0) return {};

  const requestedEarring = requested.has("earring");

  const collect = (strict: boolean) => {
    let best = 0;
    let bestPriority = 0;
    const found: { look: Look; available: Slot[] }[] = [];
    for (const { look, order } of wardrobes) {
      if (strict && pinned.some((slot) => look[slot] !== fixed[slot])) continue;
      const available = order.filter(
        (slot) =>
          !disabled.has(slot) &&
          allowsSlotValue(
            species,
            slot,
            look[slot]!,
            fixed,
            mouthProp,
            undefined,
            requestedEarring,
          ),
      );
      const priority = Math.min(count, available.filter((slot) => requested.has(slot)).length);
      const useful = Math.max(priority, Math.min(count, budget - pinned.length, available.length));
      const score = priority * (count + 1) + useful;
      if (!score || score < best) continue;
      if (score > best) {
        found.length = 0;
        best = score;
        bestPriority = priority;
      }
      found.push({ look, available });
    }
    return { found, bestPriority };
  };

  let { found: candidates, bestPriority } = collect(true);
  if (pinned.length > 0 && (!candidates.length || bestPriority < Math.min(count, requested.size))) {
    const relaxed = collect(false);
    if (!candidates.length || relaxed.bestPriority > bestPriority) {
      candidates = relaxed.found;
    }
  }

  const chosen: Look = {};
  let optional: Slot[] = [];
  let baseLook: Look = {};

  if (candidates.length > 0) {
    const picked = candidates[Math.floor(random() * candidates.length)]!;
    baseLook = picked.look;
    const selected = picked.available.filter((slot) => requested.has(slot));
    optional = picked.available.filter((slot) => !requested.has(slot));
    if (selected.length > count) {
      const pool = [...selected];
      for (let i = 0; i < count && pool.length > 0; i += 1) {
        const slot = pool.splice(Math.floor(random() * pool.length), 1)[0]!;
        chosen[slot] = baseLook[slot] as never;
      }
    } else {
      for (const slot of selected) {
        chosen[slot] = baseLook[slot] as never;
      }
    }
  }

  // Top up any requested slots not covered by the chosen coordinated look.
  if (requested.size > 0) {
    const missing = [...requested].filter((slot) => chosen[slot] === undefined);
    while (Object.keys(chosen).length < count && missing.length > 0) {
      const slot = missing.splice(Math.floor(random() * missing.length), 1)[0]!;
      const pool = slotValues[slot].filter((value) =>
        allowsSlotValue(species, slot, value, fixed, mouthProp, chosen, requestedEarring),
      );
      if (pool.length > 0) {
        chosen[slot] = pool[Math.floor(random() * pool.length)] as never;
      }
    }
  }

  while (Object.keys(chosen).length < budget - pinned.length && optional.length > 0) {
    const slot = optional.splice(Math.floor(random() * optional.length), 1)[0]!;
    if (chosen[slot] !== undefined) continue;
    const value = baseLook[slot];
    if (value && allowsSlotValue(species, slot, value, fixed, mouthProp, chosen)) {
      chosen[slot] = value as never;
    }
  }
  return chosen;
}

const expressions: Record<PrimateEyeId, readonly PrimateMouthId[]> = {
  bright: ["smile", "grin", "open", "cat-smile"],
  happy: ["smile", "grin", "open", "cheeky"],
  chill: ["smirk", "calm", "bubblegum"],
  wink: ["smile", "smirk", "cheeky", "kiss"],
  curious: ["smirk", "smile", "surprised"],
  fierce: ["fang", "smirk", "calm"],
  starry: ["grin", "open", "smile"],
  sleepy: ["calm", "yawn", "smile"],
  wide: ["surprised", "grin", "whistle"],
  sparkle: ["smile", "grin", "cat-smile"],
  heart: ["kiss", "smile", "open"],
  dizzy: ["surprised", "cheeky"],
  "side-eye": ["smirk", "calm", "whistle", "bubblegum"],
  tears: ["grin", "open"],
};

const opaqueEyes: readonly PrimateEyeId[] = ["chill", "curious", "fierce"];

function eyePool(look: Look): readonly PrimateEyeId[] {
  if (look.glasses === "pixel" || look.glasses === "shades") return opaqueEyes;
  if (look.glasses && look.glasses !== "none") return ["bright", "happy", "chill", "curious"];
  if (look.headwear === "crown" || look.faceDetail === "scar" || look.faceDetail === "war-paint")
    return ["fierce", "curious", "side-eye"];
  if (look.headwear === "headphones") return ["chill", "happy", "side-eye"];
  if (look.headwear === "explorer") return ["happy", "bright", "wink"];
  if (look.faceDetail === "sweat-drop") return ["wide", "side-eye", "dizzy"];
  if ((look.faceDetail && look.faceDetail !== "none") || look.accessory === "bandaid")
    return ["bright", "happy", "wink", "sparkle"];
  return everydayEyes;
}

const everydayEyes: readonly PrimateEyeId[] = [
  ...PRIMATE_EYE_IDS,
  "bright",
  "happy",
  "wink",
  "curious",
  "sparkle",
];

export function curateV2(
  species: PrimateSpeciesId,
  options: SeedOptions,
  fixed: Partial<PrimateConfig>,
  random: () => number,
) {
  const effectiveFixed =
    fixed.earring && (!speciesSupportsEarrings(species) || fixed.headwear === "headphones")
      ? { ...fixed, earring: undefined }
      : fixed;
  const items = dress(species, options, effectiveFixed, random);
  const look = { ...items, ...effectiveFixed };
  const pool = eyePool(look);
  const matchesMouth = (eye: PrimateEyeId) =>
    !effectiveFixed.mouth || expressions[eye].includes(effectiveFixed.mouth);
  let eyes = pool;
  if (effectiveFixed.mouth && !effectiveFixed.eyes && effectiveFixed.mouth !== "banana-bite") {
    const matching = pool.filter(matchesMouth);
    if (matching.length) {
      eyes = matching;
    } else {
      const fallback = PRIMATE_EYE_IDS.filter(matchesMouth);
      const blocksTears =
        (look.glasses && look.glasses !== "none") ||
        (look.faceDetail && look.faceDetail !== "none") ||
        look.accessory === "bandaid";
      const nonTears = blocksTears ? fallback.filter((eye) => eye !== "tears") : fallback;
      eyes = nonTears.length ? nonTears : fallback;
    }
  }
  const expression = effectiveFixed.eyes ?? eyes[Math.floor(random() * eyes.length)]!;
  const mouths = expressions[expression].filter((mouth) => {
    if (species === "proboscis" && ["yawn", "whistle", "bubblegum", "open"].includes(mouth))
      return false;
    if (mouth === "bubblegum")
      return (
        species !== "emperor-tamarin" &&
        species !== "mandrill" &&
        look.glasses !== "monocle" &&
        look.accessory !== "bandaid" &&
        (!look.faceDetail || look.faceDetail === "none") &&
        slots.filter((slot) => look[slot] && look[slot] !== "none").length < 2
      );
    return true;
  });
  return {
    ...items,
    eyes: expression,
    mouth: mouths[Math.floor(random() * mouths.length)] ?? "smile",
  };
}
