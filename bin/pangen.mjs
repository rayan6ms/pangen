#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import {
  createPrimateAvatar,
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_BG_STYLES,
  PRIMATE_EYE_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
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
  --bg <hex|transparent> Background hex color (with or without #) or "transparent"
  --bg-style <style>     spotlight | solid | canopy | sunburst | none
  --shape <shape>        square | rounded | circle
  --size <px>            Explicit width/height attributes on <svg>
  --title <text>         Accessible <title> and aria-label
  --flip                 Mirror the avatar horizontally
  --data-uri             Print Data URI instead of raw SVG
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
      case "--size":
        options.size = Number(next());
        break;
      case "--title":
        options.title = next();
        break;
      case "--flip":
        options.flip = true;
        break;
      case "--data-uri":
        mode = "data-uri";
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

  const avatar = createPrimateAvatar(options);
  const output =
    mode === "id" ? `${avatar.id}\n` : mode === "data-uri" ? `${avatar.toDataUri()}\n` : avatar.svg;

  if (outFile) {
    writeFileSync(outFile, output, "utf8");
  } else {
    process.stdout.write(output);
  }
}

main(process.argv.slice(2));
