# Changelog

## [0.7.9] - 2026-12-28

### Fixed
- Improved raised/fierce brow contrast when lifted onto fur hairlines or forehead markings (chimpanzee, squirrel monkey, marmoset, macaque, proboscis, colobus, orangutan), and verified contrast against actual rasterized pixels.
- Shifted gorilla and baboon static brow ridges clear of glasses and headwear, and adapted custom-coat brow ridge contrast.
- Selected contrast-safe default `war-paint` colors across all 120 species × palette combinations (including red/warm faces like bald uakari and snow macaque).
- Positioned `sweat-drop`, `bandaid`, cheek stickers/scars with mouth props, and tarsier headphone ear cups/eyelids/blink animations cleanly without overlaps; excluded gorilla from curated `bandaid` rolls; kept spider monkey eye patches invariant behind opaque shades; tucked the lemur tail inside circle bounds.
- Added contrast outlines/rims for `shades`, `pixel`, `aviator`, and `heart` glasses on matching face luminances.
- Improved `<pangen-avatar>` Declarative Shadow DOM reuse, `img.alt` XML control-char sanitization, CSS `border-radius` clipping for rounded/circle shapes, and non-positive `border-width` handling.
- Made CLI `--list ""` and `--size` bounds (`1–16384`) validation consistent, fixed playground HTML label nesting, `#avatarId` blur sync, and preset card resets, and updated scoped CLI/JSDoc documentation.

## [0.7.8] - 2026-12-26

### Fixed
- Tapered the gibbon's pale face frame around the cheeks and chin.
- Softened the bonobo's center part and integrated the chimpanzee's crown tuft and ear folds into its silhouette.
- Removed cheek spots and kept the skin tone even between the eyes and muzzle, with subtle shading along the jaw.

## [0.7.7] - 2026-12-25

### Fixed
- Integrated the proboscis monkey's nose bridge with a tapered silhouette that keeps the lower nostrils readable.
- Softened the gibbon's white face ring while preserving its contrast at avatar size.
- Refined spider monkey eye patches only for closed-eye expressions, keeping the open-eye spectacle pattern intact.

## [0.7.6] - 2026-12-21

### Fixed
- Blended the squirrel monkey's muzzle and the colobus's forehead band into the surrounding fur.
- Layered the baboon's mane, extended its snout between the eyes and curved the mandrill's cheek ridges toward the nose.
- Gave the emperor tamarin's moustache fuller roots and split tips.
- Adjusted raised and fierce brows to clear the hairline on the snow macaque, chimpanzee and marmoset. Removed the coloured edge on light faces.

## [0.7.5] - 2026-12-21

### Fixed
- Blended the ring-tailed lemur's crown into the head, softened the ears and tapered the eye markings toward the nose.
- Removed the coloured outlines around the lemur's raised and fierce brows on light faces. Dark custom faces retain contrast highlights.

## [0.7.4] - 2026-12-21

### Fixed
- Dark-face nostril pads now use a lifted version of each species' coat highlight, keeping the natural hue in semantic palettes while preserving readable dark nostrils.

## [0.7.3] - 2026-12-20

### Fixed
- Raised and fierce brows now use colours from the surrounding face or fur across all 20 species. The gorilla brow ridge also adapts to custom coat colours.
- Adjusted the baboon's face mask and shortened the brow tips so the brows stay clear of the forehead outline when wearing round glasses.
- Redrew the fangs as curved teeth tucked under the upper lip of an open smile. Existing avatar IDs are unchanged.

## [0.7.2] - 2026-12-20

### Fixed
- Refined the gorilla brow ridge in the `natural`, `midnight`, and `berry` palettes with a palette-matched fur-light stroke while preserving the dark inner definition and existing avatar IDs.

## [0.7.1] - 2026-12-20

### Fixed
- Refined tarsier eyebrows in the `midnight` and `berry` palettes with palette-matched light strokes and dark outlines, replacing the detached white contrast halo while preserving the existing avatar IDs.

## [0.7.0] - 2026-12-20

