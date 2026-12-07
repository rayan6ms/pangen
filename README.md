# pangen

Zero-dependency procedural SVG primate avatar generator featuring **20 distinct primate species** (great apes, Old World monkeys, New World / Brazilian primates, and prosimians) and **50M+ combinatorial variations**.

## Features

- **20 Distinct Species:** Gorilla, Orangutan, Chimpanzee, Bonobo, Mandrill, Proboscis Monkey, Snow Macaque, Baboon, Gibbon, Colobus, Golden Lion Tamarin, Emperor Tamarin, Capuchin, Marmoset, Howler Monkey, Bald Uakari, Squirrel Monkey, Spider Monkey, Ring-Tailed Lemur, and Tarsier.
- **Modular Traits:** 6 color palettes (`natural` + 5 studio themes), 10 eye expressions, 10 mouths, 10 headwear items, 6 glasses styles, 6 accessories, and 12 background colors.
- **Deterministic Seed Mode:** Pass `{ seed: "player-123" }` for reproducible avatars.
- **Compact Serialization:** Strict `pangen:v1:...` string serializer & validator for database storage.
- **Pure SVG, Zero Dependencies:** Works in browsers, Solid, React, Node, Bun, and Deno with zero network calls.

## Usage

```ts
import {
  createPrimateAvatar,
  parsePrimateConfig,
  PRIMATE_PRESETS,
} from "pangen";

// Deterministic from any seed
const randomMonkey = createPrimateAvatar({ seed: "rayan" });
const dataUri = randomMonkey.toDataUri();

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
});

// Compact ID round-trip
const parsed = parsePrimateConfig(emperor.id);
```

## Development

```bash
bun install
bun run verify
```

## License

MIT
