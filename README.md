# pangen

Zero-dependency procedural SVG primate avatar generator featuring **20 distinct primate species** and **380M+ combinations** — crisp at 36px mobile badges and 4K displays alike.

![pangen 20 primate species gallery](./assets/preview.svg)

## Why `pangen`?

Most open-source avatar libraries either generate human portraits or generic geometric shapes. `pangen` generates expressive, unmistakably distinct primates — great apes, Old World monkeys, Brazilian/New World primates, and prosimians — with:

- **Zero runtime dependencies** & **zero network calls**
- **Zero `<defs>` ID collisions** when multiple SVGs are inlined on the same page
- **Strict XSS sanitization** & **WCAG contrast** across all 120 species × palette combinations
- **Tree-shakeable ESM & CJS subpath exports** (`pangen/meta`, `pangen/presets`, `pangen/serialize`, `pangen/schema.json`)
- **Built-in CLI** & browser **PNG export** helper

## Installation

```bash
bun add pangen
# or
npm install pangen
```

## Species Roster (20)

- **Great Apes:** Gorilla, Orangutan, Chimpanzee, Bonobo, Gibbon
- **Old World Monkeys:** Mandrill, Proboscis Monkey, Snow Macaque, Baboon, Colobus
- **New World / Brazilian Primates:** Golden Lion Tamarin (*Mico-Leão-Dourado*), Emperor Tamarin (*Sagui-Imperador*), Capuchin (*Macaco-Prego*), Marmoset (*Sagui*), Howler Monkey (*Bugio*), Bald Uakari (*Uacari-Branco*), Squirrel Monkey (*Macaco-de-Cheiro*), Spider Monkey (*Macaco-Aranha*)
- **Prosimians:** Ring-Tailed Lemur, Tarsier

## Trait System

- **20 species** × **6 coat palettes** (`natural`, `golden`, `frost`, `midnight`, `jungle`, `berry`) × **10 eye expressions** × **10 mouths** × **10 headwear items** × **6 glasses** × **6 accessories** × **18 curated backgrounds** (12 light pastels + 6 dark/rich tones, plus any 6-digit hex or `"transparent"`) × **5 background styles** (`"spotlight" | "solid" | "canopy" | "sunburst" | "none"`)
- Render modifiers: `shape` (`"square" | "rounded" | "circle"`), `flip`, `size`, and accessible `title` (`role="img"`, `aria-label`, and `<title>`).

## Usage

```ts
import {
  createPrimateAvatar,
  parsePrimateConfig,
  renderFromId,
  svgToPngBlob,
} from "pangen";

// 1. Deterministic from any username or seed
const avatar = createPrimateAvatar({ seed: "player-42" });
const dataUri = avatar.toDataUri();

// 2. Constrained deterministic generation
const newWorld = createPrimateAvatar({
  seed: "player-42",
  seedOptions: {
    groups: ["new-world"],
    bgTone: "dark",
    glassesChance: 0,
    naturalWeight: 1,
  },
  shape: "circle",
});

// 3. Explicit customization (custom hex or transparent background)
const emperor = createPrimateAvatar({
  species: "emperor-tamarin",
  palette: "natural",
  eyes: "starry",
  mouth: "smile",
  headwear: "crown",
  glasses: "monocle",
  accessory: "bowtie",
  bgColor: "#1e1b4b",
  bgStyle: "sunburst",
  shape: "rounded",
  title: "Emperor Tamarin",
});

// 4. Compact, strictly validated ID round-trip for database storage
// "pangen:v1:sp=emperor-tamarin:p=natural:e=starry:m=smile:hw=crown:g=monocle:ac=bowtie:bg=1e1b4b:bs=sunburst"
const parsed = parsePrimateConfig(emperor.id);
const restored = createPrimateAvatar({ id: emperor.id, flip: true });
const svgOrNull = renderFromId(emperor.id, { size: 128, shape: "circle" });

// 5. Browser PNG export (Canvas API)
const pngBlob = await svgToPngBlob(emperor.svg, 512);
```

## Subpath Exports (ESM & CJS)