### Changed
- Refined natural primate silhouettes, facial spacing and shared facial traits across the roster.
- Improved small-size expression clarity for brows, eye styles, mouths and species markings.
- Preserved seeded avatar IDs while updating the artwork.
- Added contrast and collision regression coverage for the refined natural traits.
- Published the npm package as `@rayan6ms/pangen` because npm reserves the unscoped name under its package-similarity policy; the CLI command remains `pangen`.

All notable changes to `pangen` are documented in this file.

## [0.6.9] - 2026-12-16

### Changed
- **npm packaging & release readiness**:
  - Updated `README.md` artwork and repository links to absolute GitHub URLs so the project icon and 20-species gallery render cleanly on npmjs.com.
  - Normalized `package.json` `repository.url` to `git+https://github.com/rayan6ms/pangen.git` for strict `publint` and npm provenance compliance.
  - Upgraded `.github/workflows/release.yml` to Node 24 with npm Trusted Publishing (OIDC) and idempotent GitHub Release / npm version checks.

## [0.6.8] - 2026-12-14

### Fixed
- **Border & clipping anti-aliasing bleed**:
  - Isolated SVG layers before clipping via `filter="opacity(1)"` on the root `<svg>` (for `clipMode: "css"` and external CSS `border-radius`/`clip-path` clipping) and on the clipped `<g>` (for `clipMode: "defs"`, `svgToPngBlob`, and `assets/preview.svg`), eliminating background color bleed along curved silhouette edges in Chromium/Skia across all avatar sizes while preserving zero-`<defs>` inline SVGs.
  - Overdrew `circle` and `rounded` `border` strokes 4 SVG units outward while keeping their inner edge unchanged so backgrounds no longer anti-alias behind the outer edge of dark borders in browsers or `resvg`.
  - Refreshed `assets/icon.svg` and `assets/preview.svg` with the isolated clipping output.

## [0.6.7] - 2026-12-13

### Fixed
- **Rendering, Data URI & palette hardening**:
  - Used `darkEyes` (`eyeSurface`) instead of `darkFace` when outlining `round` and `monocle` glasses frames so rims contrast cleanly on species with contrasting eye patches/rings (`spider-monkey`, `tarsier`, `lemur`).
  - Percent-encoded `\t` (`%09`), `\r` (`%0D`), and `\n` (`%0A`) in `svgToDataUri` instead of deleting `\r`/`\n` or leaving `\t` raw, keeping multiline titles and multi-line SVGs lossless and valid XML.
  - Promoted inherited `bgStyle: "none"` to `"spotlight"` when an explicit hex `bgColor`/`bgHex` override is passed without an explicit `bgStyle`, and prevented an empty/invalid `bgHex` from shadowing a valid `bgColor`.
  - Avoided scanning `title` twice for invalid XML characters and returned already-frozen `natural` species color maps directly in `resolveSpeciesColors` without redundant cloning.
  - Consolidated canonical optional-field normalization and size/border constants in `validate.ts` across `render.ts`, `serialize.ts`, `png.ts`, `element.ts`, and `scripts/build.mjs`.
- **Seeding, curation, roster, Web Component & CLI**:
  - Ignored all-invalid `species` or `groups` arrays in `resolveSpeciesPool` so they no longer cancel the other active filter.
  - Excluded pinned earrings hidden under pinned `headwear: "headphones"` from the curated 3-slot budget (while retaining the explicit earring in `config`), and removed tie-breaking bias from unused optional slots when requested `*Chance` slots already fill the remaining count.
  - Guarded `createPrimateRoster` against non-convertible runtime seed values such as null-prototype objects.
  - Fixed `<pangen-avatar title="">` skipping decorative `alt=""` writes (`#lastAlt` now initializes to `null`), upgraded pre-existing own reflected properties in a single `connectedCallback()` render, and trimmed/lowercased `seed-mode`.
  - Handled stdout `EPIPE` cleanly in `bin/pangen.mjs` and rejected `--list=` and duplicate `--id`/`--preset` flags.
