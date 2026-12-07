import {
  renderAccessory,
  renderEyes,
  renderGlasses,
  renderHeadwear,
  renderMouth,
} from "./features.js";
import { isDarkColor, resolveSpeciesColors } from "./palettes.js";
import { DEFAULT_PRIMATE_CONFIG } from "./presets.js";
import { configFromSeed } from "./seed.js";
import {
  ACCESSORY_SET,
  BG_SET,
  BG_STYLE_SET,
  EYE_SET,
  GLASSES_SET,
  HEADWEAR_SET,
  MOUTH_SET,
  PALETTE_SET,
  serializePrimateConfig,
  SPECIES_SET,
} from "./serialize.js";
import { buildSpeciesGeometry, PRIMATE_SPECIES_MAP } from "./species.js";
import type {
  PrimateAccessoryId,
  PrimateAvatarResult,
  PrimateBackgroundStyle,
  PrimateBgColor,
  PrimateConfig,
  PrimateCreateOptions,
  PrimateEyeId,
  PrimateGlassesId,
  PrimateHeadwearId,
  PrimateMouthId,
  PrimatePaletteId,
  PrimateSpeciesId,
} from "./types.js";

const HEX6_RE = /^[0-9a-f]{6}$/;

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function compactMarkup(svgFragment: string): string {
  return svgFragment.replace(/>\s+</g, "><").trim();
}

