import {
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_BG_STYLES,
  PRIMATE_CLIP_MODES,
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
} from "./types.js";

export const HEX6_RE = /^[0-9a-f]{6}$/;
export const MAX_ID_LENGTH = 240;

export const ID_REQUIRED_KEYS = ["sp", "p", "e", "m", "hw", "g", "ac", "bg"] as const;
export const ID_OPTIONAL_KEYS = ["bs", "of", "er", "fd"] as const;

export const ALLOWED_ID_KEYS = /*#__PURE__*/ new Set<string>([
  ...ID_REQUIRED_KEYS,
  ...ID_OPTIONAL_KEYS,
]);

export const UNSUPPORTED_EARRING_SPECIES = /*#__PURE__*/ new Set<string>([
  "orangutan",
  "golden-tamarin",
  "marmoset",
]);

export const SPECIES_SET = /*#__PURE__*/ new Set<string>(PRIMATE_SPECIES_IDS);
export const PALETTE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_PALETTE_IDS);
export const EYE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_EYE_IDS);
export const MOUTH_SET = /*#__PURE__*/ new Set<string>(PRIMATE_MOUTH_IDS);
export const HEADWEAR_SET = /*#__PURE__*/ new Set<string>(PRIMATE_HEADWEAR_IDS);
export const GLASSES_SET = /*#__PURE__*/ new Set<string>(PRIMATE_GLASSES_IDS);
export const ACCESSORY_SET = /*#__PURE__*/ new Set<string>(PRIMATE_ACCESSORY_IDS);
export const OUTFIT_SET = /*#__PURE__*/ new Set<string>(PRIMATE_OUTFIT_IDS);
export const EARRING_SET = /*#__PURE__*/ new Set<string>(PRIMATE_EARRING_IDS);
export const FACE_DETAIL_SET = /*#__PURE__*/ new Set<string>(PRIMATE_FACE_DETAIL_IDS);
export const BG_SET = /*#__PURE__*/ new Set<string>(PRIMATE_BG_COLORS);
export const BG_STYLE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_BG_STYLES);
export const SHAPE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_SHAPES);
export const CLIP_MODE_SET = /*#__PURE__*/ new Set<string>(PRIMATE_CLIP_MODES);
export const GROUP_SET = /*#__PURE__*/ new Set<string>(PRIMATE_GROUPS);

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
