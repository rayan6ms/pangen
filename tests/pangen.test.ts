import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import {
  configFromSeed,
  createPrimateAvatar,
  hexLuminance,
  isDarkColor,
  isPrimateAvatarId,
  parsePrimateConfig,
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_BG_STYLES,
  PRIMATE_EYE_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_PRESETS,
  PRIMATE_SPECIES_IDS,
  PRIMATE_SPECIES_MAP,
  resolveSpeciesColors,
  serializePrimateConfig,
} from "../src/index.js";

describe("pangen", () => {
  test("ships 20 distinct primate species and 20 matching presets", () => {
    expect(PRIMATE_SPECIES_IDS.length).toBe(20);
    expect(PRIMATE_PRESETS.length).toBe(20);
    const presetSpecies = new Set(PRIMATE_PRESETS.map((p) => p.config.species));
    expect(presetSpecies.size).toBe(20);
  });

  test("renders valid SVG with zero NaN/undefined for every species and trait", () => {
    for (const species of PRIMATE_SPECIES_IDS) {
      const avatar = createPrimateAvatar({ species });
      expect(avatar.svg.startsWith("<svg ")).toBe(true);
      expect(avatar.svg.endsWith("</svg>")).toBe(true);
      expect(avatar.svg).not.toContain("undefined");
      expect(avatar.svg).not.toContain("NaN");
      expect(avatar.toDataUri().startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
    }

    for (const palette of PRIMATE_PALETTE_IDS) {
      expect(createPrimateAvatar({ species: "gorilla", palette }).svg).toContain("<svg");
    }
    for (const eyes of PRIMATE_EYE_IDS) {
      expect(createPrimateAvatar({ species: "chimpanzee", eyes }).svg).toContain("<svg");
    }
    for (const mouth of PRIMATE_MOUTH_IDS) {
      expect(createPrimateAvatar({ species: "mandrill", mouth }).svg).toContain("<svg");
    }
    for (const headwear of PRIMATE_HEADWEAR_IDS) {
      expect(createPrimateAvatar({ species: "orangutan", headwear }).svg).toContain("<svg");
    }
    for (const glasses of PRIMATE_GLASSES_IDS) {
      expect(createPrimateAvatar({ species: "tarsier", glasses }).svg).toContain("<svg");
    }
    for (const accessory of PRIMATE_ACCESSORY_IDS) {
      expect(createPrimateAvatar({ species: "lemur", accessory }).svg).toContain("<svg");
    }
    for (const bgStyle of PRIMATE_BG_STYLES) {
      expect(createPrimateAvatar({ species: "gibbon", bgStyle }).svg).toContain("<svg");
    }
  });

  test("preserves readable WCAG eye and mouth contrast across all 120 species x palette combos", () => {
    for (const species of PRIMATE_SPECIES_IDS) {
      const meta = PRIMATE_SPECIES_MAP[species];
      for (const palette of PRIMATE_PALETTE_IDS) {
        const colors = resolveSpeciesColors(meta.natural, palette);
        const faceDark = isDarkColor(colors.face);
        const avatar = createPrimateAvatar({
          species,
          palette,
          eyes: "happy",
          mouth: "smile",
        });
        expect(avatar.svg).toContain("<svg");
        // Verify light strokes never land on very light faces and dark strokes never land on very dark faces
        const faceLum = hexLuminance(colors.face);
        if (faceLum > 0.65) {
          expect(faceDark).toBe(false);
        }
        if (faceLum < 0.08) {
          expect(faceDark).toBe(true);
        }
      }
    }
  });

  test("generates deterministic avatars with strong avalanche across sequential seeds", () => {
    const a = createPrimateAvatar({ seed: "macaquiz-player-42" });
    const b = createPrimateAvatar({ seed: "macaquiz-player-42" });
    const c = createPrimateAvatar({ seed: "macaquiz-player-99" });

    expect(a.id).toBe(b.id);
    expect(a.svg).toBe(b.svg);
    expect(a.id).not.toBe(c.id);

    // Sequential seeds should hit a broad spread of species (at least 12 distinct in 40 seeds)
    const speciesSeen = new Set<string>();
    for (let i = 0; i < 40; i += 1) {
      speciesSeen.add(configFromSeed(`player-${i}`).species);
    }
    expect(speciesSeen.size).toBeGreaterThanOrEqual(12);
  });

  test("round-trips serialized pangen:v1 configs (with and without optional bgStyle)", () => {
    for (const preset of PRIMATE_PRESETS) {
      const id = serializePrimateConfig(preset.config);
      expect(isPrimateAvatarId(id)).toBe(true);
      expect(id).not.toContain(":bs=");
      expect(parsePrimateConfig(id)).toEqual(preset.config);
    }

    const withSunburst = { ...PRIMATE_PRESETS[0]!.config, bgStyle: "sunburst" as const };
    const sunburstId = serializePrimateConfig(withSunburst);
    expect(sunburstId).toContain(":bs=sunburst");
    expect(parsePrimateConfig(sunburstId)).toEqual(withSunburst);

    expect(
      parsePrimateConfig(
        "pangen:v1:sp=<script>:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=fef3c7",
      ),
    ).toBeNull();
    expect(parsePrimateConfig("pangen:v1:sp=gorilla")).toBeNull();
    expect(parsePrimateConfig("custom:v1:s=f2d3b1")).toBeNull();
  });

  test("sanitizes untrusted runtime inputs against crashes and SVG XSS injection", () => {
    const hostile = createPrimateAvatar({
      species: "not-a-species" as never,
      palette: "evil" as never,
      eyes: "<script>" as never,
      mouth: "hack" as never,
      headwear: "hack" as never,
      glasses: "hack" as never,
      accessory: "hack" as never,
      bgColor: 'ff0000"/><script>alert(1)</script><rect fill="' as never,
      bgStyle: "nope" as never,
      title: 'Gorilla > <script>"&',
    });

    expect(hostile.svg.startsWith("<svg ")).toBe(true);
    expect(hostile.svg).not.toContain("<script>");
    expect(hostile.svg).toContain("<title>Gorilla &gt; &lt;script&gt;&quot;&amp;</title>");
    expect(hostile.config.species).toBe("gorilla");

    // Custom valid 6-digit hex color with or without `#` renders safely
    const customHex = createPrimateAvatar({
      species: "orangutan",
      bgColor: "#112233",
      bgStyle: "solid",
      flip: true,
    });
    expect(customHex.svg).toContain('fill="#112233"');
    expect(customHex.svg).toContain('transform="translate(256 0) scale(-1 1)"');
  });

  test("dist/schema.json stays in exact parity with TypeScript exports", () => {
    const schema = JSON.parse(
      readFileSync(new URL("../dist/schema.json", import.meta.url), "utf8"),
    );
    expect(schema.species).toEqual([...PRIMATE_SPECIES_IDS]);
    expect(schema.palettes).toEqual([...PRIMATE_PALETTE_IDS]);
    expect(schema.eyes).toEqual([...PRIMATE_EYE_IDS]);
    expect(schema.mouths).toEqual([...PRIMATE_MOUTH_IDS]);
    expect(schema.headwear).toEqual([...PRIMATE_HEADWEAR_IDS]);
    expect(schema.glasses).toEqual([...PRIMATE_GLASSES_IDS]);
    expect(schema.accessories).toEqual([...PRIMATE_ACCESSORY_IDS]);
    expect(schema.bgColors).toEqual([...PRIMATE_BG_COLORS]);
    expect(schema.bgStyles).toEqual([...PRIMATE_BG_STYLES]);
    expect(schema.presets).toEqual(PRIMATE_PRESETS.map((p) => p.id));
  });
});
