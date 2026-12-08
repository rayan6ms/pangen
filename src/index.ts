export {
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_BG_STYLES,
  PRIMATE_EYE_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_SPECIES_IDS,
  type PrimateAccessoryId,
  type PrimateAvatarResult,
  type PrimateBackgroundStyle,
  type PrimateBgColor,
  type PrimateConfig,
  type PrimateCreateOptions,
  type PrimateEyeId,
  type PrimateGlassesId,
  type PrimateHeadwearId,
  type PrimateMouthId,
  type PrimatePaletteId,
  type PrimatePreset,
  type PrimateSpeciesId,
  type PrimateSpeciesMeta,
  type SpeciesColors,
} from "./types.js";

export {
  PRIMATE_ACCESSORY_OPTIONS,
  PRIMATE_EYE_OPTIONS,
  PRIMATE_GLASSES_OPTIONS,
  PRIMATE_HEADWEAR_OPTIONS,
  PRIMATE_MOUTH_OPTIONS,
  type FeatureMeta,
} from "./features-meta.js";

export {
  PRIMATE_BG_OPTIONS,
  PRIMATE_PALETTE_OPTIONS,
  type PaletteOptionMeta,
} from "./palettes-meta.js";
export { hexLuminance, isDarkColor, resolveSpeciesColors } from "./palettes.js";

export { PRIMATE_SPECIES_LIST, PRIMATE_SPECIES_MAP } from "./species-meta.js";
export { DEFAULT_PRIMATE_CONFIG, PRIMATE_PRESETS } from "./presets.js";
export { configFromSeed, createPrng, hashSeed } from "./seed.js";
export {
  isPrimateAvatarId,
  PANGEN_PREFIX,
  parsePrimateConfig,
  serializePrimateConfig,
} from "./serialize.js";
export {
  createPrimateAvatar,
  renderPrimateSvg,
  resolvePrimateConfig,
  svgToDataUri,
} from "./render.js";