function normalizeHexColor(raw: unknown, fallback: string): string {
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim().replace(/^#/, "").toLowerCase();
  return HEX6_RE.test(trimmed) ? trimmed : fallback;
}

function validOrFallback<T extends string>(val: unknown, allowed: Set<string>, fallback: T): T {
  return typeof val === "string" && allowed.has(val) ? (val as T) : fallback;
}

export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Resolves and strictly sanitizes partial options into a valid PrimateConfig.
 * Never throws or injects unescaped markup even if called with untrusted JS input.
 */
export function resolvePrimateConfig(options: PrimateCreateOptions = {}): PrimateConfig {
  const base =
    typeof options.seed === "string" ? configFromSeed(options.seed) : DEFAULT_PRIMATE_CONFIG;

  const species = validOrFallback<PrimateSpeciesId>(options.species, SPECIES_SET, base.species);
  const palette = validOrFallback<PrimatePaletteId>(options.palette, PALETTE_SET, base.palette);
  const eyes = validOrFallback<PrimateEyeId>(options.eyes, EYE_SET, base.eyes);
  const mouth = validOrFallback<PrimateMouthId>(options.mouth, MOUTH_SET, base.mouth);
  const headwear = validOrFallback<PrimateHeadwearId>(
    options.headwear,
    HEADWEAR_SET,
    base.headwear,
  );
  const glasses = validOrFallback<PrimateGlassesId>(options.glasses, GLASSES_SET, base.glasses);
  const accessory = validOrFallback<PrimateAccessoryId>(
    options.accessory,
    ACCESSORY_SET,
    base.accessory,
  );
  const bgColor = validOrFallback<PrimateBgColor>(
    typeof options.bgColor === "string"
      ? options.bgColor.trim().replace(/^#/, "").toLowerCase()
      : undefined,
    BG_SET,
    base.bgColor,
  );
  const bgStyle = validOrFallback<PrimateBackgroundStyle>(
    options.bgStyle,
    BG_STYLE_SET,
    base.bgStyle ?? "spotlight",
  );

  const resolved: PrimateConfig = {
    species,
    palette,
    eyes,
    mouth,
    headwear,
    glasses,
    accessory,
    bgColor,
  };
  if (bgStyle !== "spotlight") {
    resolved.bgStyle = bgStyle;
  }
  return resolved;
}

function renderBackground(bgColorHex: string, style: PrimateBackgroundStyle): string {
  const base = `<rect width="256" height="256" fill="#${bgColorHex}"/>`;
  switch (style) {
    case "solid":
      return base;
    case "canopy":
      return `${base}<circle cx="128" cy="112" r="96" fill="#ffffff" opacity="0.22"/><path d="M-8 56 Q34 26 76 62 Q40 88 -8 56 Z M264 46 Q216 20 180 60 Q218 84 264 46 Z M-12 204 Q32 174 68 206 Q26 232 -12 204 Z M266 196 Q220 168 186 204 Q224 232 266 196 Z" fill="#000000" opacity="0.06"/>`;
    case "sunburst":
      return `${base}<g fill="#ffffff" opacity="0.24"><polygon points="128,128 112,0 144,0"/><polygon points="128,128 214,0 256,36"/><polygon points="128,128 256,112 256,144"/><polygon points="128,128 256,220 214,256"/><polygon points="128,128 144,256 112,256"/><polygon points="128,128 42,256 0,220"/><polygon points="128,128 0,144 0,112"/><polygon points="128,128 0,36 42,0"/></g><circle cx="128" cy="120" r="88" fill="#ffffff" opacity="0.16"/>`;
    case "spotlight":
    default:
      return `${base}<circle cx="128" cy="112" r="96" fill="#ffffff" opacity="0.28"/>`;
  }
}

export function renderPrimateSvg(
  config: PrimateConfig,
  opts: {
    size?: number;
    title?: string;
    bgStyle?: PrimateBackgroundStyle;
    bgHex?: string;
    flip?: boolean;
  } = {},
): string {
  const safe = resolvePrimateConfig(config);
  const meta = PRIMATE_SPECIES_MAP[safe.species];
  const colors = resolveSpeciesColors(meta.natural, safe.palette);
  const geom = buildSpeciesGeometry(safe.species, colors);
  const {
    eyeY,
    eyeScale,
    mouthY,
    hatY,
    headRx = 58,
    earX = 72,
    eyeBack,
    eyeSurface = "face",
    mouthSurface = "face",
  } = geom.anchors;

  const eyeSurfaceHex = eyeSurface === "accent" ? colors.accent : colors.face;
  const mouthSurfaceHex = mouthSurface === "accent" ? colors.accent : colors.face;
  const darkEyes = isDarkColor(eyeSurfaceHex);
  const darkMouth = isDarkColor(mouthSurfaceHex);

  const sizeAttr =
    typeof opts.size === "number" && Number.isFinite(opts.size) && opts.size > 0
      ? ` width="${Math.round(opts.size)}" height="${Math.round(opts.size)}"`
      : "";
  const titleTag =
    typeof opts.title === "string" && opts.title.length > 0
      ? `<title>${escapeXml(opts.title)}</title>`
      : "";

  const isCheekAccessory = safe.accessory === "bandaid";
  const neckAccessory = isCheekAccessory ? "" : renderAccessory(safe.accessory);
  const cheekAccessory = isCheekAccessory ? renderAccessory(safe.accessory) : "";

  const character = compactMarkup(
    [
      geom.back,
      neckAccessory,
      geom.ears,
      geom.head,
      eyeBack ?? "",
      renderEyes(safe.eyes, eyeY, eyeScale, darkEyes, eyeSurfaceHex),
      renderMouth(safe.mouth, mouthY, darkMouth),
      geom.nose,
      geom.front,
      cheekAccessory,
      renderGlasses(safe.glasses, eyeY, headRx),
      renderHeadwear(safe.headwear, hatY, headRx, earX),
    ]
      .filter(Boolean)
      .join(""),
  );

  const bgHex = normalizeHexColor(opts.bgHex ?? safe.bgColor, safe.bgColor);
  const bgStyle = validOrFallback<PrimateBackgroundStyle>(
    opts.bgStyle ?? safe.bgStyle,
    BG_STYLE_SET,
    "spotlight",
  );
  const bg = renderBackground(bgHex, bgStyle);
  const wrapped = opts.flip
    ? `<g transform="translate(256 0) scale(-1 1)">${character}</g>`
    : character;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none"${sizeAttr}>${titleTag}${bg}${wrapped}</svg>`;
}

export function createPrimateAvatar(options: PrimateCreateOptions = {}): PrimateAvatarResult {
  const config = resolvePrimateConfig(options);
  const customBgHex = normalizeHexColor(options.bgColor, config.bgColor);
  const svg = renderPrimateSvg(config, {
    size: options.size,
    title: options.title,
    bgStyle: options.bgStyle ?? config.bgStyle,
    bgHex: customBgHex,
    flip: options.flip,
  });
  const id = serializePrimateConfig(config);
  return {
    config,
    id,
    svg,
    toSvg: () => svg,
    toDataUri: () => svgToDataUri(svg),
  };
}
