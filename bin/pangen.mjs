#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import {
  createPrimateAvatar,
  parsePrimateConfig,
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
  PRIMATE_PRESETS,
  PRIMATE_SHAPES,
  PRIMATE_SPECIES_IDS,
  serializePrimateConfig,
} from "../dist/index.js";

const HELP = `pangen — Procedural primate SVG avatar generator

Usage:
  pangen [seed] [options]

Options:
  --seed <string>        Deterministic seed (or pass as first positional arg)
  --id <pangen:v1:...>   Base avatar from a serialized pangen ID
  --preset <id>          Base avatar from a curated preset (see --list presets)
  --species <id>         Primate species (e.g. gorilla, emperor-tamarin, tarsier)
  --palette <id>         Coat palette (natural, golden, frost, midnight, jungle, berry)
  --eyes <id>            Eye expression
  --mouth <id>           Mouth expression
  --headwear <id>        Headwear item
  --glasses <id>         Eyewear item
  --accessory <id>       Neck or cheek accessory
  --outfit <id>          Torso outfit (hoodie, tuxedo, hawaiian, sweater, space-suit, jersey)
  --earring <id>         Earrings (gold-hoop, double-hoop, star-drop, pearl, lightning)
  --face-detail <id>     Face detail (blush, freckles, scar, star-sticker, sweat-drop, war-paint)
  --bg <hex|transparent> Background hex color (with or without #) or "transparent"
  --bg-style <style>     spotlight | solid | canopy | sunburst | rings | dots | stripes | none
  --shape <shape>        square | rounded | circle
  --clip-mode <mode>     css (default, zero <defs>) | defs (<clipPath> for resvg/Inkscape)
  --border <hex>         Outer border/ring hex color (matching --shape)
  --border-width <px>    Outer border width in viewBox units (1-24, default 8)
  --accent-color <hex>   Tint themeable headwear, glasses, outfits, earrings, face details, accessories
  --animate              Enable subtle idle SVG CSS animations
  --size <px>            Explicit width/height attributes on <svg>
  --title <text>         Accessible <title> and aria-label
  --flip                 Mirror the avatar horizontally

Seed Constraints:
  --seed-mode <mode>     curated (default, v2) | unrestricted (legacy, v1)
  --group <name>         Limit seeded species to group (repeatable: great-ape, old-world, new-world, prosimian)
  --bg-tone <tone>       Limit seeded backgrounds to light | dark | all
  --natural-only         Force natural species palette when seeding
  --no-headwear          Disable headwear when seeding
  --no-glasses           Disable glasses when seeding
  --no-accessory         Disable accessories when seeding
  --no-outfit            Disable outfits when seeding
  --no-earring           Disable earrings when seeding
  --no-face-detail       Disable face details when seeding

Output Modes:
  --data-uri             Print compact UTF-8 Data URI instead of raw SVG
  --base64               Print Base64 Data URI instead of raw SVG
  --print-id             Print serialized pangen:v1:... ID instead of SVG
  -o, --out <file>       Write output to a file instead of stdout
  --list [trait]         List valid IDs (species, palettes, eyes, mouths, headwear, glasses,
                         accessories, outfits, earrings, face-details, groups, bg, bg-styles,
                         shapes, clip-modes, presets)
  -v, --version          Print version
  -h, --help             Show this help message
`;

const LISTS = Object.assign(Object.create(null), {
  species: PRIMATE_SPECIES_IDS,
  palettes: PRIMATE_PALETTE_IDS,
  eyes: PRIMATE_EYE_IDS,
  mouths: PRIMATE_MOUTH_IDS,
  headwear: PRIMATE_HEADWEAR_IDS,
  glasses: PRIMATE_GLASSES_IDS,
  accessories: PRIMATE_ACCESSORY_IDS,
  outfits: PRIMATE_OUTFIT_IDS,
  earrings: PRIMATE_EARRING_IDS,
  "face-details": PRIMATE_FACE_DETAIL_IDS,
  groups: PRIMATE_GROUPS,
  bg: PRIMATE_BG_COLORS,
  "bg-styles": PRIMATE_BG_STYLES,
  shapes: PRIMATE_SHAPES,
  "clip-modes": PRIMATE_CLIP_MODES,
  presets: PRIMATE_PRESETS.map((p) => p.id),
});