- **Schema, build & CI**:
  - Enriched `dist/schema.json` additively with `defaults`, `maxSize`, `maxPngSize`, and `borderWidth` constraints, switched `scripts/build.mjs` to in-process `Bun.build()`, declared `"engines": { "node": ">=18" }` in `package.json`, and added a Node.js ESM & CJS smoke check to CI.

## [0.6.6] - 2026-12-13

### Fixed
- **Rendering, XML & runtime hardening**:
  - Isolated `renderPrimateSvg` to `PrimateConfig` fields so stray `seed` or `id` properties on config objects (e.g. database records) never inject unrelated seeded/parsed traits.
  - Stripped unpaired UTF-16 surrogates (`U+D800–U+DFFF`) from `title` attributes while preserving valid emoji surrogate pairs, keeping generated SVGs strictly valid XML 1.0 and safe for `encodeURIComponent`.
  - Reused a shared `TextEncoder` and chunked `String.fromCharCode` encoding in `svgToBase64DataUri`.
  - Hardened `resolveSpeciesColors` against `null`/non-object `natural` inputs without throwing on `WeakMap` caching, guarded `createPrimateRoster` against plain string inputs, and preserved self-closing `<svg .../>` syntax in `svgToPngBlob`.
- **Seeding, curation, Web Component & CLI**:
  - Prevented curated mode (`curateV2`) from picking `headphones` when `earringChance` actively requests earrings on an earring-compatible species, ensuring 3-slot requests (such as `emperor-tamarin` with headwear + glasses + earring) succeed consistently.
  - Treated empty `species: []` and `groups: []` arrays in `resolveSpeciesPool` as inactive filters consistently with `excludeSpecies: []`, preventing an empty array from cancelling the other active filter.
  - Guarded `PangenAvatarElement` constructor against missing `document` and reused existing Declarative Shadow DOM roots instead of throwing `NotSupportedError`.
  - Rejected conflicting `seed` + `--id`/`--preset` combinations cleanly in the CLI.

## [0.6.5] - 2026-12-13

### Fixed
- **XML, Data URI, serialization, and runtime hardening**:
  - Stripped illegal XML 1.0 control characters (`U+0000–U+0008`, `U+000B`, `U+000C`, `U+000E–U+001F`, `U+FFFE`, `U+FFFF`) from `title` attributes so strict SVG parsers (`resvg`, browsers) never fail on control-character titles, and escaped `\f`, `\u2028`, and `\u2029` in `svgToDataUri`.
  - Aligned `serializePrimateConfig` with `resolvePrimateConfig`/`renderPrimateSvg` so `bgColor: "transparent"` emits `:bs=none`.
  - Clamped `size` to `16384` in `renderResolvedSvg` and `<pangen-avatar>` to prevent scientific-notation dimensions, added `bgColor` as an alias for `bgHex` in `PrimateRenderOptions`, and preserved `safe.bgStyle` when `renderOpts.bgStyle` is invalid.
  - Guarded `hashSeed`, `configFromSeed`, `resolveSpeciesPool`, `createPrimateRoster`, and `svgToPngBlob` against `null`/non-array/non-string runtime inputs, avoided caching mutable external `SpeciesColors` objects in `resolveSpeciesColors`, and located the `<svg>` opening tag properly in `svgToPngBlob` when an XML declaration precedes it.
  - Added dark/light contrast outlining on `monocle` frames matching `round` glasses.
- **Curated generation (`curateV2`)**:
  - Excluded `eyes: "tears"` from mouth-matching fallback when `glasses`, `faceDetail`, or `bandaid` is present.
  - Capped look `priority` at the remaining slot budget and randomized tie-breaking when requested slots exceed available slots so no slot is starved by key order.
  - Topped up requested `*Chance` slots from species-compatible per-slot pools when no single coordinated look covers all requested slots (e.g., `glassesChance: 1` + `faceDetailChance: 1`).
