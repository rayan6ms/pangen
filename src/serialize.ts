import {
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
  type PrimateBackgroundStyle,
  type PrimateBgColor,
  type PrimateConfig,
  type PrimateEyeId,
  type PrimateGlassesId,
  type PrimateHeadwearId,
  type PrimateMouthId,
  type PrimatePaletteId,
  type PrimateSpeciesId,
} from "./types.js";

export const SPECIES_SET = new Set<string>(PRIMATE_SPECIES_IDS);
export const PALETTE_SET = new Set<string>(PRIMATE_PALETTE_IDS);
export const EYE_SET = new Set<string>(PRIMATE_EYE_IDS);
export const MOUTH_SET = new Set<string>(PRIMATE_MOUTH_IDS);
export const HEADWEAR_SET = new Set<string>(PRIMATE_HEADWEAR_IDS);
export const GLASSES_SET = new Set<string>(PRIMATE_GLASSES_IDS);
export const ACCESSORY_SET = new Set<string>(PRIMATE_ACCESSORY_IDS);
export const BG_SET = new Set<string>(PRIMATE_BG_COLORS);
export const BG_STYLE_SET = new Set<string>(PRIMATE_BG_STYLES);

export const PANGEN_PREFIX = "pangen:v1:";

export function isPrimateAvatarId(value: string): value is `pangen:v1:${string}` {
  return typeof value === "string" && value.startsWith(PANGEN_PREFIX);
}

export function serializePrimateConfig(cfg: PrimateConfig): `pangen:v1:${string}` {
  const parts = [
    `sp=${cfg.species}`,
    `p=${cfg.palette}`,
    `e=${cfg.eyes}`,
    `m=${cfg.mouth}`,
    `hw=${cfg.headwear}`,
    `g=${cfg.glasses}`,
    `ac=${cfg.accessory}`,
    `bg=${cfg.bgColor}`,
  ];
  if (cfg.bgStyle && cfg.bgStyle !== "spotlight" && BG_STYLE_SET.has(cfg.bgStyle)) {
    parts.push(`bs=${cfg.bgStyle}`);
  }
  return `${PANGEN_PREFIX}${parts.join(":")}` as `pangen:v1:${string}`;
}

export function parsePrimateConfig(value: string): PrimateConfig | null {
  if (!isPrimateAvatarId(value) || value.length > 180) return null;
  const parts = value.slice(PANGEN_PREFIX.length).split(":");
  if (parts.length !== 8 && parts.length !== 9) return null;

  const map: Record<string, string> = {};
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq <= 0) return null;
    const key = part.slice(0, eq);
    const val = part.slice(eq + 1);
    if (key in map) return null;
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

  if (
    !SPECIES_SET.has(sp) ||
    !PALETTE_SET.has(p) ||
    !EYE_SET.has(e) ||
    !MOUTH_SET.has(m) ||
    !HEADWEAR_SET.has(hw) ||
    !GLASSES_SET.has(g) ||
    !ACCESSORY_SET.has(ac) ||
    !BG_SET.has(bg) ||
    (bs !== undefined && !BG_STYLE_SET.has(bs)) ||
    (parts.length === 9 && bs === undefined)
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
    bgColor: bg as PrimateBgColor,
  };
  if (bs && bs !== "spotlight") {
    config.bgStyle = bs as PrimateBackgroundStyle;
  }
  return config;
}