const HEX6_RE = /^#?[0-9a-f]{6}$/i;
const BG_TONES = ["all", "light", "dark"];
const PRESET_MAP = new Map(PRIMATE_PRESETS.map((p) => [p.id, p]));

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function validateEnum(flag, value, allowed, listName) {
  if (!allowed.includes(value)) {
    const hint = listName
      ? `Run "pangen --list ${listName}" to see valid values.`
      : `Valid: ${allowed.join(", ")}.`;
    fail(`Invalid ${flag} "${value}". ${hint}`);
  }
  return value;
}

function validateHex(flag, value, allowTransparent = false) {
  const trimmed = value.trim();
  if (allowTransparent && trimmed.toLowerCase() === "transparent") return "transparent";
  if (!HEX6_RE.test(trimmed)) {
    const extra = allowTransparent ? ' or "transparent"' : "";
    fail(`Invalid ${flag} "${value}". Expected a 6-digit hex color${extra}.`);
  }
  return trimmed;
}

function validatePositiveNumber(flag, raw) {
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) {
    fail(`Invalid ${flag} "${raw}". Expected a positive number.`);
  }
  return value;
}

function validateBorderWidth(flag, raw) {
  const value = validatePositiveNumber(flag, raw);
  if (value < 1 || value > 24) {
    fail(`Invalid ${flag} "${raw}". Expected a number between 1 and 24.`);
  }
  return value;
}

function readVersion() {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  return pkg.version;
}

