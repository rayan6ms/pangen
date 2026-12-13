import { DEFAULT_PRIMATE_CONFIG } from "./defaults.js";
import type {
  PrimateAccessoryId,
  PrimateBackgroundStyle,
  PrimateConfig,
  PrimateEarringId,
  PrimateEyeId,
  PrimateFaceDetailId,
  PrimateGlassesId,
  PrimateHeadwearId,
  PrimateMouthId,
  PrimateOutfitId,
  PrimatePaletteId,
  PrimateSpeciesId,
} from "./types.js";
import {
  ACCESSORY_SET,
  ALLOWED_ID_KEYS,
  BG_STYLE_SET,
  EARRING_SET,
  EYE_SET,
  FACE_DETAIL_SET,
  GLASSES_SET,
  HEADWEAR_SET,
  HEX6_RE,
  MAX_ID_LENGTH,
  MOUTH_SET,
  normalizeHex6,
  OUTFIT_SET,
  PALETTE_SET,
  SPECIES_SET,
  UNSUPPORTED_EARRING_SPECIES,
  validOrFallback,
} from "./validate.js";

export const PANGEN_PREFIX = "pangen:v1:";

export function isPrimateAvatarId(value: string): value is `pangen:v1:${string}` {
  return typeof value === "string" && value.startsWith(PANGEN_PREFIX);
}

export function serializePrimateConfig(cfg: PrimateConfig): `pangen:v1:${string}` {
  const species = validOrFallback<PrimateSpeciesId>(
    cfg?.species,
    SPECIES_SET,
    DEFAULT_PRIMATE_CONFIG.species,
  );
  const palette = validOrFallback<PrimatePaletteId>(
    cfg?.palette,
    PALETTE_SET,
    DEFAULT_PRIMATE_CONFIG.palette,
  );
  const eyes = validOrFallback<PrimateEyeId>(cfg?.eyes, EYE_SET, DEFAULT_PRIMATE_CONFIG.eyes);
  const mouth = validOrFallback<PrimateMouthId>(
    cfg?.mouth,
    MOUTH_SET,
    DEFAULT_PRIMATE_CONFIG.mouth,
  );
  const headwear = validOrFallback<PrimateHeadwearId>(
    cfg?.headwear,
    HEADWEAR_SET,
    DEFAULT_PRIMATE_CONFIG.headwear,
  );
  const glasses = validOrFallback<PrimateGlassesId>(
    cfg?.glasses,
    GLASSES_SET,
    DEFAULT_PRIMATE_CONFIG.glasses,
  );
  const accessory = validOrFallback<PrimateAccessoryId>(
    cfg?.accessory,
    ACCESSORY_SET,
    DEFAULT_PRIMATE_CONFIG.accessory,
  );
  const isTransparentAlias =
    typeof cfg?.bgColor === "string" && cfg.bgColor.trim().toLowerCase() === "transparent";
  const bg = normalizeHex6(cfg?.bgColor) ?? DEFAULT_PRIMATE_CONFIG.bgColor;
  const bgStyle = isTransparentAlias ? "none" : cfg?.bgStyle;

  let out = `${PANGEN_PREFIX}sp=${species}:p=${palette}:e=${eyes}:m=${mouth}:hw=${headwear}:g=${glasses}:ac=${accessory}:bg=${bg}`;
  if (bgStyle && bgStyle !== "spotlight" && BG_STYLE_SET.has(bgStyle)) {
    out += `:bs=${bgStyle}`;
  }
  if (cfg?.outfit && cfg.outfit !== "none" && OUTFIT_SET.has(cfg.outfit)) {
    out += `:of=${cfg.outfit}`;
  }
  if (
    cfg?.earring &&
    cfg.earring !== "none" &&
    EARRING_SET.has(cfg.earring) &&
    !UNSUPPORTED_EARRING_SPECIES.has(species)
  ) {
    out += `:er=${cfg.earring}`;
  }
  if (cfg?.faceDetail && cfg.faceDetail !== "none" && FACE_DETAIL_SET.has(cfg.faceDetail)) {
    out += `:fd=${cfg.faceDetail}`;
  }
  return out as `pangen:v1:${string}`;
}

export function parsePrimateConfig(value: string): PrimateConfig | null {
  if (!isPrimateAvatarId(value) || value.length > MAX_ID_LENGTH) return null;
  const parts = value.slice(PANGEN_PREFIX.length).split(":");
  if (parts.length < 8 || parts.length > 12) return null;

  const map: Record<string, string> = Object.create(null);
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq <= 0) return null;
    const key = part.slice(0, eq);
    const val = part.slice(eq + 1);
    if (!ALLOWED_ID_KEYS.has(key) || key in map) return null;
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
  if (er && er !== "none" && !UNSUPPORTED_EARRING_SPECIES.has(sp)) {
    config.earring = er as PrimateEarringId;
  }
  if (fd && fd !== "none") {
    config.faceDetail = fd as PrimateFaceDetailId;
  }
  return config;
}