- **TypeScript declarations, backend schema, Web Component & CLI**:
  - Made `dist/element.d.ts` / `.d.cts` DOM-lib-independent for strict non-DOM SSR builds (`skipLibCheck: false`) and added `| undefined` to optional input option properties for `exactOptionalPropertyTypes: true` compatibility.
  - Enriched `dist/schema.json` with additive `idKeyFields`, `canonicalDefaults`, `speciesGroups`, and `bgTones` metadata for non-JS backend validators, and XML-escaped preview labels in `scripts/build.mjs`.
  - Fixed `<pangen-avatar>` whitespace `border-width`, case-insensitive boolean attribute parsing, intrinsic `256×256` / `aspect-ratio:1` sizing when `size` is omitted, and reflected JS properties (with `animated` reflecting `animate` without shadowing `Element.prototype.animate()`).
  - Added `--flag=value` parsing and `--list seed-modes` / `--list bg-tones` to the CLI, and rejected `-o ""`, conflicting output mode flags, boolean flag values, and duplicate `--seed` cleanly.

## [0.6.4] - 2026-12-13

### Fixed
- **Curated generation (`curateV2`)**:
  - Relaxed strict wardrobe matching when a pinned trait's look omits explicitly requested `*Chance` slots so requests like `glassesChance: 1` or `faceDetailChance: 1` are still honored.
  - Prevented curated rolls from pairing `mouth: "bubblegum"` with cheek `faceDetail` markings, matching the existing pinned-mouth guard.
- **Data URI, runtime safety & fallback consistency**:
  - Fixed `svgToDataUri` to preserve valid XML on inputs containing raw apostrophes (`"..."` stays `%22...%22` when `'` is present) and escape backslashes (`%5C`) for safe double-quoted CSS `url("...")` usage.
  - Made `resolvePrimateConfig`, `createPrimateAvatar`, `renderPrimateSvg`, and `createPrimateRoster` safely handle runtime `null` options without throwing.
  - Aligned `serializePrimateConfig` fallback `bgColor` with `DEFAULT_PRIMATE_CONFIG` (`"dbeafe"`) via a shared frozen constant.
  - Froze exported `DEFAULT_PRIMATE_CONFIG`, `PRIMATE_PRESETS`, `PRIMATE_SPECIES_LIST`, and `PRIMATE_SPECIES_MAP` (including `.natural` color maps) to prevent accidental global state or cache corruption.
- **TypeScript declarations & packaging**:
  - Rewrote inline `import("./...js")` type references to `.cjs` in `.d.cts` files, pruned unreferenced internal `.d.ts`/`.d.cts` declarations from `dist/`, and typed `PrimatePngBlob` so strict ES2022 backend-only consumers without DOM globals typecheck cleanly while DOM consumers still receive `Blob`.
  - Decoupled `render.ts` and `pangen/element` from `presets.ts`, removed dead internal re-exports and unused validator sets, derived `supportsEarrings` from a single `PRIMATE_EARLESS_SPECIES` source of truth, and added `bgPattern` to `dist/schema.json`.
- **CLI, Web Component, PNG & Playground**:
  - Added `--preset <id>` to the CLI, validated `--border-width` (`1–24`, requiring `--border`), rejected conflicting `--id`/`--preset`, duplicate seeds, and seed-constraint flags without a seed, and surfaced file write errors cleanly.
  - Normalized single-quoted `width`/`height` attributes and CSS `clip-path` shapes into `<defs><clipPath>` during `svgToPngBlob` rasterization.
  - Memoized DOM writes in `<pangen-avatar>` (`PangenAvatarElement`) when rendered SVG/style/alt is unchanged, omitted unused `<style>` blocks when `animate: true` has no animated targets, and avoided scanning `bgColors` twice in `seed.ts`.
  - Synced playground `state` with `res.config` to prevent stale earrings on species switches and exported downloaded SVG/PNG files with `clipMode: "defs"` for full vector-editor compatibility.
  - Kept `bandaid` inside narrow inner faces (e.g. `gibbon`) and preserved nostril contrast under custom `colors` overrides on `squirrel-monkey` and `baboon`.

