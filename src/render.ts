import {
  renderAccessory,
  renderEyes,
  renderGlasses,
  renderHeadwear,
  renderMouth,
} from "./features.js";
import { resolveSpeciesColors } from "./palettes.js";
import { DEFAULT_PRIMATE_CONFIG } from "./presets.js";
import { configFromSeed } from "./seed.js";
import { serializePrimateConfig } from "./serialize.js";
import { buildSpeciesGeometry, PRIMATE_SPECIES_MAP } from "./species.js";
import type {
  PrimateAvatarResult,
  PrimateBackgroundStyle,
  PrimateConfig,
  PrimateCreateOptions,
} from "./types.js";

function escapeXml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function resolvePrimateConfig(options: PrimateCreateOptions = {}): PrimateConfig {
  const base = options.seed !== undefined ? configFromSeed(options.seed) : DEFAULT_PRIMATE_CONFIG;
  return {
    species: options.species ?? base.species,
    palette: options.palette ?? base.palette,
    eyes: options.eyes ?? base.eyes,
    mouth: options.mouth ?? base.mouth,
    headwear: options.headwear ?? base.headwear,
    glasses: options.glasses ?? base.glasses,
    accessory: options.accessory ?? base.accessory,
    bgColor: options.bgColor ?? base.bgColor,
  };
}

function renderBackground(bgColor: string, style: PrimateBackgroundStyle): string {
  const base = `<rect width="256" height="256" fill="#${bgColor}"/>`;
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
  opts: { size?: number; title?: string; bgStyle?: PrimateBackgroundStyle; flip?: boolean } = {},
): string {
  const meta = PRIMATE_SPECIES_MAP[config.species];
  const colors = resolveSpeciesColors(meta.natural, config.palette);
  const geom = buildSpeciesGeometry(config.species, colors);
  const { eyeY, eyeScale, mouthY, hatY, eyeBack, darkEyes, darkMouth } = geom.anchors;

  const sizeAttr =
    typeof opts.size === "number" && Number.isFinite(opts.size) && opts.size > 0
      ? ` width="${Math.round(opts.size)}" height="${Math.round(opts.size)}"`
      : "";
  const titleTag = opts.title ? `<title>${escapeXml(opts.title)}</title>` : "";

  const isCheekAccessory = config.accessory === "bandaid";
  const neckAccessory = isCheekAccessory ? "" : renderAccessory(config.accessory);
  const cheekAccessory = isCheekAccessory ? renderAccessory(config.accessory) : "";

  const character = [
    geom.back,
    neckAccessory,
    geom.ears,
    geom.head,
    eyeBack ?? "",
    renderEyes(config.eyes, eyeY, eyeScale, darkEyes),
    renderMouth(config.mouth, mouthY, darkMouth),
    geom.nose,
    geom.front,
    cheekAccessory,
    renderGlasses(config.glasses, eyeY),
    renderHeadwear(config.headwear, hatY),
  ]
    .filter(Boolean)
    .join("");

  const bg = renderBackground(config.bgColor, opts.bgStyle ?? "spotlight");
  const wrapped = opts.flip ? `<g transform="translate(256 0) scale(-1 1)">${character}</g>` : character;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none"${sizeAttr}>${titleTag}${bg}${wrapped}</svg>`.replace(
    />\s+</g,
    "><",
  );
}

export function createPrimateAvatar(options: PrimateCreateOptions = {}): PrimateAvatarResult {
  const config = resolvePrimateConfig(options);
  const svg = renderPrimateSvg(config, {
    size: options.size,
    title: options.title,
    bgStyle: options.bgStyle,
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
