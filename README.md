<div align="center">
  <img src="https://raw.githubusercontent.com/rayan6ms/pangen/main/assets/icon.svg" alt="pangen" width="96" height="96" />
  <h1>pangen</h1>
  <p>
    Zero-dependency procedural SVG avatar generator with <strong>20 primate species</strong>, curated seeded looks, and fully customizable traits.
  </p>
  <p>
    <strong>Interactive Playground:</strong> <a href="https://rayan6ms.github.io/pangen/">rayan6ms.github.io/pangen</a>
  </p>
</div>

![pangen 20 primate species gallery](https://raw.githubusercontent.com/rayan6ms/pangen/main/assets/preview.svg)

## Why `pangen`?

Most open-source avatar libraries either generate human portraits or generic geometric shapes. `pangen` generates expressive, unmistakably distinct primates — great apes, Old World monkeys, Brazilian/New World primates, and prosimians — with:

- **Zero runtime dependencies** & **zero network calls**
- **Zero `<defs>` ID collisions** when multiple SVGs are inlined on the same page
- **Strict XSS sanitization** & **WCAG contrast** across all 120 species × palette combinations
- **Tree-shakeable ESM & CJS subpath exports** (`@rayan6ms/pangen/meta`, `@rayan6ms/pangen/presets`, `@rayan6ms/pangen/serialize`, `@rayan6ms/pangen/element`, `@rayan6ms/pangen/schema.json`)
- **Built-in Web Component**, **CLI**, **collision-free rosters**, and **PNG export**

## Installation

```bash
bun add @rayan6ms/pangen
# or
npm install @rayan6ms/pangen
```

## Species Roster (20)

- **Great Apes:** Gorilla, Orangutan, Chimpanzee, Bonobo, Gibbon
- **Old World Monkeys:** Mandrill, Proboscis Monkey, Snow Macaque, Baboon, Colobus
- **New World / Brazilian Primates:** Golden Lion Tamarin (*Mico-Leão-Dourado*), Emperor Tamarin (*Sagui-Imperador*), Capuchin (*Macaco-Prego*), Marmoset (*Sagui*), Howler Monkey (*Bugio*), Bald Uakari (*Uacari-Branco*), Squirrel Monkey (*Macaco-de-Cheiro*), Spider Monkey (*Macaco-Aranha*)
- **Prosimians:** Ring-Tailed Lemur, Tarsier

## Trait System

- **20 species** × **6 coat palettes** (`natural`, `golden`, `frost`, `midnight`, `jungle`, `berry`) × **14 eye expressions** × **14 mouths** × **14 headwear items** × **8 glasses** × **8 accessories** × **7 torso outfits** × **6 earring styles** *(species-aware)* × **7 face details** × **18 curated backgrounds** × **8 background styles**
- Render modifiers: `shape` (`"square" | "rounded" | "circle"`), `border`, `accentColor`, `colors` overrides, `animate`, `flip`, `size`, and accessible `title` (`role="img"`, `aria-label`, and `<title>`).

## Seed modes and compatibility

**Upgrading from 0.5.2?** The same seed can now produce a different look. Existing `pangen:v1:` IDs still describe the same traits. Store the ID rather than just the seed when an avatar must keep its look.

- **Curated (v2, default)** pairs expressions and chooses from coordinated looks. For example, a graduation cap can go with round glasses and a bow tie. Tarsiers keep their eyes visible, mandrills keep their cheek markings clear, and mouth props stay away from the emperor tamarin's moustache. Banana bite never rolls in this mode. Dark coats get light backgrounds unless you specify `bgTone` or `bgColors`.
- **Unrestricted (v1)** reproduces the previous seeded trait selection. Headwear, glasses and accessories roll independently at 45%, 28% and 35%. Outfits, earrings and face details are opt-in via their chance settings.

```ts
import { configFromSeed, createPrimateAvatar } from "@rayan6ms/pangen";

const current = configFromSeed("player-42");
const previous = configFromSeed("player-42", { mode: "unrestricted" });
const legacyAvatar = createPrimateAvatar({ seed: "player-42", seedOptions: { mode: "unrestricted" } });
```

Curated seeds target 25% with no extras, 45% with one, 25% with two and 5% with three. Extras are headwear, glasses, accessories, outfits, earrings and face details. Each `*Chance` for these slots ranges from 0 (disable) to 1 (request on every roll). Requests take priority over random extras, subject to compatible pairings and the three-item cap. Explicit traits always win, even outside those limits, subject to the existing ear visibility rules. The playground's seed mode affects typed seeds and Randomize, not manual edits or loaded IDs.

When you specify a mouth but leave the eyes to the generator, the expression takes priority over the outfit. For example, a yawn gets sleepy eyes. With `bubblegum` or `banana-bite`, the generator leaves room for just one extra, counting any you already specified. You can still set more by hand.

The same modes work in `createPrimateRoster` via `seedOptions`, on `<pangen-avatar seed-mode="unrestricted">`, and in the CLI with `--seed-mode unrestricted`. `PRIMATE_SEED_VERSIONS` maps mode names to generator versions, separate from the ID format.

## Usage

```ts
import {
  createPrimateAvatar,
  createPrimateRoster,
  parsePrimateConfig,
  renderFromId,
} from "@rayan6ms/pangen";

// 1. Deterministic from any username or seed
const avatar = createPrimateAvatar({ seed: "player-42" });
const dataUri = avatar.toDataUri();
const base64Uri = avatar.toBase64DataUri();

// 2. Constrained deterministic generation (including incremental join-as-you-go exclusion)
const newWorld = createPrimateAvatar({
  seed: "player-42",
  seedOptions: {
    groups: ["new-world"],
    excludeSpecies: ["capuchin", "marmoset"],
    bgTone: "dark",
    glassesChance: 0,
    naturalWeight: 1,
  },
  shape: "circle",
  border: { color: "#f5b82e", width: 10 },
});

// 3. Collision-free room/team roster (appending new players keeps earlier avatars stable)
const roster = createPrimateRoster(["alice", "bob", "carol", "dave"], {
  shape: "circle",
  border: "#60a5fa",
});

// 4. Explicit customization (brand accent tint, custom coat overrides, subtle blink animation)
const emperor = createPrimateAvatar({
  species: "emperor-tamarin",
  palette: "natural",
  eyes: "starry",
  mouth: "smile",
  headwear: "wizard",
  glasses: "heart",
  accessory: "gold-chain",
  accentColor: "#6366f1",
  bgColor: "#1e1b4b",
  bgStyle: "rings",
  shape: "rounded",
  animate: true,
  title: "Emperor Tamarin",
});

// 5. Compact, strictly validated ID round-trip for database storage
const parsed = parsePrimateConfig(emperor.id);
const restored = createPrimateAvatar({ id: emperor.id, flip: true });
const svgOrNull = renderFromId(emperor.id, { size: 128, shape: "circle" });

// 6. Browser PNG export (Canvas API)
const pngBlob = await emperor.toPngBlob(512);
```

## Web Component (`@rayan6ms/pangen/element`)

Works natively in plain HTML, React 19, Vue, Svelte, Astro, HTMX, Rails, or Django with zero framework wrappers:

```html
<script type="module">
  import "@rayan6ms/pangen/element";
</script>

<pangen-avatar
  seed="player-42"
  shape="circle"
  size="72"
  border="#f5b82e"
  accent-color="#6366f1"
  animate
></pangen-avatar>
```

## Subpath Exports (ESM & CJS)

| Import Path | Contents | Purpose |
| --- | --- | --- |
| `@rayan6ms/pangen` | Full generator, roster, presets, metadata, serializer, `svgToPngBlob` | Default entry point |
| `@rayan6ms/pangen/element` | `<pangen-avatar>` Custom Element (`PangenAvatarElement`, `definePangenElement`) | Framework-agnostic Web Component |
| `@rayan6ms/pangen/presets` | `PRIMATE_PRESETS`, `DEFAULT_PRIMATE_CONFIG` | Curated 20-species presets (~5 KB) |
| `@rayan6ms/pangen/meta` | `PRIMATE_SPECIES_LIST`, `PRIMATE_SPECIES_MAP`, `PRIMATE_*_OPTIONS` | Picker labels & swatches without SVG renderer (~12 KB) |
| `@rayan6ms/pangen/serialize` | `parsePrimateConfig`, `serializePrimateConfig`, `isPrimateAvatarId` | Lightweight backend ID validation (~4 KB) |
| `@rayan6ms/pangen/schema.json` | Canonical JSON allowlists & version | Language-agnostic validation (Rust, Go, Python, etc.) |

## CLI

Run `pangen` directly after installing `@rayan6ms/pangen`, or invoke it on demand with `npx -p @rayan6ms/pangen pangen`:

```bash
# Generate deterministic SVG to stdout or file
npx -p @rayan6ms/pangen pangen "player-42" -o avatar.svg

# Customize traits, shape, ring border, accent tint, and animation
npx -p @rayan6ms/pangen pangen --species tarsier --headwear wizard --accent-color 6366f1 --bg transparent --shape circle --border f5b82e --animate -o tarsier.svg

# Constrained seeded generation
npx -p @rayan6ms/pangen pangen "player-42" --group new-world --bg-tone dark --natural-only --no-glasses

# Print compact serialized ID, UTF-8 Data URI, or Base64 Data URI
npx -p @rayan6ms/pangen pangen "player-42" --print-id
npx -p @rayan6ms/pangen pangen "player-42" --data-uri
npx -p @rayan6ms/pangen pangen "player-42" --base64

# Generate from a curated preset (with optional overrides)
npx -p @rayan6ms/pangen pangen --preset primate-tarsier --headwear wizard -o tarsier.svg

# List valid values for any trait
npx -p @rayan6ms/pangen pangen --list headwear
```

## API Reference

### `createPrimateAvatar(options?: PrimateCreateOptions): PrimateAvatarResult`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `id` | `string` | — | Serialized `pangen:v1:...` ID used as base config (explicit traits override it) |
| `seed` | `string` | — | Deterministic seed string (fills omitted traits when `id` is absent/invalid) |
| `seedOptions` | `SeedOptions` | — | Constraints for `seed`: `mode`, `species`, `excludeSpecies`, `groups`, `palettes`, `naturalWeight`, `headwearChance`, `glassesChance`, `accessoryChance`, `outfitChance`, `earringChance`, `faceDetailChance`, `bgColors`, `bgTone`, `bgStyleChance` |
| `species` | `PrimateSpeciesId` | `"gorilla"` | One of 20 primate species |
| `palette` | `PrimatePaletteId` | `"natural"` | Coat color theme |
| `eyes` | `PrimateEyeId` | `"bright"` | One of 14 eye expressions (including `heart`, `dizzy`, `side-eye`, `tears`) |
| `mouth` | `PrimateMouthId` | `"smirk"` | One of 14 mouth expressions (including `bubblegum`, `cat-smile`, `banana-bite`, `yawn`) |
| `headwear` | `PrimateHeadwearId` | `"none"` | One of 14 headwear options |
| `glasses` | `PrimateGlassesId` | `"none"` | One of 8 eyewear options |
| `accessory` | `PrimateAccessoryId` | `"none"` | One of 8 neck/cheek accessories |
| `outfit` | `PrimateOutfitId` | `"none"` | Torso outfit (`hoodie`, `tuxedo`, `hawaiian`, `sweater`, `space-suit`, `jersey`) |
| `earring` | `PrimateEarringId` | `"none"` | Earrings (`gold-hoop`, `double-hoop`, `star-drop`, `pearl`, `lightning`); omitted on unsupported species, hidden but retained under headphones |
| `faceDetail` | `PrimateFaceDetailId` | `"none"` | Cheek/face markings (`blush`, `freckles`, `scar`, `star-sticker`, `sweat-drop`, `war-paint`) |
| `bgColor` | `PrimateBgColor \| "transparent" \| string` | `"dbeafe"` | Preset hex, any 6-digit hex (with or without `#`), or `"transparent"` |
| `bgStyle` | `PrimateBackgroundStyle` | `"spotlight"` | `"spotlight" \| "solid" \| "canopy" \| "sunburst" \| "rings" \| "dots" \| "stripes" \| "none"` |
| `shape` | `"square" \| "rounded" \| "circle"` | `"square"` | Outer clipping shape (zero `<defs>` IDs by default) |
| `clipMode` | `"css" \| "defs"` | `"css"` | Clipping mode for `rounded`/`circle`: `"css"` (zero `<defs>` for inline web SVGs) or `"defs"` (`<clipPath>` for `resvg`, Sharp, Inkscape) |
| `border` | `string \| { color: string; width?: number }` | — | Outer border/ring matching `shape` (width 1–24, default 8) |
| `accentColor` | `string` | — | 6-digit hex color tinting themeable headwear, glasses, outfits, earrings, face details, and accessories |
| `colors` | `Partial<SpeciesColors>` | — | Strictly sanitized per-token hex color overrides on top of the resolved species palette |
| `animate` | `boolean` | `false` | Opt-in idle SVG CSS blink & halo float, guarded by `prefers-reduced-motion` |
| `size` | `number` | — | Explicit `width`/`height` attributes (scalable `viewBox`-only by default) |
| `title` | `string` | — | XML-escaped `<title>` + `role="img"` + `aria-label` (`aria-hidden="true"` when omitted) |
| `flip` | `boolean` | `false` | Mirrors the portrait horizontally |

### Other Core Exports

- `createPrimateRoster(seeds, options?)` — By default, uses each allowed species once before repeating the pool. Exclusions apply on every pass; excluding the entire pool falls back to the unexcluded pool.
- `renderPrimateSvg(config, opts?)` — Renders a `PrimateConfig` directly to an SVG string.
- `renderFromId(id, opts?)` — Parses a `pangen:v1:...` ID and renders its SVG, or returns `null` if invalid.
- `resolvePrimateConfig(options?)` — Sanitizes and resolves partial options into a valid `PrimateConfig`.
- `configFromSeed(seed, options?)` — Deterministically generates a `PrimateConfig` from a seed string.
- `serializePrimateConfig(config)` / `parsePrimateConfig(id)` — Encode a config or validate and decode an ID. Invalid IDs parse to `null`.
- `isPrimateAvatarId(value)` — Checks only the `pangen:v1:` prefix. Use `parsePrimateConfig` for full validation.
- `svgToDataUri(svg)` / `svgToBase64DataUri(svg)` — Compact UTF-8 and isomorphic Base64 SVG Data URI encoders.
- `svgToPngBlob(svg, size?)` — Browser Canvas PNG rasterizer.

## Development

```bash
bun install
bun run verify
```

Open [`demo/index.html`](https://github.com/rayan6ms/pangen/blob/main/demo/index.html) over any local static server (e.g. `bunx serve .`) for the interactive Primate Studio playground.

## License

[MIT](https://github.com/rayan6ms/pangen/blob/main/LICENSE)