## [0.6.3] - 2026-12-13

### Fixed
- **Backend & rasterizer clipping (`clipMode: "defs"`)**: added opt-in `<clipPath>` clipping via `clipMode: "defs"` (and CLI `--clip-mode defs` / `<pangen-avatar clip-mode="defs">`) so `circle` and `rounded` shapes clip cleanly in `resvg`, Sharp, `librsvg`, and Inkscape while preserving the zero-`<defs>` default for inline web SVGs.
- **PNG rasterization (`svgToPngBlob`)**: explicitly injects target `width`/`height` on the root `<svg>` before decoding so Firefox renders `viewBox`-only SVGs cleanly and small-`size` avatars rasterize crisp at the requested PNG resolution; clamped maximum export size to 4096px.
- **Nostril & palette contrast**: added dark-muzzle contrast backing to `orangutan` nostrils, preserved light nose luminance on `proboscis` and `tarsier` across alternate palettes (with dark-nose fallback), and made `mandrill` cheek ribs adapt to the active palette instead of hardcoded blue.
- **Seeding & curation overrides**:
  - Unrestricted mode now respects explicit `species` and `headwear` overrides when deciding earring eligibility.
  - Curated mode no longer lets dropped/unsupported pinned earrings consume slot budget or alter the avatar, falls back cleanly when multiple pinned traits don't share a single wardrobe look, avoids selecting `eyes: "tears"` behind pinned opaque sunglasses, and preserves dark-coat light-background contrast when `bgColors` is empty/invalid.
  - Deduplicated `palettes` and `bgColors` seed pools consistently with `species`, and ignored runtime `id`/`species`/`seed` overrides inside `createPrimateRoster`.
- **Serialization, validation & color helpers**:
  - Kept internal mutable `*_SET` allowlists private instead of leaking them from `pangen/serialize`.
  - Canonicalized unsupported-species earrings in `parsePrimateConfig` and sanitized required fields in `serializePrimateConfig`.
  - Hardened `hexLuminance` against malformed hex strings (such as leading `-` or non-hex digits) and guarded `resolveSpeciesColors` against invalid runtime palettes while freezing cached palette objects.
  - Escaped raw apostrophes (`'`) in `svgToDataUri` to preserve valid XML on external SVG inputs, and supported `bgHex: "transparent"` in `renderPrimateSvg`/`renderFromId`.
- **CLI, Web Component & Playground**:
  - Fixed `pangen --list toString` prototype lookup crash, added strict validation with non-zero exits for invalid CLI options/IDs, added `--no-outfit`, `--no-earring`, `--no-face-detail`, `--clip-mode`, and `--` separator support, and updated `--help`.
  - Prevented redundant initial renders in `<pangen-avatar>` (`oldValue === newValue` / `isConnected` guards) and humanized default `alt` text.
  - Fixed synchronous `URL.revokeObjectURL` download race, clipboard/PNG error handling, and uppercase URL hash hex colors in `demo/index.html`.
- **Packaging & backend schema**: added `.d.cts` CommonJS TypeScript declarations for `node16`/`nodenext` consumers, `prepack` build guard, release tag version verification, and `groups`, `clipModes`, `seedVersions`, `maxIdLength`, and `idKeys` in `dist/schema.json`.

## [0.6.2] - 2026-12-12

### Fixed
- Brows and headwear now make room for each other and for glasses. Tinted lenses preserve eye contrast, and round frames, halos, nostrils, and cheek markings stand out more clearly.
- Joined the emperor tamarin's moustache into one continuous curl, removed double brows, and separated the gibbon's mouth from its chin ring. Refined grins, fur highlights, and tufts.
- Kept monocle chains connected, separated the lemur's tail from headphones, and tucked medal ribbons behind ruffs. Cleaned up clothing seams, lei flowers, and party hat stripes.
- Existing seeds and saved IDs keep their trait selections. The changes affect rendering only.

## [0.6.1] - 2026-12-12