| Import Path | Contents | Purpose |
| --- | --- | --- |
| `pangen` | Full generator, presets, metadata, serializer, `svgToPngBlob` | Default entry point |
| `pangen/presets` | `PRIMATE_PRESETS`, `DEFAULT_PRIMATE_CONFIG` | Curated 20-species presets (~5 KB) |
| `pangen/meta` | `PRIMATE_SPECIES_LIST`, `PRIMATE_SPECIES_MAP`, `PRIMATE_*_OPTIONS` | Picker labels & swatches without SVG renderer (~9 KB) |
| `pangen/serialize` | `parsePrimateConfig`, `serializePrimateConfig`, `isPrimateAvatarId` | Lightweight backend ID validation (~2.5 KB) |
| `pangen/schema.json` | Canonical JSON allowlists & version | Language-agnostic validation (Rust, Go, Python, etc.) |

## CLI

```bash
# Generate deterministic SVG to stdout or file
npx pangen "player-42" -o avatar.svg

# Customize traits, shape, and transparency
npx pangen --species tarsier --headwear crown --bg transparent --shape circle -o tarsier.svg

# Print compact serialized ID or Data URI
npx pangen "player-42" --print-id
npx pangen "player-42" --data-uri

# List valid values for any trait
npx pangen --list species
```

## API Reference

### `createPrimateAvatar(options?: PrimateCreateOptions): PrimateAvatarResult`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | Serialized `pangen:v1:...` ID used as base config (explicit traits override it) |
| `seed` | `string` | — | Deterministic seed string (fills omitted traits when `id` is absent/invalid) |
| `seedOptions` | `SeedOptions` | — | Constraints for `seed`: `species`, `groups`, `palettes`, `naturalWeight`, `headwearChance`, `glassesChance`, `accessoryChance`, `bgColors`, `bgTone`, `bgStyleChance` |
| `species` | `PrimateSpeciesId` | `"gorilla"` | One of 20 primate species |
| `palette` | `PrimatePaletteId` | `"natural"` | Coat color theme |
| `eyes` | `PrimateEyeId` | `"bright"` | Eye expression |
| `mouth` | `PrimateMouthId` | `"smirk"` | Mouth expression |
| `headwear` | `PrimateHeadwearId` | `"none"` | Hat/crown/headphones/etc. |
| `glasses` | `PrimateGlassesId` | `"none"` | Eyewear |
| `accessory` | `PrimateAccessoryId` | `"none"` | Neck or cheek accessory |
| `bgColor` | `PrimateBgColor \| "transparent" \| string` | `"dbeafe"` | Preset hex, any 6-digit hex (with or without `#`), or `"transparent"` |
| `bgStyle` | `"spotlight" \| "solid" \| "canopy" \| "sunburst" \| "none"` | `"spotlight"` | Background pattern (`"none"` = transparent) |
| `shape` | `"square" \| "rounded" \| "circle"` | `"square"` | Outer clipping shape (zero `<defs>` IDs) |
| `size` | `number` | — | Explicit `width`/`height` attributes (scalable `viewBox`-only by default) |
| `title` | `string` | — | XML-escaped `<title>` + `role="img"` + `aria-label` (`aria-hidden="true"` when omitted) |
| `flip` | `boolean` | `false` | Mirrors the portrait horizontally |

### Other Core Exports

- `renderPrimateSvg(config, opts?)` — Renders a `PrimateConfig` directly to an SVG string.
- `renderFromId(id, opts?)` — Parses a `pangen:v1:...` ID and renders its SVG, or returns `null` if invalid.
- `resolvePrimateConfig(options?)` — Sanitizes and resolves partial options into a valid `PrimateConfig`.
- `configFromSeed(seed, options?)` — Deterministically generates a `PrimateConfig` from a seed string.
- `serializePrimateConfig(config)` / `parsePrimateConfig(id)` / `isPrimateAvatarId(value)` — Compact, strictly validated ID serialization.
- `svgToDataUri(svg)` — Minimal UTF-8 SVG Data URI encoder.
- `svgToPngBlob(svg, size?)` — Browser Canvas PNG rasterizer.

## Development

```bash
bun install
bun run verify
```

Open [`demo/index.html`](./demo/index.html) over any local static server (e.g. `bunx serve .`) for the interactive Primate Studio playground (SVG & PNG download, ID import, and URL hash sharing).

## License

[MIT](./LICENSE)
