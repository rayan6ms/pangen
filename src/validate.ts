import {
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_STYLES,
  PRIMATE_CLIP_MODES,
  PRIMATE_EARLESS_SPECIES,
  PRIMATE_EARRING_IDS,
  PRIMATE_EYE_IDS,
  PRIMATE_FACE_DETAIL_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_GROUPS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_OUTFIT_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_SHAPES,
  PRIMATE_SPECIES_IDS,
  type PrimateBackgroundStyle,
  type PrimateConfig,
  type PrimateEarringId,
  type PrimateFaceDetailId,
  type PrimateOutfitId,
} from "./types.js";

export const HEX6_RE = /^[0-9a-f]{6}$/;
export const MAX_ID_LENGTH = 240;
export const MAX_SVG_SIZE = 16384;
export const MAX_PNG_SIZE = 4096;
export const BORDER_WIDTH_MIN = 1;
export const BORDER_WIDTH_MAX = 24;
export const BORDER_WIDTH_DEFAULT = 8;

export const ID_REQUIRED_KEYS = ["sp", "p", "e", "m", "hw", "g", "ac", "bg"] as const;
export const ID_OPTIONAL_KEYS = ["bs", "of", "er", "fd"] as const;

export const ALLOWED_ID_KEYS = /*#__PURE__*/ new Set<string>([
  ...ID_REQUIRED_KEYS,
  ...ID_OPTIONAL_KEYS,
]);

export const UNSUPPORTED_EARRING_SPECIES = /*#__PURE__*/ new Set<string>(PRIMATE_EARLESS_SPECIES);

export const SPECIES_SET = /*#__PURE__*/ new Set<string>(PRIMATE_SPECIES_IDS);
export const GROUP_SET = /*#__PURE__*/ new Set<string>(PRIMATE_GROUPS);
export const PALETTE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_PALETTE_IDS);
export const EYE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_EYE_IDS);
export const MOUTH_SET = /*#__PURE__*/ new Set<string>(PRIMATE_MOUTH_IDS);
export const HEADWEAR_SET = /*#__PURE__*/ new Set<string>(PRIMATE_HEADWEAR_IDS);
export const GLASSES_SET = /*#__PURE__*/ new Set<string>(PRIMATE_GLASSES_IDS);
export const ACCESSORY_SET = /*#__PURE__*/ new Set<string>(PRIMATE_ACCESSORY_IDS);
export const OUTFIT_SET = /*#__PURE__*/ new Set<string>(PRIMATE_OUTFIT_IDS);
export const EARRING_SET = /*#__PURE__*/ new Set<string>(PRIMATE_EARRING_IDS);
export const FACE_DETAIL_SET = /*#__PURE__*/ new Set<string>(PRIMATE_FACE_DETAIL_IDS);
export const BG_STYLE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_BG_STYLES);
export const SHAPE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_SHAPES);
export const CLIP_MODE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_CLIP_MODES);

export function isTransparentBg(raw: unknown): boolean {
  return typeof raw === "string" && raw.trim().toLowerCase() === "transparent";
}

export function normalizeHex6(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().replace(/^#/, "").toLowerCase();
  return HEX6_RE.test(trimmed) ? trimmed : null;
}

export function validOrFallback<T extends string>(
  val: unknown,
  allowed: Set<string>,
  fallback: T,
): T {
  return typeof val === "string" && allowed.has(val) ? (val as T) : fallback;
}

export function applyCanonicalOptionals(
  config: PrimateConfig,
  optionals: {
    bgStyle?: unknown;
    outfit?: unknown;
    earring?: unknown;
    faceDetail?: unknown;
  },
): PrimateConfig {
  const { bgStyle, outfit, earring, faceDetail } = optionals;
  if (typeof bgStyle === "string" && bgStyle !== "spotlight" && BG_STYLE_SET.has(bgStyle)) {
    config.bgStyle = bgStyle as PrimateBackgroundStyle;
  }
  if (typeof outfit === "string" && outfit !== "none" && OUTFIT_SET.has(outfit)) {
    config.outfit = outfit as PrimateOutfitId;
  }
  if (
    typeof earring === "string" &&
    earring !== "none" &&
    EARRING_SET.has(earring) &&
    !UNSUPPORTED_EARRING_SPECIES.has(config.species)
  ) {
    config.earring = earring as PrimateEarringId;
  }
  if (typeof faceDetail === "string" && faceDetail !== "none" && FACE_DETAIL_SET.has(faceDetail)) {
    config.faceDetail = faceDetail as PrimateFaceDetailId;
  }
  return config;
}
