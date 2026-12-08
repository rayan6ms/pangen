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
  BG_STYLE_SET,
  EYE_SET,
  GLASSES_SET,
  HEADWEAR_SET,
  MOUTH_SET,
  normalizeHex6,
  PALETTE_SET,
  serializePrimateConfig,
  SPECIES_SET,
} from "./serialize.js";
import { buildSpeciesGeometry } from "./species.js";
import { PRIMATE_SPECIES_MAP } from "./species-meta.js";
import type {
  PrimateAccessoryId,
  PrimateAvatarResult,
  PrimateBackgroundStyle,
  PrimateConfig,
  PrimateCreateOptions,
  PrimateEyeId,
  PrimateGlassesId,
  PrimateHeadwearId,
  PrimateMouthId,
  PrimatePaletteId,
  PrimateSpeciesId,
} from "./types.js";

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function validOrFallback<T extends string>(val: unknown, allowed: Set<string>, fallback: T): T {
  return typeof val === "string" && allowed.has(val) ? (val as T) : fallback;
}

const DATA_URI_ESCAPE_RE = /[%#<>"\r\n]/g;
const DATA_URI_ESCAPE_MAP: Record<string, string> = {
  "%": "%25",
  "#": "%23",
  "<": "%3C",
  ">": "%3E",
  '"': "'",
  "\r": "",
  "\n": "",
};

/**
 * Encodes an SVG string into a compact, browser-safe UTF-8 Data URI (~33% smaller
 * than `encodeURIComponent` while remaining valid in `<img src>` and CSS `url()`).
 */
export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${svg.replace(DATA_URI_ESCAPE_RE, (ch) => DATA_URI_ESCAPE_MAP[ch] ?? ch)}`;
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

  const rawBg = typeof options.bgColor === "string" ? options.bgColor.trim().toLowerCase() : "";
  const isTransparentAlias = rawBg === "transparent";
  const bgColor = normalizeHex6(options.bgColor) ?? base.bgColor;

  const bgStyle = isTransparentAlias
    ? "none"
    : validOrFallback<PrimateBackgroundStyle>(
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
  if (style === "none") return "";
  const base = `<rect width="256" height="256" fill="#${bgColorHex}"/>`;
  switch (style) {
    case "solid":
      return base;
    case "canopy":
      return `${base}<circle cx="128" cy="112" r="96" fill="#fff" opacity="0.22"/><path d="M-8 56 Q34 26 76 62 Q40 88 -8 56 Z M264 46 Q216 20 180 60 Q218 84 264 46 Z M-12 204 Q32 174 68 206 Q26 232 -12 204 Z M266 196 Q220 168 186 204 Q224 232 266 196 Z" fill="#000" opacity="0.06"/>`;
    case "sunburst":
      return `${base}<g fill="#fff" opacity="0.24"><polygon points="128,128 112,0 144,0"/><polygon points="128,128 214,0 256,36"/><polygon points="128,128 256,112 256,144"/><polygon points="128,128 256,220 214,256"/><polygon points="128,128 144,256 112,256"/><polygon points="128,128 42,256 0,220"/><polygon points="128,128 0,144 0,112"/><polygon points="128,128 0,36 42,0"/></g><circle cx="128" cy="120" r="88" fill="#fff" opacity="0.16"/>`;
    case "spotlight":
    default:
      return `${base}<circle cx="128" cy="112" r="96" fill="#fff" opacity="0.28"/>`;
  }
}

type RenderSvgOptions = {
  size?: number;
  title?: string;
  bgStyle?: PrimateBackgroundStyle;
  bgHex?: string;
  flip?: boolean;
};

function renderResolvedSvg(safe: PrimateConfig, opts: RenderSvgOptions = {}): string {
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

  let a11yAttr: string;
  let titleTag: string;
  if (typeof opts.title === "string" && opts.title.length > 0) {
    const escapedTitle = escapeXml(opts.title);
    a11yAttr = ` role="img" aria-label="${escapedTitle}"`;
    titleTag = `<title>${escapedTitle}</title>`;
  } else {
    a11yAttr = ' aria-hidden="true"';
    titleTag = "";
  }

  const isCheekAccessory = safe.accessory === "bandaid";
  const neckAccessory = isCheekAccessory ? "" : renderAccessory(safe.accessory);
  const cheekAccessory = isCheekAccessory ? renderAccessory(safe.accessory) : "";

  const character =
    geom.back +
    neckAccessory +
    geom.ears +
    geom.head +
    (eyeBack ?? "") +
    renderEyes(safe.eyes, eyeY, eyeScale, darkEyes, eyeSurfaceHex) +
    renderMouth(safe.mouth, mouthY, darkMouth) +
    geom.nose +
    geom.front +
    cheekAccessory +
    renderGlasses(safe.glasses, eyeY, headRx, eyeScale) +
    renderHeadwear(safe.headwear, hatY, headRx, earX);

  const bgHex = normalizeHex6(opts.bgHex) ?? safe.bgColor;
  const bgStyle = validOrFallback<PrimateBackgroundStyle>(
    opts.bgStyle ?? safe.bgStyle,
    BG_STYLE_SET,
    "spotlight",
  );
  const bg = renderBackground(bgHex, bgStyle);
  const transformAttr = opts.flip ? ' transform="translate(256 0) scale(-1 1)"' : "";
  const wrapped = `<g stroke-linecap="round" stroke-linejoin="round"${transformAttr}>${character}</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none"${sizeAttr}${a11yAttr}>${titleTag}${bg}${wrapped}</svg>`;
}

export function renderPrimateSvg(config: PrimateConfig, opts: RenderSvgOptions = {}): string {
  return renderResolvedSvg(resolvePrimateConfig(config), opts);
}

export function createPrimateAvatar(options: PrimateCreateOptions = {}): PrimateAvatarResult {
  const config = resolvePrimateConfig(options);
  const svg = renderResolvedSvg(config, {
    size: options.size,
    title: options.title,
    bgStyle: config.bgStyle,
    bgHex: config.bgColor,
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
