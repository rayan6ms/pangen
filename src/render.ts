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
import type { PrimateAvatarResult, PrimateConfig, PrimateCreateOptions } from "./types.js";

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

export function renderPrimateSvg(
  config: PrimateConfig,
  opts: { size?: number; title?: string } = {},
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

  const body = [
    `<rect width="256" height="256" fill="#${config.bgColor}"/>`,
    `<circle cx="128" cy="112" r="96" fill="#ffffff" opacity="0.28"/>`,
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

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none"${sizeAttr}>${titleTag}${body}</svg>`.replace(
    />\s+</g,
    "><",
  );
}

export function createPrimateAvatar(options: PrimateCreateOptions = {}): PrimateAvatarResult {
  const config = resolvePrimateConfig(options);
  const svg = renderPrimateSvg(config, { size: options.size, title: options.title });
  const id = serializePrimateConfig(config);
  return {
    config,
    id,
    svg,
    toSvg: () => svg,
    toDataUri: () => svgToDataUri(svg),
  };
}