### Fixed
- Centered tarsier eyes, hid stray iris rings behind opaque lenses, and kept brows clear of frames and blink animations. Scars now sit on the cheek, freckles contrast with the face, and sweat drops stay visible over glasses.
- Curated generation respects pinned expressions and leaves space for mouth props. Roster exclusions persist when the species pool repeats.
- Playground links restore borderless previews and custom backgrounds. Malformed links no longer prevent startup, and invalid IDs show an explanation.
- Browser bundles keep `pangen/element` registration. Custom tag names work alongside the default tag, host sizing respects CSS, and positive subpixel sizes round to at least one pixel in SVG and PNG output.

## [0.6.0] - 2026-12-12

### Changed
- **Seed migration:** seeds now default to curated v2. Set `seedOptions.mode` to `"unrestricted"` to reproduce v0.5.2 trait selection, including its chance defaults. Stored `pangen:v1:` IDs need no migration.
- Curated rolls use species-specific fit rules, complementary expressions and outfits, and up to three extras. Banana bite is now limited to manual selections, saved IDs, and unrestricted generation.
- Added a seed mode switch to the playground, `--seed-mode` to the CLI, and `seed-mode` to the web component. Manual overrides remain available in both modes.

### Fixed
- Redrew the peeled banana and bubblegum, moved bandages away from mouth props, centered round lenses on tarsier eyes, and coordinated outfit colors with headwear.

## [0.5.2] - 2026-12-11

### Fixed
- Fit artwork inside avatar borders so thick rings no longer cut into hats and accessories. Connected heads to shoulders across outfits and adjusted headwear placement.
- Improved mouth and nose spacing, dark-face contrast, cheek detail visibility, and eye coverage behind opaque sunglasses. Seeded traits and serialized IDs stay unchanged.
- Matched the README gallery to the generated SVGs, including unfilled strokes. Updated the playground with true-to-shape previews, responsive controls, and visible preset, focus, and disabled states.

## [0.5.1] - 2026-12-08

