# pangen

Zero-dependency procedural SVG primate avatar generator featuring **20 distinct primate species** and **50M+ combinations** — crisp at 36px mobile badges and 4K TV displays alike.

![pangen 20 primate species gallery](./assets/preview.svg)

## Why `pangen`?

Most open-source avatar libraries either generate human portraits or generic geometric shapes. `pangen` generates expressive, unmistakably distinct primates — great apes, Old World monkeys, Brazilian/New World primates, and prosimians — with zero runtime dependencies, zero network calls, and zero `<defs>` ID collisions when multiple SVGs are inlined on the same page.

## Species Roster (20)

- **Great Apes:** Gorilla, Orangutan, Chimpanzee, Bonobo, Gibbon
- **Old World Monkeys:** Mandrill, Proboscis Monkey, Snow Macaque, Baboon, Colobus
- **New World / Brazilian Primates:** Golden Lion Tamarin (*Mico-Leão-Dourado*), Emperor Tamarin (*Sagui-Imperador*), Capuchin (*Macaco-Prego*), Marmoset (*Sagui*), Howler Monkey (*Bugio*), Bald Uakari (*Uacari-Branco*), Squirrel Monkey (*Macaco-de-Cheiro*), Spider Monkey (*Macaco-Aranha*)
- **Prosimians:** Ring-Tailed Lemur, Tarsier

## Trait System

- **20 species** × **6 coat palettes** (`natural`, `golden`, `frost`, `midnight`, `jungle`, `berry`) × **10 eye expressions** × **10 mouths** × **10 headwear items** × **6 glasses** × **6 accessories** × **12 backgrounds**
- Optional visual render modifiers: `bgStyle` (`"spotlight" | "solid" | "canopy" | "sunburst"`), `flip`, `size`, and XML-escaped `title`.

## Usage

```ts
import {
  createPrimateAvatar,
  parsePrimateConfig,
  PRIMATE_PRESETS,
} from "pangen";

// Deterministic from any username or seed
const avatar = createPrimateAvatar({ seed: "player-42" });
const dataUri = avatar.toDataUri();

// Explicit customization
const emperor = createPrimateAvatar({
  species: "emperor-tamarin",
  palette: "natural",
  eyes: "starry",
  mouth: "smile",
  headwear: "crown",
  glasses: "monocle",
  accessory: "bowtie",
  bgColor: "ede9fe",
  bgStyle: "sunburst",
});

// Compact, strictly validated ID round-trip for database storage
// "pangen:v1:sp=emperor-tamarin:p=natural:e=starry:m=smile:hw=crown:g=monocle:ac=bowtie:bg=ede9fe"
const parsed = parsePrimateConfig(emperor.id);
```

## Language-Agnostic Backend Validation (`schema.json`)

Every build emits [`dist/schema.json`](./dist/schema.json) (`import schema from "pangen/schema.json"`), exposing the canonical list of valid `presets`, `species`, `palettes`, `eyes`, `mouths`, `headwear`, `glasses`, `accessories`, and `bgColors`. Backends in Rust, Go, Python, or Node can validate `pangen:v1:...` avatar IDs directly against this manifest without duplicating allowlists.

## Development

```bash
bun install
bun run verify
```

Open [`demo/index.html`](./demo/index.html) over any local static server (e.g. `bunx serve .`) for the interactive Primate Studio playground.

## License

[MIT](./LICENSE)