function main(argv) {
  const options = {};
  const seedOptions = {};
  let hasSeedOptions = false;
  let borderColor = null;
  let borderWidth = undefined;
  let presetId = null;
  let explicitId = false;
  let outFile = null;
  let mode = "svg";
  let positionalOnly = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) {
        fail(`Missing value for ${arg}`);
      }
      i += 1;
      return argv[i];
    };

    if (positionalOnly) {
      if (options.seed === undefined) {
        options.seed = arg;
      } else {
        fail(`Unexpected positional argument: ${arg}`);
      }
      continue;
    }

    switch (arg) {
      case "--":
        positionalOnly = true;
        break;
      case "-h":
      case "--help":
        process.stdout.write(HELP);
        return;
      case "-v":
      case "--version":
        process.stdout.write(`${readVersion()}\n`);
        return;
      case "--list": {
        const key = argv[i + 1] && !argv[i + 1].startsWith("-") ? argv[++i] : "species";
        const items = Object.hasOwn(LISTS, key) ? LISTS[key] : undefined;
        if (!items) {
          fail(`Unknown list "${key}". Valid: ${Object.keys(LISTS).join(", ")}`);
        }
        process.stdout.write(`${items.join("\n")}\n`);
        return;
      }
      case "--seed":
        if (options.seed !== undefined) {
          fail("Specify seed either positionally or with --seed, not both.");
        }
        options.seed = next();
        break;
      case "--seed-mode": {
        const value = next();
        if (value !== "curated" && value !== "unrestricted") {
          fail("Expected --seed-mode curated or unrestricted");
        }
        seedOptions.mode = value;
        hasSeedOptions = true;
        break;
      }
      case "--id": {
        const value = next();
        if (!parsePrimateConfig(value)) {
          fail(`Invalid --id "${value}". Expected a valid pangen:v1:... ID.`);
        }
        options.id = value;
        explicitId = true;
        break;
      }
      case "--preset": {
        const value = next();
        if (!PRESET_MAP.has(value)) {
          fail(`Invalid ${arg} "${value}". Run "pangen --list presets" to see valid values.`);
        }
        presetId = value;
        break;
      }
      case "--species":
        options.species = validateEnum(arg, next(), PRIMATE_SPECIES_IDS, "species");
        break;
      case "--palette":
        options.palette = validateEnum(arg, next(), PRIMATE_PALETTE_IDS, "palettes");
        break;
      case "--eyes":
        options.eyes = validateEnum(arg, next(), PRIMATE_EYE_IDS, "eyes");
        break;
      case "--mouth":
        options.mouth = validateEnum(arg, next(), PRIMATE_MOUTH_IDS, "mouths");
        break;
      case "--headwear":
        options.headwear = validateEnum(arg, next(), PRIMATE_HEADWEAR_IDS, "headwear");
        break;
      case "--glasses":
        options.glasses = validateEnum(arg, next(), PRIMATE_GLASSES_IDS, "glasses");
        break;
      case "--accessory":
        options.accessory = validateEnum(arg, next(), PRIMATE_ACCESSORY_IDS, "accessories");
        break;
      case "--outfit":
        options.outfit = validateEnum(arg, next(), PRIMATE_OUTFIT_IDS, "outfits");
        break;
      case "--earring":
        options.earring = validateEnum(arg, next(), PRIMATE_EARRING_IDS, "earrings");
        break;
      case "--face-detail":
        options.faceDetail = validateEnum(arg, next(), PRIMATE_FACE_DETAIL_IDS, "face-details");
        break;
      case "--bg":
      case "--bg-color":
        options.bgColor = validateHex(arg, next(), true);
        break;
      case "--bg-style":
        options.bgStyle = validateEnum(arg, next(), PRIMATE_BG_STYLES, "bg-styles");
        break;
      case "--shape":
        options.shape = validateEnum(arg, next(), PRIMATE_SHAPES, "shapes");
        break;
      case "--clip-mode":
        options.clipMode = validateEnum(arg, next(), PRIMATE_CLIP_MODES, "clip-modes");
        break;
      case "--border":
        borderColor = validateHex(arg, next());
        break;
      case "--border-width":
        borderWidth = validateBorderWidth(arg, next());
        break;
      case "--accent-color":
        options.accentColor = validateHex(arg, next());
        break;
      case "--animate":
        options.animate = true;
        break;
      case "--size":
        options.size = validatePositiveNumber(arg, next());
        break;
      case "--title":
        options.title = next();
        break;
      case "--flip":
        options.flip = true;
        break;
      case "--group":
        seedOptions.groups = [
          ...(seedOptions.groups ?? []),
          validateEnum(arg, next(), PRIMATE_GROUPS, "groups"),
        ];
        hasSeedOptions = true;
        break;
      case "--bg-tone":
        seedOptions.bgTone = validateEnum(arg, next(), BG_TONES);
        hasSeedOptions = true;
        break;
      case "--natural-only":
        seedOptions.naturalWeight = 1;
        hasSeedOptions = true;
        break;
      case "--no-headwear":
        seedOptions.headwearChance = 0;
        hasSeedOptions = true;
        break;
      case "--no-glasses":
        seedOptions.glassesChance = 0;
        hasSeedOptions = true;
        break;
      case "--no-accessory":
        seedOptions.accessoryChance = 0;
        hasSeedOptions = true;
        break;
      case "--no-outfit":
        seedOptions.outfitChance = 0;
        hasSeedOptions = true;
        break;
      case "--no-earring":
        seedOptions.earringChance = 0;
        hasSeedOptions = true;
        break;
      case "--no-face-detail":
        seedOptions.faceDetailChance = 0;
        hasSeedOptions = true;
        break;
      case "--data-uri":
        mode = "data-uri";
        break;
      case "--base64":
        mode = "base64";
        break;
      case "--print-id":
        mode = "id";
        break;
      case "-o":
      case "--out":
        outFile = next();
        break;
      default:
        if (arg.startsWith("-")) {
          fail(`Unknown option: ${arg}\nRun "pangen --help" for usage.`);
        }
        if (options.seed === undefined) {
          options.seed = arg;
        } else {
          fail(`Unexpected positional argument: ${arg}`);
        }
        break;
    }
  }

  if (explicitId && presetId) {
    fail("Cannot combine --id and --preset.");
  }
  if (presetId) {
    options.id = serializePrimateConfig(PRESET_MAP.get(presetId).config);
  }
  if (hasSeedOptions) {
    if (options.id !== undefined) {
      fail("Seed constraint flags cannot be combined with --id or --preset.");
    }
    if (options.seed === undefined) {
      fail("Seed constraint flags require a seed (positional or --seed <string>).");
    }
    options.seedOptions = seedOptions;
  }
  if (borderWidth !== undefined && !borderColor) {
    fail("--border-width requires --border <hex>.");
  }
  if (borderColor) {
    options.border =
      borderWidth !== undefined && Number.isFinite(borderWidth)
        ? { color: borderColor, width: borderWidth }
        : borderColor;
  }

  const avatar = createPrimateAvatar(options);
  const output =
    mode === "id"
      ? `${avatar.id}\n`
      : mode === "data-uri"
        ? `${avatar.toDataUri()}\n`
        : mode === "base64"
          ? `${avatar.toBase64DataUri()}\n`
          : avatar.svg;

  if (outFile) {
    try {
      writeFileSync(outFile, output, "utf8");
    } catch (err) {
      fail(`Failed to write "${outFile}": ${err instanceof Error ? err.message : String(err)}`);
    }
  } else {
    process.stdout.write(output);
  }
}

main(process.argv.slice(2));