### Fixed
- **Outfit vs. mane/beard/ruff layering**: split `SpeciesGeometry` into `tail`, `shoulders`, and `back` so outfits cleanly replace fur shoulders behind manes, beards, cheek flanges, and neck ruffs (`golden-tamarin`, `uakari`, `mandrill`, `baboon`, `howler`, `proboscis`, `colobus`, `orangutan`) while keeping `lemur`'s striped tail behind outfits — also eliminating redundant shoulder paths when an outfit is worn.
- **Earring positioning**: refined `earLobe` anchors for `emperor-tamarin` (above its sweeping mustache curls), `gorilla`, and `gibbon`.
- **Narrow-face cheek details**: added `faceRx` anchor (`gibbon`, `golden-tamarin`, `emperor-tamarin`, `spider-monkey`) so `blush`, `freckles`, `war-paint`, and `star-sticker` stay cleanly inside each species' inner face mask.
- **Face detail z-ordering**: layered `scar` after `eyeBack` (visible on Tarsier's golden iris rings) and `sweat-drop` after `front` (never hidden by bangs or tufts).

## [0.5.0] - 2026-12-08

### Added
- **Torso Outfits (`outfit`, serialized as optional `:of=`)**: `hoodie`, `tuxedo`, `hawaiian`, `sweater`, `space-suit`, and `jersey` — automatically adapting to Gorilla's broad shoulders and themeable via `accentColor`.
- **Species-Aware Earrings (`earring`, serialized as optional `:er=`)**: `gold-hoop`, `double-hoop`, `star-drop`, `pearl`, and `lightning` — positioned via per-species `earLobe` anchors across 17 ear-visible species, automatically omitted on earless maned/tufted species (`orangutan`, `golden-tamarin`, `marmoset`) and when wearing `headphones`. Exposes `speciesSupportsEarrings(species)` and `supportsEarrings` on `PrimateSpeciesMeta` + `schema.json`.
- **Face & Cheek Details (`faceDetail`, serialized as optional `:fd=`)**: `blush`, `freckles`, `scar`, `star-sticker`, `sweat-drop`, and `war-paint` — dark-face aware and `accentColor`-themeable.
- **8 new expressive Eyes & Mouths**: eyes (`heart`, `dizzy`, `side-eye`, `tears`) and mouths (`bubblegum`, `cat-smile`, `banana-bite`, `yawn`).
- **Optional `SeedOptions` probabilities**: `outfitChance`, `earringChance` (auto-respects `speciesSupportsEarrings` and `headphones`), and `faceDetailChance`.
- **Full CLI, Web Component (`<pangen-avatar>`), and Playground support** for `outfit`, `earring` (auto-disabled when incompatible), and `faceDetail`.

## [0.4.0] - 2026-12-08

### Added
- **Collision-free room/team roster (`createPrimateRoster`) & incremental `excludeSpecies`** — Deterministically assigns distinct primate species across a batch (preserving earlier avatars as new players join), plus `seedOptions.excludeSpecies` for apps where players join one-by-one without a known roster up front.
- **Web Component subpath (`pangen/element`)** — Zero-dependency `<pangen-avatar>` Custom Element (`PangenAvatarElement`, `definePangenElement`) with Shadow DOM encapsulation and SSR-safe import.
- **Avatar border/ring option (`border`)** — Supports `string` or `{ color, width }` matching `square`, `rounded`, or `circle` shapes cleanly without clipping.
- **Themeable `accentColor` & custom coat overrides (`colors?: Partial<SpeciesColors>`)** — Strictly sanitized hex overrides for matching team/brand colors across headwear, glasses, accessories, and fur/face tokens.
- **Opt-in accessible micro-animations (`animate: true`)** — Subtle idle eye-blink and floating halo using scoped SVG CSS guarded by `@media (prefers-reduced-motion: no-preference)`, with zero `<defs>` IDs.
- **New traits & zero-ID background patterns**:
  - 4 headwear items: `cap`, `beret`, `wizard`, `party-hat` (14 total)
  - 2 glasses: `heart`, `pixel` (8 total)
  - 2 accessories: `gold-chain`, `lei` (8 total)
  - 3 dark-aware background patterns: `rings`, `dots`, `stripes` (8 total)
- **Isomorphic Base64 Data URI & result conveniences**: `svgToBase64DataUri(svg)`, `avatar.toBase64DataUri()`, and `avatar.toPngBlob(size?)`.
- **Expanded CLI flags**: `--group`, `--bg-tone`, `--natural-only`, `--no-headwear`, `--no-glasses`, `--no-accessory`, `--border`, `--border-width`, `--accent-color`, `--animate`, `--base64`.
- **GitHub Pages Playground deployment workflow** (`.github/workflows/pages.yml`) and demo controls for border ring, accent tint, animation, and new background styles.

### Fixed
- Fixed `beanie` pom-pom clipping at the top edge of `viewBox` / `circle(50%)` on tall-crested/maned species (`golden-tamarin`, `mandrill`, `spider-monkey`).

## [0.3.0] - 2026-12-08

### Added
- **Avatar `shape` option** (`"square" | "rounded" | "circle"`) using zero-ID CSS basic-shape `clip-path` attributes.
- **Transparent backgrounds** via `bgStyle: "none"` and `bgColor: "transparent"` alias.
- **6 dark/rich curated background presets** (`1e293b`, `1e1b4b`, `14532d`, `3b0764`, `292524`, `0c4a6e`) with `tone: "light" | "dark"` metadata and dark-aware `spotlight`/`canopy`/`sunburst` background shading.
- **Direct ID rendering**: `createPrimateAvatar({ id })` and `renderFromId(id, opts?)`.
- **Configurable seeded generation**: `configFromSeed(seed, options?)` and `createPrimateAvatar({ seed, seedOptions })`.
- **Browser PNG export helper**: `svgToPngBlob(svg, size?)` using the Canvas API.
- **CLI binary** (`bin/pangen.mjs`).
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
