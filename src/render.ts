import {
  fitForehead,
  renderAccessory,
  renderBrows,
  renderEarrings,
  renderEyes,
  renderFaceDetail,
  renderGlasses,
  renderHeadwear,
  renderMedalRibbon,
  renderMouth,
  renderOutfit,
} from "./features.js";
import { hexLuminance, isDarkColor, resolveSpeciesColors } from "./palettes.js";
import { svgToPngBlob } from "./png.js";
import { DEFAULT_PRIMATE_CONFIG } from "./defaults.js";
import { seedWithOverrides } from "./seed.js";
import { parsePrimateConfig, serializePrimateConfig } from "./serialize.js";
import { buildSpeciesGeometry, INK } from "./species.js";
import { PRIMATE_SPECIES_MAP } from "./species-meta.js";
import type {
  PrimateAvatarResult,
  PrimateBackgroundStyle,
  PrimateBorderOption,
  PrimateClipMode,
  PrimateConfig,
  PrimateCreateOptions,
  PrimateRenderOptions,
  PrimateShape,
  SpeciesColors,
} from "./types.js";
import {
  ACCESSORY_SET,
  applyCanonicalOptionals,
  BG_STYLE_SET,
  BORDER_WIDTH_DEFAULT,
  BORDER_WIDTH_MAX,
  BORDER_WIDTH_MIN,
  CLIP_MODE_SET,
  EARRING_SET,
  EYE_SET,
  FACE_DETAIL_SET,
  GLASSES_SET,
  HEADWEAR_SET,
  isTransparentBg,
  MAX_SVG_SIZE,
  MOUTH_SET,
  normalizeHex6,
  OUTFIT_SET,
  PALETTE_SET,
  SHAPE_SET,
  SPECIES_SET,
  validOrFallback,
} from "./validate.js";

export function stripInvalidXmlChars(text: string): string {
  let cleaned = "";
  let start = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = i + 1 < text.length ? text.charCodeAt(i + 1) : 0;
      if (next >= 0xdc00 && next <= 0xdfff) {
        i += 1;
        continue;
      }
      cleaned += text.slice(start, i);
      start = i + 1;
      continue;
    }
    const invalid =
      (code < 0x20 && code !== 0x09 && code !== 0x0a && code !== 0x0d) ||
      (code >= 0xdc00 && code <= 0xdfff) ||
      code === 0xfffe ||
      code === 0xffff;
    if (invalid) {
      cleaned += text.slice(start, i);
      start = i + 1;
    }
  }
  return start === 0 ? text : cleaned + text.slice(start);
}

