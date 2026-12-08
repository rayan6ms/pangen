import {
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_BG_STYLES,
  PRIMATE_EARRING_IDS,
  PRIMATE_EYE_IDS,
  PRIMATE_FACE_DETAIL_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_OUTFIT_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_SHAPES,
  PRIMATE_SPECIES_IDS,
  type PrimateAccessoryId,
  type PrimateBackgroundStyle,
  type PrimateConfig,
  type PrimateEarringId,
  type PrimateEyeId,
  type PrimateFaceDetailId,
  type PrimateGlassesId,
  type PrimateHeadwearId,
  type PrimateMouthId,
  type PrimateOutfitId,
  type PrimatePaletteId,
  type PrimateSpeciesId,
} from "./types.js";

export const HEX6_RE = /^[0-9a-f]{6}$/;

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

const ALLOWED_KEYS = /*#__PURE__*/ new Set<string>([
  "sp",
  "p",
  "e",
  "m",
  "hw",
  "g",
  "ac",
  "bg",
  "bs",
  "of",
  "er",
  "fd",
]);

export const PANGEN_PREFIX = "pangen:v1:";

export function isPrimateAvatarId(value: string): value is `pangen:v1:${string}` {
  return typeof value === "string" && value.startsWith(PANGEN_PREFIX);
}

export function normalizeHex6(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim().replace(/^#/, "").toLowerCase();
  return HEX6_RE.test(trimmed) ? trimmed : null;
}

export function serializePrimateConfig(cfg: PrimateConfig): `pangen:v1:${string}` {
  const bg = normalizeHex6(cfg.bgColor) ?? PRIMATE_BG_COLORS[0];
  let out = `${PANGEN_PREFIX}sp=${cfg.species}:p=${cfg.palette}:e=${cfg.eyes}:m=${cfg.mouth}:hw=${cfg.headwear}:g=${cfg.glasses}:ac=${cfg.accessory}:bg=${bg}`;
  if (cfg.bgStyle && cfg.bgStyle !== "spotlight" && BG_STYLE_SET.has(cfg.bgStyle)) {
    out += `:bs=${cfg.bgStyle}`;
  }
  if (cfg.outfit && cfg.outfit !== "none" && OUTFIT_SET.has(cfg.outfit)) {
    out += `:of=${cfg.outfit}`;
  }
  if (cfg.earring && cfg.earring !== "none" && EARRING_SET.has(cfg.earring)) {
    out += `:er=${cfg.earring}`;
  }
  if (cfg.faceDetail && cfg.faceDetail !== "none" && FACE_DETAIL_SET.has(cfg.faceDetail)) {
    out += `:fd=${cfg.faceDetail}`;
  }
  return out as `pangen:v1:${string}`;
}

export function parsePrimateConfig(value: string): PrimateConfig | null {
  if (!isPrimateAvatarId(value) || value.length > 240) return null;
  const parts = value.slice(PANGEN_PREFIX.length).split(":");
  if (parts.length < 8 || parts.length > 12) return null;

  const map: Record<string, string> = Object.create(null);
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq <= 0) return null;
    const key = part.slice(0, eq);
    const val = part.slice(eq + 1);
    if (!ALLOWED_KEYS.has(key) || key in map) return null;
    map[key] = val;
  }

  const sp = map.sp ?? "";
  const p = map.p ?? "";
  const e = map.e ?? "";
  const m = map.m ?? "";
  const hw = map.hw ?? "";
  const g = map.g ?? "";
  const ac = map.ac ?? "";
  const bg = map.bg ?? "";
  const bs = map.bs;
  const of = map.of;
  const er = map.er;
  const fd = map.fd;

  if (
    !SPECIES_SET.has(sp) ||
    !PALETTE_SET.has(p) ||
    !EYE_SET.has(e) ||
    !MOUTH_SET.has(m) ||
    !HEADWEAR_SET.has(hw) ||
    !GLASSES_SET.has(g) ||
    !ACCESSORY_SET.has(ac) ||
    !HEX6_RE.test(bg) ||
    (bs !== undefined && !BG_STYLE_SET.has(bs)) ||
    (of !== undefined && !OUTFIT_SET.has(of)) ||
    (er !== undefined && !EARRING_SET.has(er)) ||
    (fd !== undefined && !FACE_DETAIL_SET.has(fd))
  ) {
    return null;
  }

  const config: PrimateConfig = {
    species: sp as PrimateSpeciesId,
    palette: p as PrimatePaletteId,
    eyes: e as PrimateEyeId,
    mouth: m as PrimateMouthId,
    headwear: hw as PrimateHeadwearId,
    glasses: g as PrimateGlassesId,
    accessory: ac as PrimateAccessoryId,
    bgColor: bg,
  };
  if (bs && bs !== "spotlight") {
    config.bgStyle = bs as PrimateBackgroundStyle;
  }
  if (of && of !== "none") {
    config.outfit = of as PrimateOutfitId;
  }
  if (er && er !== "none") {
    config.earring = er as PrimateEarringId;
  }
  if (fd && fd !== "none") {
    config.faceDetail = fd as PrimateFaceDetailId;
  }
  return config;
}
