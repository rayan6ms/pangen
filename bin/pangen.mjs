#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import {
  createPrimateAvatar,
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
  PRIMATE_PRESETS,
  PRIMATE_SHAPES,
  PRIMATE_SPECIES_IDS,
} from "../dist/index.js";

const HELP = `pangen — Procedural primate SVG avatar generator

Usage:
  pangen [seed] [options]

Options:
  --seed <string>        Deterministic seed (or pass as first positional arg)
  --id <pangen:v1:...>   Base avatar from a serialized pangen ID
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
  --border <hex>         Outer border/ring hex color (matching --shape)
  --border-width <px>    Outer border width in viewBox units (1-24, default 8)
  --accent-color <hex>   Tint themeable headwear, glasses, and accessories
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

Output Modes:
  --data-uri             Print compact UTF-8 Data URI instead of raw SVG
  --base64               Print Base64 Data URI instead of raw SVG
  --print-id             Print serialized pangen:v1:... ID instead of SVG
  -o, --out <file>       Write output to a file instead of stdout
  --list [trait]         List valid IDs (species, palettes, eyes, mouths, headwear,
                         glasses, accessories, bg, bg-styles, shapes, presets)
  -v, --version          Print version
  -h, --help             Show this help message
`;

const LISTS = {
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
  bg: PRIMATE_BG_COLORS,
  "bg-styles": PRIMATE_BG_STYLES,
  shapes: PRIMATE_SHAPES,
  presets: PRIMATE_PRESETS.map((p) => p.id),
};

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
  let outFile = null;
  let mode = "svg";

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) {
        process.stderr.write(`Missing value for ${arg}\n`);
        process.exit(1);
      }
      i += 1;
      return argv[i];
    };

    switch (arg) {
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
        const items = LISTS[key];
        if (!items) {
          process.stderr.write(`Unknown list "${key}". Valid: ${Object.keys(LISTS).join(", ")}\n`);
          process.exit(1);
        }
        process.stdout.write(`${items.join("\n")}\n`);
        return;
      }
      case "--seed":
        options.seed = next();
        break;
      case "--seed-mode": {
        const value = next();
        if (value !== "curated" && value !== "unrestricted") {
          process.stderr.write("Expected --seed-mode curated or unrestricted\n");
          process.exit(1);
        }
        seedOptions.mode = value;
        hasSeedOptions = true;
        break;
      }
      case "--id":
        options.id = next();
        break;
      case "--species":
        options.species = next();
        break;
      case "--palette":
        options.palette = next();
        break;
      case "--eyes":
        options.eyes = next();
        break;
      case "--mouth":
        options.mouth = next();
        break;
      case "--headwear":
        options.headwear = next();
        break;
      case "--glasses":
        options.glasses = next();
        break;
      case "--accessory":
        options.accessory = next();
        break;
      case "--outfit":
        options.outfit = next();
        break;
      case "--earring":
        options.earring = next();
        break;
      case "--face-detail":
        options.faceDetail = next();
        break;
      case "--bg":
      case "--bg-color":
        options.bgColor = next();
        break;
      case "--bg-style":
        options.bgStyle = next();
        break;
      case "--shape":
        options.shape = next();
        break;
      case "--border":
        borderColor = next();
        break;
      case "--border-width":
        borderWidth = Number(next());
        break;
      case "--accent-color":
        options.accentColor = next();
        break;
      case "--animate":
        options.animate = true;
        break;
      case "--size":
        options.size = Number(next());
        break;
      case "--title":
        options.title = next();
        break;
      case "--flip":
        options.flip = true;
        break;
      case "--group":
        seedOptions.groups = [...(seedOptions.groups ?? []), next()];
        hasSeedOptions = true;
        break;
      case "--bg-tone":
        seedOptions.bgTone = next();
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
          process.stderr.write(`Unknown option: ${arg}\nRun "pangen --help" for usage.\n`);
          process.exit(1);
        }
        if (options.seed === undefined) {
          options.seed = arg;
        }
        break;
    }
  }

  if (hasSeedOptions) {
    options.seedOptions = seedOptions;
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
    writeFileSync(outFile, output, "utf8");
  } else {
    process.stdout.write(output);
  }
}

main(process.argv.slice(2));