function escapeXmlEntities(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const DATA_URI_COMPACT_RE = /[%#<>"\\\t\r\n\f\u2028\u2029]/g;
const DATA_URI_FALLBACK_RE = /[%#<>"'\\\t\r\n\f\u2028\u2029]/g;
const DATA_URI_ESCAPE_MAP: Record<string, string> = {
  "%": "%25",
  "#": "%23",
  "<": "%3C",
  ">": "%3E",
  '"': "'",
  "'": "%27",
  "\\": "%5C",
  "\t": "%09",
  "\r": "%0D",
  "\n": "%0A",
  "\f": "%0C",
  "\u2028": "%E2%80%A8",
  "\u2029": "%E2%80%A9",
};

/**
 * Encodes an SVG string into a compact, browser-safe UTF-8 Data URI (~33% smaller
 * than `encodeURIComponent` while remaining valid in `<img src>` and double-quoted CSS `url("...")`).
 */
export function svgToDataUri(svg: string): string {
  if (!svg.includes("'")) {
    return `data:image/svg+xml;charset=utf-8,${svg.replace(DATA_URI_COMPACT_RE, (ch) => DATA_URI_ESCAPE_MAP[ch] ?? ch)}`;
  }
  return `data:image/svg+xml;charset=utf-8,${svg.replace(DATA_URI_FALLBACK_RE, (ch) => (ch === '"' ? "%22" : (DATA_URI_ESCAPE_MAP[ch] ?? ch)))}`;
}

const TEXT_ENCODER = /*#__PURE__*/ new TextEncoder();

/**
 * Encodes an SVG string into a Base64 Data URI (`data:image/svg+xml;base64,...`).
 * Works identically in browsers, Bun, Deno, and Node 16+ without Node-specific globals.
 */
export function svgToBase64DataUri(svg: string): string {
  const bytes = TEXT_ENCODER.encode(svg);
  const chunks: string[] = [];
  for (let i = 0; i < bytes.length; i += 0x4000) {
    chunks.push(String.fromCharCode(...bytes.subarray(i, i + 0x4000)));
  }
  return `data:image/svg+xml;base64,${btoa(chunks.join(""))}`;
}

/**
 * Resolves and strictly sanitizes partial options into a valid PrimateConfig.
 * Precedence: explicit traits > parsed `id` > `seed` > `DEFAULT_PRIMATE_CONFIG`.
 * Never throws or injects unescaped markup even if called with untrusted JS input.
 */
export function resolvePrimateConfig(options?: PrimateCreateOptions): PrimateConfig {
  const input = options ?? {};
  const fromId = typeof input.id === "string" ? parsePrimateConfig(input.id) : null;
  const fixed = fixedTraits(input);
  const base =
    fromId ??
    (typeof input.seed === "string"
      ? seedWithOverrides(input.seed, input.seedOptions, fixed)
      : DEFAULT_PRIMATE_CONFIG);

  const {
    species,
    palette,
    eyes,
    mouth,
    headwear,
    glasses,
    accessory,
    outfit,
    earring,
    faceDetail,
  } = { ...base, ...fixed };

  const isTransparentAlias = isTransparentBg(input.bgColor);
  const explicitBgHex = isTransparentAlias ? null : normalizeHex6(input.bgColor);
  const bgColor = explicitBgHex ?? base.bgColor;
  const fallbackBgStyle: PrimateBackgroundStyle =
    explicitBgHex && base.bgStyle === "none" ? "spotlight" : (base.bgStyle ?? "spotlight");

  const bgStyle = isTransparentAlias
    ? "none"
    : validOrFallback<PrimateBackgroundStyle>(input.bgStyle, BG_STYLE_SET, fallbackBgStyle);

  return applyCanonicalOptionals(
    {
      species,
      palette,
      eyes,
      mouth,
      headwear,
      glasses,
      accessory,
      bgColor,
    },
    { bgStyle, outfit, earring, faceDetail },
  );
}

function fixedTraits(options: PrimateCreateOptions): Partial<PrimateConfig> {
  const fixed: Partial<PrimateConfig> = {};
  if (options.species && SPECIES_SET.has(options.species)) fixed.species = options.species;
  if (options.palette && PALETTE_SET.has(options.palette)) fixed.palette = options.palette;
  if (options.eyes && EYE_SET.has(options.eyes)) fixed.eyes = options.eyes;
  if (options.mouth && MOUTH_SET.has(options.mouth)) fixed.mouth = options.mouth;
  if (options.headwear && HEADWEAR_SET.has(options.headwear)) fixed.headwear = options.headwear;
  if (options.glasses && GLASSES_SET.has(options.glasses)) fixed.glasses = options.glasses;
  if (options.accessory && ACCESSORY_SET.has(options.accessory))
    fixed.accessory = options.accessory;
  if (options.outfit && OUTFIT_SET.has(options.outfit)) fixed.outfit = options.outfit;
  if (options.earring && EARRING_SET.has(options.earring)) fixed.earring = options.earring;
  if (options.faceDetail && FACE_DETAIL_SET.has(options.faceDetail))
    fixed.faceDetail = options.faceDetail;
  return fixed;
}

function renderBackground(bgColorHex: string, style: PrimateBackgroundStyle): string {
  if (style === "none") return "";
  const base = `<rect width="256" height="256" fill="#${bgColorHex}"/>`;
  const darkBg = isDarkColor(bgColorHex);
  switch (style) {
    case "solid":
      return base;
    case "canopy": {
      const spotOpacity = darkBg ? "0.1" : "0.22";
      const leafFill = darkBg ? "#fff" : "#000";
      const leafOpacity = darkBg ? "0.08" : "0.06";
      return `${base}<circle cx="128" cy="112" r="96" fill="#fff" opacity="${spotOpacity}"/><path d="M-8 56 Q34 26 76 62 Q40 88 -8 56 Z M264 46 Q216 20 180 60 Q218 84 264 46 Z M-12 204 Q32 174 68 206 Q26 232 -12 204 Z M266 196 Q220 168 186 204 Q224 232 266 196 Z" fill="${leafFill}" opacity="${leafOpacity}"/>`;
    }
    case "sunburst": {
      const rayOpacity = darkBg ? "0.1" : "0.24";
      const glowOpacity = darkBg ? "0.08" : "0.16";
      return `${base}<g fill="#fff" opacity="${rayOpacity}"><polygon points="128,128 112,0 144,0"/><polygon points="128,128 214,0 256,36"/><polygon points="128,128 256,112 256,144"/><polygon points="128,128 256,220 214,256"/><polygon points="128,128 144,256 112,256"/><polygon points="128,128 42,256 0,220"/><polygon points="128,128 0,144 0,112"/><polygon points="128,128 0,36 42,0"/></g><circle cx="128" cy="120" r="88" fill="#fff" opacity="${glowOpacity}"/>`;
    }
    case "rings": {
      const ringOpacity = darkBg ? "0.12" : "0.28";
      return `${base}<g stroke="#fff" stroke-width="10" opacity="${ringOpacity}"><circle cx="128" cy="128" r="56"/><circle cx="128" cy="128" r="86"/><circle cx="128" cy="128" r="116"/></g>`;
    }
    case "dots": {
      const dotFill = darkBg ? "#fff" : "#000";
      const dotOpacity = darkBg ? "0.1" : "0.07";
      return `${base}<g fill="${dotFill}" opacity="${dotOpacity}"><circle cx="28" cy="28" r="7"/><circle cx="84" cy="28" r="7"/><circle cx="172" cy="28" r="7"/><circle cx="228" cy="28" r="7"/><circle cx="56" cy="76" r="7"/><circle cx="200" cy="76" r="7"/><circle cx="28" cy="128" r="7"/><circle cx="228" cy="128" r="7"/><circle cx="56" cy="180" r="7"/><circle cx="200" cy="180" r="7"/><circle cx="28" cy="228" r="7"/><circle cx="228" cy="228" r="7"/></g>`;
    }
    case "stripes": {
      const stripeFill = darkBg ? "#fff" : "#000";
      const stripeOpacity = darkBg ? "0.08" : "0.05";
      return `${base}<g stroke="${stripeFill}" stroke-width="18" opacity="${stripeOpacity}"><path d="M-32 64 L64 -32 M-32 128 L128 -32 M-32 192 L192 -32 M-32 256 L256 -32 M32 256 L256 32 M96 256 L256 96 M160 256 L256 160 M224 256 L256 224"/></g>`;
    }
    case "spotlight":
    default:
      return `${base}<circle cx="128" cy="112" r="96" fill="#fff" opacity="${darkBg ? "0.12" : "0.28"}"/>`;
  }
}

function shapeClipAttr(shape: PrimateShape): string {
  if (shape === "circle") return ' clip-path="circle(50%)"';
  if (shape === "rounded") return ' clip-path="inset(0 round 18.75%)"';
  return "";
}

function shapeClipDefs(shape: PrimateShape): { defs: string; id: string } | null {
  if (shape === "circle") {
    return {
      id: "pg-clip-circle",
      defs: '<defs><clipPath id="pg-clip-circle"><circle cx="128" cy="128" r="128"/></clipPath></defs>',
    };
  }
  if (shape === "rounded") {
    return {
      id: "pg-clip-rounded",
      defs: '<defs><clipPath id="pg-clip-rounded"><rect width="256" height="256" rx="48"/></clipPath></defs>',
    };
  }
  return null;
}

function resolveBorder(border: PrimateBorderOption | undefined) {
  if (!border) return;
  const rawColor = typeof border === "string" ? border : border.color;
  const hex = normalizeHex6(rawColor);
  if (!hex) return;

  const rawWidth =
    typeof border === "string" ? BORDER_WIDTH_DEFAULT : (border.width ?? BORDER_WIDTH_DEFAULT);
  const width =
    typeof rawWidth === "number" && Number.isFinite(rawWidth)
      ? Math.round(Math.min(BORDER_WIDTH_MAX, Math.max(BORDER_WIDTH_MIN, rawWidth)) * 10) / 10
      : BORDER_WIDTH_DEFAULT;
  return { hex, width };
}

const BORDER_OVERDRAW = 4;

function roundCoord(n: number): number {
  return Math.round(n * 100) / 100;
}

function renderBorder(hex: string, width: number, shape: PrimateShape): string {
  const half = width / 2;

  if (shape === "circle") {
    const shift = BORDER_OVERDRAW / 2;
    const strokeWidth = roundCoord(width + BORDER_OVERDRAW);
    return `<circle cx="128" cy="128" r="${roundCoord(128 - half + shift)}" stroke="#${hex}" stroke-width="${strokeWidth}"/>`;
  }
  if (shape === "rounded") {
    const shift = BORDER_OVERDRAW / 2;
    const strokeWidth = roundCoord(width + BORDER_OVERDRAW);
    const pos = roundCoord(half - shift);
    const dim = roundCoord(256 - width + BORDER_OVERDRAW);
    const rx = roundCoord(Math.max(0, 48 - half + shift));
    return `<rect x="${pos}" y="${pos}" width="${dim}" height="${dim}" rx="${rx}" stroke="#${hex}" stroke-width="${strokeWidth}"/>`;
  }
  return `<rect x="${half}" y="${half}" width="${256 - width}" height="${256 - width}" stroke="#${hex}" stroke-width="${width}"/>`;
}

function applyColorOverrides(
  base: SpeciesColors,
  overrides: Partial<SpeciesColors> | undefined,
): SpeciesColors {
  if (!overrides) return base;
  let merged: SpeciesColors | null = null;
  for (const key of [
    "fur",
    "furDark",
    "furLight",
    "face",
    "faceShadow",
    "earInner",
    "accent",
    "accentAlt",
    "nose",
    "mane",
  ] as const) {
    const hex = normalizeHex6(overrides[key]);
    if (hex) {
      if (!merged) merged = { ...base };
      merged[key] = `#${hex}`;
    }
  }
  return merged ?? base;
}

const ANIMATE_STYLE =
  "<style>@media (prefers-reduced-motion:no-preference){@keyframes pg-blink{0%,92%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}@keyframes pg-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}.pg-eyes{animation:pg-blink 4.6s ease-in-out infinite}.pg-halo{animation:pg-float 3s ease-in-out infinite}}</style>";

function pairedOutfitTint({ headwear, glasses, outfit }: PrimateConfig): string | undefined {
  if (outfit === "hoodie" && headwear === "headphones") return "#2563a5";
  if (outfit === "sweater" && headwear === "beanie") return "#9f234c";
  if (outfit === "hawaiian" && (headwear === "explorer" || glasses === "aviator")) return "#0d9488";
  if (outfit === "jersey" && headwear === "cap") return "#1d4ed8";
}

function renderResolvedSvg(safe: PrimateConfig, opts?: PrimateRenderOptions): string {
  const renderOpts = opts ?? {};
  const meta = PRIMATE_SPECIES_MAP[safe.species];
  const resolvedColors = resolveSpeciesColors(meta.natural, safe.palette);
  const colors = applyColorOverrides(resolvedColors, renderOpts.colors);
  const opaqueLenses = safe.glasses === "pixel" || safe.glasses === "shades";
  const geomEyes =
    opaqueLenses && safe.eyes !== "curious" && safe.eyes !== "fierce" && safe.eyes !== "tears"
      ? "bright"
      : safe.eyes;
  const geom = buildSpeciesGeometry(safe.species, colors, geomEyes);
  const {
    eyeY,
    eyeScale,
    mouthY,
    cheekY: naturalCheekY = Math.round((eyeY + mouthY) / 2),
    headRx = 58,
    faceRx = 45,
    earX = 72,
    headphoneY,
    longRuff = false,
    cheekSurface = "face",
    earLobe,
    wideShoulders = false,
    eyeBack,
    eyeSurface = "face",
    eyelidSurface = eyeSurface,
    mouthSurface = "face",
  } = geom.anchors;

  const eyeSurfaceHex = eyeSurface === "accent" ? colors.accent : colors.face;
  const eyelidFillHex = eyelidSurface === "accent" ? colors.accent : colors.face;
  const cheekSurfaceHex = cheekSurface === "accent" ? colors.accent : colors.face;
  const darkFace = isDarkColor(colors.face);
  const darkEyes = eyeSurface === "face" ? darkFace : isDarkColor(eyeSurfaceHex);
  const darkMouth = mouthSurface === "face" ? darkFace : isDarkColor(colors.accent);
  const eyeLuminance =
    safe.glasses === "aviator" || safe.glasses === "visor" ? hexLuminance(eyeSurfaceHex) : 0;
  const forehead = fitForehead(safe.eyes, safe.glasses, safe.headwear, geom.anchors);
  const cheekY =
    safe.glasses === "none"
      ? naturalCheekY
      : Math.max(naturalCheekY, eyeY + (eyeScale > 1.1 ? 34 : 29));

  const safeShape = validOrFallback<PrimateShape>(renderOpts.shape, SHAPE_SET, "square");
  const safeClipMode = validOrFallback<PrimateClipMode>(renderOpts.clipMode, CLIP_MODE_SET, "css");
  const accentHex = normalizeHex6(renderOpts.accentColor);
  const accentCss = accentHex ? `#${accentHex}` : undefined;
  const animate = renderOpts.animate === true;

  const size =
    typeof renderOpts.size === "number" && Number.isFinite(renderOpts.size) && renderOpts.size > 0
      ? Math.min(MAX_SVG_SIZE, Math.max(1, Math.round(renderOpts.size)))
      : undefined;
  const sizeAttr = size ? ` width="${size}" height="${size}"` : "";

  const cleanTitle =
    typeof renderOpts.title === "string" ? stripInvalidXmlChars(renderOpts.title) : "";
  let a11yAttr: string;
  let titleTag: string;
  if (cleanTitle.length > 0) {
    const escapedTitle = escapeXmlEntities(cleanTitle);
    a11yAttr = ` role="img" aria-label="${escapedTitle}"`;
    titleTag = `<title>${escapedTitle}</title>`;
  } else {
    a11yAttr = ' aria-hidden="true"';
    titleTag = "";
  }

  const defsClip = safeClipMode === "defs" ? shapeClipDefs(safeShape) : null;
  const clipAttr = defsClip ? "" : shapeClipAttr(safeShape);
  const blinks =
    animate &&
    !opaqueLenses &&
    safe.eyes !== "happy" &&
    safe.eyes !== "sleepy" &&
    safe.eyes !== "tears";
  const hasAnimatedTarget = blinks || (animate && safe.headwear === "halo");
  const styleTag = hasAnimatedTarget ? ANIMATE_STYLE : "";

  const isCheekAccessory = safe.accessory === "bandaid";
  const mouthProp = safe.mouth === "banana-bite" || safe.mouth === "bubblegum";
  const neckAccessory = isCheekAccessory ? "" : renderAccessory(safe.accessory, accentCss);
  const withMedal = safe.accessory === "collar";
  const ribbon = withMedal ? renderMedalRibbon(accentCss, longRuff) : "";
  const cheekAccessory = isCheekAccessory
    ? renderAccessory(safe.accessory, accentCss, Math.max(cheekY, eyeY + 23), mouthProp, faceRx)
    : "";
  const outfitMarkup = renderOutfit(
    safe.outfit,
    wideShoulders,
    accentCss ?? pairedOutfitTint(safe),
    withMedal,
  );
  const neck = `<path d="M104 164 Q110 190 98 204 H158 Q146 190 152 164" fill="${colors.furDark}" stroke="${INK}" stroke-width="4"/>`;
  const torsoLayer = outfitMarkup || geom.shoulders;
  const earringMarkup =
    safe.headwear === "headphones" ? "" : renderEarrings(safe.earring, earLobe, accentCss);
  const faceDetailMarkup = renderFaceDetail(
    safe.faceDetail,
    eyeY,
    cheekY,
    headRx,
    faceRx,
    cheekSurface === "accent" ? isDarkColor(colors.accent) : darkFace,
    accentCss,
    isCheekAccessory,
    mouthProp,
    eyeScale,
    cheekSurfaceHex,
  );
  const parseBgOverride = (raw: unknown): "transparent" | string | null =>
    isTransparentBg(raw) ? "transparent" : normalizeHex6(raw);
  const bgOverride = parseBgOverride(renderOpts.bgHex) ?? parseBgOverride(renderOpts.bgColor);
  const isTransparentBgHex = bgOverride === "transparent";
  const explicitBgHex = bgOverride && !isTransparentBgHex ? bgOverride : null;
  const bgHex = explicitBgHex ?? safe.bgColor;
  const baseBgStyle = validOrFallback<PrimateBackgroundStyle>(
    safe.bgStyle,
    BG_STYLE_SET,
    "spotlight",
  );
  const fallbackBgStyle: PrimateBackgroundStyle =
    explicitBgHex && baseBgStyle === "none" ? "spotlight" : baseBgStyle;
  const bgStyle = isTransparentBgHex
    ? "none"
    : validOrFallback<PrimateBackgroundStyle>(renderOpts.bgStyle, BG_STYLE_SET, fallbackBgStyle);

  const eyeGroupInner =
    (opaqueLenses ? "" : (eyeBack ?? "")) +
    renderEyes(safe.eyes, eyeY, eyeScale, darkEyes, eyelidFillHex, false, opaqueLenses);
  const eyeLayer = blinks
    ? `<g class="pg-eyes" style="transform-origin:128px ${eyeY}px">${eyeGroupInner}</g>`
    : eyeGroupInner;
  const browRidgeMarkup = geom.browRidge
    ? forehead.ridgeDy
      ? `<g transform="translate(0 ${forehead.ridgeDy})">${geom.browRidge}</g>`
      : geom.browRidge
    : "";

  const character =
    (geom.tail ?? "") +
    neck +
    torsoLayer +
    ribbon +
    geom.back +
    neckAccessory +
    geom.ears +
    geom.head +
    earringMarkup +
    eyeLayer +
    renderMouth(safe.mouth, mouthY, darkMouth) +
    geom.nose +
    geom.front +
    (renderBrows(safe.eyes, forehead.top, geom.anchors, colors) || browRidgeMarkup) +
    (safe.faceDetail === "sweat-drop" ? "" : faceDetailMarkup) +
    cheekAccessory +
    renderGlasses(safe.glasses, eyeY, headRx, eyeScale, accentCss, {
      darkSurface: darkEyes,
      tintOpacity: eyeLuminance > 0.12 && eyeLuminance < 0.36 ? 0.18 : 0.35,
    }) +
    (safe.faceDetail === "sweat-drop" ? faceDetailMarkup : "") +
    renderHeadwear(safe.headwear, forehead.hatY, headRx, earX, accentCss, {
      animate,
      darkBackground: safe.headwear === "halo" && bgStyle !== "none" && isDarkColor(bgHex),
      headphoneY,
    });

  const bg = renderBackground(bgHex, bgStyle);
  const border = resolveBorder(renderOpts.border);
  const inset = border?.width ?? 0;
  const fit = inset ? `translate(${inset} ${inset}) scale(${(256 - 2 * inset) / 256})` : "";
  const flip = renderOpts.flip ? "translate(256 0) scale(-1 1)" : "";
  const transform = [fit, flip].filter(Boolean).join(" ");
  const transformAttr = transform ? ` transform="${transform}"` : "";
  const wrapped = `<g stroke-linecap="round" stroke-linejoin="round"${transformAttr}>${character}</g>`;
  const borderMarkup = border ? renderBorder(border.hex, border.width, safeShape) : "";
  const content = `${bg}${wrapped}${borderMarkup}`;
  const body = defsClip
    ? `${defsClip.defs}<g clip-path="url(#${defsClip.id})" filter="opacity(1)">${content}</g>`
    : content;
  const isolateAttr = defsClip ? "" : ' filter="opacity(1)"';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none"${sizeAttr}${isolateAttr}${clipAttr}${a11yAttr}>${titleTag}${styleTag}${body}</svg>`;
}

export function renderPrimateSvg(config: PrimateConfig, opts: PrimateRenderOptions = {}): string {
  const safe = config
    ? resolvePrimateConfig({
        species: config.species,
        palette: config.palette,
        eyes: config.eyes,
        mouth: config.mouth,
        headwear: config.headwear,
        glasses: config.glasses,
        accessory: config.accessory,
        bgColor: config.bgColor,
        bgStyle: config.bgStyle,
        outfit: config.outfit,
        earring: config.earring,
        faceDetail: config.faceDetail,
      })
    : DEFAULT_PRIMATE_CONFIG;
  return renderResolvedSvg(safe, opts);
}

/**
 * Parses a serialized `pangen:v1:...` ID and renders its SVG, or returns `null` if invalid.
 */
export function renderFromId(id: string, opts: PrimateRenderOptions = {}): string | null {
  const parsed = parsePrimateConfig(id);
  if (!parsed) return null;
  return renderResolvedSvg(parsed, opts);
}

export function createPrimateAvatar(options?: PrimateCreateOptions): PrimateAvatarResult {
  const input = options ?? {};
  const config = resolvePrimateConfig(input);
  const svg = renderResolvedSvg(config, {
    size: input.size,
    title: input.title,
    flip: input.flip,
    shape: input.shape,
    clipMode: input.clipMode,
    border: input.border,
    accentColor: input.accentColor,
    colors: input.colors,
    animate: input.animate,
  });
  const id = serializePrimateConfig(config);
  return {
    config,
    id,
    svg,
    toSvg: () => svg,
    toDataUri: () => svgToDataUri(svg),
    toBase64DataUri: () => svgToBase64DataUri(svg),
    toPngBlob: (size?: number) => svgToPngBlob(svg, size),
  };
}
