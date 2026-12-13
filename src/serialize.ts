import { DEFAULT_PRIMATE_CONFIG } from "./defaults.js";
import type {
  PrimateAccessoryId,
  PrimateConfig,
  PrimateEyeId,
  PrimateGlassesId,
  PrimateHeadwearId,
  PrimateMouthId,
  PrimatePaletteId,
  PrimateSpeciesId,
} from "./types.js";
import {
  ACCESSORY_SET,
  ALLOWED_ID_KEYS,
  applyCanonicalOptionals,
  BG_STYLE_SET,
  EARRING_SET,
  EYE_SET,
  FACE_DETAIL_SET,
  GLASSES_SET,
  HEADWEAR_SET,
  HEX6_RE,
  isTransparentBg,
  MAX_ID_LENGTH,
  MOUTH_SET,
  normalizeHex6,
  OUTFIT_SET,
  PALETTE_SET,
  SPECIES_SET,
  validOrFallback,
} from "./validate.js";

export const PANGEN_PREFIX = "pangen:v1:";

export function isPrimateAvatarId(value: string): value is `pangen:v1:${string}` {
  return typeof value === "string" && value.startsWith(PANGEN_PREFIX);
}

export function serializePrimateConfig(cfg: PrimateConfig): `pangen:v1:${string}` {
  const canonical = applyCanonicalOptionals(
    {
      species: validOrFallback<PrimateSpeciesId>(
        cfg?.species,
        SPECIES_SET,
        DEFAULT_PRIMATE_CONFIG.species,
      ),
      palette: validOrFallback<PrimatePaletteId>(
        cfg?.palette,
        PALETTE_SET,
        DEFAULT_PRIMATE_CONFIG.palette,
      ),
      eyes: validOrFallback<PrimateEyeId>(cfg?.eyes, EYE_SET, DEFAULT_PRIMATE_CONFIG.eyes),
      mouth: validOrFallback<PrimateMouthId>(cfg?.mouth, MOUTH_SET, DEFAULT_PRIMATE_CONFIG.mouth),
      headwear: validOrFallback<PrimateHeadwearId>(
        cfg?.headwear,
        HEADWEAR_SET,
        DEFAULT_PRIMATE_CONFIG.headwear,
      ),
      glasses: validOrFallback<PrimateGlassesId>(
        cfg?.glasses,
        GLASSES_SET,
        DEFAULT_PRIMATE_CONFIG.glasses,
      ),
      accessory: validOrFallback<PrimateAccessoryId>(
        cfg?.accessory,
        ACCESSORY_SET,
        DEFAULT_PRIMATE_CONFIG.accessory,
      ),
      bgColor: normalizeHex6(cfg?.bgColor) ?? DEFAULT_PRIMATE_CONFIG.bgColor,
    },
    {
      bgStyle: isTransparentBg(cfg?.bgColor) ? "none" : cfg?.bgStyle,
      outfit: cfg?.outfit,
      earring: cfg?.earring,
      faceDetail: cfg?.faceDetail,
    },
  );

  let out = `${PANGEN_PREFIX}sp=${canonical.species}:p=${canonical.palette}:e=${canonical.eyes}:m=${canonical.mouth}:hw=${canonical.headwear}:g=${canonical.glasses}:ac=${canonical.accessory}:bg=${canonical.bgColor}`;
  if (canonical.bgStyle) out += `:bs=${canonical.bgStyle}`;
  if (canonical.outfit) out += `:of=${canonical.outfit}`;
  if (canonical.earring) out += `:er=${canonical.earring}`;
  if (canonical.faceDetail) out += `:fd=${canonical.faceDetail}`;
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

  return applyCanonicalOptionals(
    {
      species: sp as PrimateSpeciesId,
      palette: p as PrimatePaletteId,
      eyes: e as PrimateEyeId,
      mouth: m as PrimateMouthId,
      headwear: hw as PrimateHeadwearId,
      glasses: g as PrimateGlassesId,
      accessory: ac as PrimateAccessoryId,
      bgColor: bg,
    },
    { bgStyle: bs, outfit: of, earring: er, faceDetail: fd },
  );
}
