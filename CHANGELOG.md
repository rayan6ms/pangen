# Changelog

All notable changes to `pangen` are documented in this file.

## [0.3.0] - 2026-12-08

### Added
- **Avatar `shape` option** (`"square" | "rounded" | "circle"`) using zero-ID CSS basic-shape `clip-path` attributes.
- **Transparent backgrounds** via `bgStyle: "none"` and `bgColor: "transparent"` alias.
- **6 dark/rich curated background presets** (`1e293b`, `1e1b4b`, `14532d`, `3b0764`, `292524`, `0c4a6e`) with `tone: "light" | "dark"` metadata and dark-aware `spotlight`/`canopy`/`sunburst` background shading.
- **Direct ID rendering**: `createPrimateAvatar({ id })` and `renderFromId(id, opts?)`.
- **Configurable seeded generation**: `configFromSeed(seed, options?)` and `createPrimateAvatar({ seed, seedOptions })` with `species`, `groups`, `palettes`, `naturalWeight`, `headwearChance`, `glassesChance`, `accessoryChance`, `bgColors`, `bgTone`, and `bgStyleChance`.
- **Browser PNG export helper**: `svgToPngBlob(svg, size?)` using the Canvas API.
- **CLI binary** (`bin/pangen.mjs`) supporting seeds, serialized IDs, trait flags, shapes, `--data-uri`, `--print-id`, `--list`, and `-o/--out`.
- **Lightweight `pangen/serialize` subpath** (~2.5 KB ESM / ~2.9 KB CJS) and CJS (`require`) parity for `pangen/presets`, `pangen/meta`, and `pangen/serialize`.
- **Root `<svg>` accessibility attributes**: `role="img"` + `aria-label` + `<title>` when titled, and `aria-hidden="true"` when decorative.
- **Demo playground upgrades**: Download PNG, Shape selector, grouped Light/Dark backgrounds, editable/pasteable ID box, and URL hash sharing.
- **Release workflow** (`.github/workflows/release.yml`) and `.oxfmtrc.json`.

### Changed & Optimized
- **Decoupled metadata from SVG rendering**: `pangen/meta` dropped by **83%** (50.7 KB → 8.7 KB raw ESM).
- **Minimal SVG Data URI encoding**: `svgToDataUri()` output is **~33–39% smaller** while preserving the `data:image/svg+xml;charset=utf-8,` prefix.
- **Compact SVG output & faster rendering**: stripped all 29 HTML comments and inter-tag whitespace, hoisted `stroke-linecap`/`stroke-linejoin` onto `<g>`, removed redundant `fill="none"`, eliminated double config validation and runtime regex compaction, and memoized `resolveSpeciesColors` (~36% faster batch rendering, ~8–10% smaller SVGs).
- **Custom 6-digit hex `bgColor` round-trip**: custom hex colors are now preserved consistently across `config.bgColor`, `id`, `parsePrimateConfig()`, and rendered SVG.
- **Decoupled `assets/preview.svg` generation** from `bun run build` into `bun run preview`.

### Fixed
- Dark-face contrast for `starry` eyes and dark filled mouths (`open`, `surprised`, `whistle`).
- Glasses frame scaling on Tarsier (`eyeScale: 1.32`) and horizontal headwear scaling with `headRx`.
- Demo playground `flipCheck` sync and preset reset state.

## [0.2.0] - 2026-12-07

### Added
- WCAG 2.1 luminance contrast helpers (`hexLuminance`, `isDarkColor`) and species-preserving semantic color palettes (`resolveSpeciesColors`).
- Strict XSS hardening on untrusted runtime options and XML-escaped `<title>`.
- `pangen/presets` and `pangen/meta` subpath exports.

## [0.1.0] - 2026-12-07

### Added
- Initial procedural primate SVG avatar generator with 20 primate species, 20 curated presets, cel shading, background styles, `dist/schema.json`, interactive playground, and CI.
