import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import {
  BORDER_WIDTH_DEFAULT,
  BORDER_WIDTH_MAX,
  BORDER_WIDTH_MIN,
  HEX6_RE,
  ID_OPTIONAL_KEYS,
  ID_REQUIRED_KEYS,
  MAX_ID_LENGTH,
  MAX_PNG_SIZE,
  MAX_SVG_SIZE,
} from "../src/validate.ts";

const updatePreview = process.argv.includes("--preview");

rmSync("dist", { recursive: true, force: true });

const entrypoints = [
  "src/index.ts",
  "src/presets.ts",
  "src/meta.ts",
  "src/serialize.ts",
  "src/element.ts",
];

function assertBuild(result, label) {
  if (!result.success) {
    for (const log of result.logs) {
      console.error(log);
    }
    throw new Error(`Build failed for ${label}`);
  }
}

assertBuild(
  await Bun.build({
    entrypoints,
    outdir: "dist",
    format: "esm",
    target: "browser",
    splitting: true,
    minify: true,
  }),
  "ESM entrypoints",
);

await Promise.all(
  entrypoints.map(async (entry) => {
    const name = entry.replace(/^src\//, "").replace(/\.ts$/, "");
    assertBuild(
      await Bun.build({
        entrypoints: [entry],
        outdir: "dist",
        naming: `${name}.cjs`,
        format: "cjs",
        target: "node",
        minify: true,
      }),
      `CJS ${name}`,
    );
  }),
);

execFileSync("bunx", ["tsc", "--emitDeclarationOnly"], { stdio: "inherit" });

// Prune unreferenced internal .d.ts files so only public entrypoint declaration
// graphs ship in the package tarball.
const reachableDts = new Set(
  entrypoints.map((entry) => `${entry.replace(/^src\//, "").replace(/\.ts$/, "")}.d.ts`),
);
const queue = [...reachableDts];
while (queue.length > 0) {
  const file = queue.pop();
  const source = readFileSync(`dist/${file}`, "utf8");
  for (const match of source.matchAll(/(?:from\s+|import\()["']\.\/([^"']+)\.js["']/g)) {
    const dep = `${match[1]}.d.ts`;
    if (!reachableDts.has(dep)) {
      reachableDts.add(dep);
      queue.push(dep);
    }
  }
}
for (const file of readdirSync("dist")) {
  if (file.endsWith(".d.ts") && !reachableDts.has(file)) {
    rmSync(`dist/${file}`);
  }
}

// Mirror .d.ts declarations as .d.cts so CommonJS TypeScript consumers under
// moduleResolution: "node16" / "nodenext" resolve require() types cleanly.
for (const file of readdirSync("dist")) {
  if (!file.endsWith(".d.ts")) continue;
  const source = readFileSync(`dist/${file}`, "utf8");
  const cjsDts = source.replace(/(from\s+|import\()(["']\.\/[^"']+)\.js(["'])/g, "$1$2.cjs$3");
  writeFileSync(`dist/${file.slice(0, -5)}.d.cts`, cjsDts);
}

// Emit canonical schema.json for backend validators in any language (Rust, Python, Go, etc.)
const pkg = await import("../dist/index.js");
const schema = {
  version: 1,
  prefix: pkg.PANGEN_PREFIX,
  maxIdLength: MAX_ID_LENGTH,
  maxSize: MAX_SVG_SIZE,
  maxPngSize: MAX_PNG_SIZE,
  borderWidth: {
    min: BORDER_WIDTH_MIN,
    max: BORDER_WIDTH_MAX,
    default: BORDER_WIDTH_DEFAULT,
  },
  bgPattern: HEX6_RE.source,
  defaults: { ...pkg.DEFAULT_PRIMATE_CONFIG },
  idKeys: {
    required: [...ID_REQUIRED_KEYS],
    optional: [...ID_OPTIONAL_KEYS],
  },
  idKeyFields: {
    sp: "species",
    p: "palettes",
    e: "eyes",
    m: "mouths",
    hw: "headwear",
    g: "glasses",
    ac: "accessories",
    bg: "bgPattern",
    bs: "bgStyles",
    of: "outfits",
    er: "earrings",
    fd: "faceDetails",
  },
  canonicalDefaults: {
    bgStyle: "spotlight",
    outfit: "none",
    earring: "none",
    faceDetail: "none",
  },
  seedVersions: { ...pkg.PRIMATE_SEED_VERSIONS },
  groups: [...pkg.PRIMATE_GROUPS],
  speciesGroups: Object.fromEntries(pkg.PRIMATE_SPECIES_LIST.map((s) => [s.id, s.group])),
  presets: pkg.PRIMATE_PRESETS.map((p) => p.id),
  species: [...pkg.PRIMATE_SPECIES_IDS],
  palettes: [...pkg.PRIMATE_PALETTE_IDS],
  eyes: [...pkg.PRIMATE_EYE_IDS],
  mouths: [...pkg.PRIMATE_MOUTH_IDS],
  headwear: [...pkg.PRIMATE_HEADWEAR_IDS],
  glasses: [...pkg.PRIMATE_GLASSES_IDS],
  accessories: [...pkg.PRIMATE_ACCESSORY_IDS],
  outfits: [...pkg.PRIMATE_OUTFIT_IDS],
  earrings: [...pkg.PRIMATE_EARRING_IDS],
  faceDetails: [...pkg.PRIMATE_FACE_DETAIL_IDS],
  earringCompatibleSpecies: pkg.PRIMATE_SPECIES_LIST.filter((s) => s.supportsEarrings).map(
    (s) => s.id,
  ),
  bgColors: [...pkg.PRIMATE_BG_COLORS],
  bgTones: {
    light: pkg.PRIMATE_BG_OPTIONS.filter((b) => b.tone === "light").map((b) => b.id),
    dark: pkg.PRIMATE_BG_OPTIONS.filter((b) => b.tone === "dark").map((b) => b.id),
  },
  bgStyles: [...pkg.PRIMATE_BG_STYLES],
  shapes: [...pkg.PRIMATE_SHAPES],
  clipModes: [...pkg.PRIMATE_CLIP_MODES],
};
writeFileSync("dist/schema.json", `${JSON.stringify(schema, null, 2)}\n`);

function escapeXmlText(text) {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

if (updatePreview) {
  // Refresh README preview SVG sheet and project icon
  mkdirSync("assets", { recursive: true });
  const chimpPreset = pkg.PRIMATE_PRESETS.find((p) => p.id === "primate-chimpanzee");
  if (!chimpPreset) throw new Error("Missing primate-chimpanzee preset");
  const iconSvg = pkg.createPrimateAvatar({
    ...chimpPreset.config,
    shape: "circle",
    clipMode: "defs",
    border: { color: chimpPreset.ring, width: 10 },
    size: 256,
    title: "pangen",
  }).svg;
  writeFileSync("assets/icon.svg", iconSvg);

  const cells = pkg.PRIMATE_PRESETS.map((p, i) => {
    const svg = pkg.createPrimateAvatar(p.config).svg;
    const x = (i % 5) * 196;
    const y = Math.floor(i / 5) * 218;
    const inner = svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    return `<g transform="translate(${x + 16} ${y + 12})"><defs><clipPath id="pg${i}"><circle cx="86" cy="86" r="82"/></clipPath></defs><g clip-path="url(#pg${i})"><g transform="translate(4 4) scale(${164 / 256})">${inner}</g></g><circle cx="86" cy="86" r="82" fill="none" stroke="#2f374a" stroke-width="3"/><text x="86" y="192" text-anchor="middle" fill="#f4f3ee" font-family="system-ui,-apple-system,sans-serif" font-size="13.5" font-weight="700">${escapeXmlText(p.labelEn)}</text></g>`;
  }).join("");
  const previewSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="988" height="888" viewBox="0 0 988 888" fill="none"><rect width="988" height="888" rx="20" fill="#0d0f14"/>${cells}</svg>`;
  writeFileSync("assets/preview.svg", previewSvg);
}
