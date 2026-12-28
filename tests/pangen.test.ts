import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  configFromSeed,
  createPrimateAvatar,
  createPrimateRoster,
  DEFAULT_PRIMATE_CONFIG,
  hexLuminance,
  isDarkColor,
  isPrimateAvatarId,
  parsePrimateConfig,
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_BG_OPTIONS,
  PRIMATE_BG_STYLES,
  PRIMATE_CLIP_MODES,
  PRIMATE_EARRING_IDS,
  PRIMATE_EYE_IDS,
  PRIMATE_FACE_DETAIL_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_GROUPS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_OUTFIT_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_PRESETS,
  PRIMATE_SEED_VERSIONS,
  PRIMATE_SHAPES,
  PRIMATE_SPECIES_IDS,
  PRIMATE_SPECIES_MAP,
  renderFromId,
  renderPrimateSvg,
  resolvePrimateConfig,
  resolveSpeciesColors,
  serializePrimateConfig,
  speciesSupportsEarrings,
  svgToBase64DataUri,
  svgToDataUri,
  svgToPngBlob,
} from "../src/index.js";
import { buildSpeciesGeometry } from "../src/species.js";
import { UNSUPPORTED_EARRING_SPECIES } from "../src/validate.js";

const require = createRequire(import.meta.url);

/** Minimal balanced-tag XML sanity check (zero external dependencies). */
function assertBalancedSvgXml(svg: string): void {
  expect(svg.startsWith("<svg ")).toBe(true);
  expect(svg.endsWith("</svg>")).toBe(true);
  expect(svg).not.toContain("undefined");
  expect(svg).not.toContain("NaN");
  expect(svg).not.toContain("<!--");
  expect(svg).not.toMatch(/>\s+</);

  const stack: string[] = [];
  const tagRe = /<\/?([a-zA-Z][\w:-]*)(?:\s[^<>]*?)?(\/?)>/g;
  for (const match of svg.matchAll(tagRe)) {
    const raw = match[0];
    const name = match[1]!;
    const selfClosing = match[2] === "/";
    if (raw.startsWith("</")) {
      expect(stack.pop()).toBe(name);
    } else if (!selfClosing) {
      stack.push(name);
    }
  }
  expect(stack).toEqual([]);
}

describe("pangen", () => {
  test("ships 20 distinct primate species and 20 matching presets", () => {
    expect(PRIMATE_SPECIES_IDS.length).toBe(20);
    expect(PRIMATE_PRESETS.length).toBe(20);
    const presetSpecies = new Set(PRIMATE_PRESETS.map((p) => p.config.species));
    expect(presetSpecies.size).toBe(20);
  });

  test("README gallery preserves the unfilled SVG canvas and current preset artwork", () => {
    const preview = readFileSync(new URL("../assets/preview.svg", import.meta.url), "utf8");
    expect(preview).toMatch(/^<svg[^>]* fill="none"/);
    for (const preset of PRIMATE_PRESETS) {
      const { svg } = createPrimateAvatar(preset.config);
      expect(preview).toContain(svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>")));
    }
  });

  test("project icon matches the chimpanzee preset artwork", () => {
    const icon = readFileSync(new URL("../assets/icon.svg", import.meta.url), "utf8");
    const chimp = PRIMATE_PRESETS.find((p) => p.id === "primate-chimpanzee");
    expect(chimp).toBeDefined();
    const expected = createPrimateAvatar({
      ...chimp!.config,
      shape: "circle",
      clipMode: "defs",
      size: 256,
      title: "pangen",
    }).svg;
    assertBalancedSvgXml(icon);
    expect(icon).toBe(expected);
  });

  test("renders well-formed, comment-free, compact SVG for every species and trait", () => {
    for (const species of PRIMATE_SPECIES_IDS) {
      const avatar = createPrimateAvatar({ species });
      assertBalancedSvgXml(avatar.svg);
      const uri = avatar.toDataUri();
      expect(uri.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);
      expect(uri).not.toContain("%20");
    }

    for (const palette of PRIMATE_PALETTE_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "gorilla", palette }).svg);
    }
    for (const eyes of PRIMATE_EYE_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "chimpanzee", eyes }).svg);
    }
    for (const mouth of PRIMATE_MOUTH_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "mandrill", mouth }).svg);
    }
    for (const headwear of PRIMATE_HEADWEAR_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "orangutan", headwear }).svg);
    }
    for (const glasses of PRIMATE_GLASSES_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "tarsier", glasses }).svg);
    }
    for (const accessory of PRIMATE_ACCESSORY_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "lemur", accessory }).svg);
    }
    for (const bgStyle of PRIMATE_BG_STYLES) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "gibbon", bgStyle }).svg);
    }
    for (const outfit of PRIMATE_OUTFIT_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "gorilla", outfit }).svg);
      assertBalancedSvgXml(createPrimateAvatar({ species: "chimpanzee", outfit }).svg);
    }
    for (const earring of PRIMATE_EARRING_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "chimpanzee", earring }).svg);
      assertBalancedSvgXml(createPrimateAvatar({ species: "lemur", earring }).svg);
      assertBalancedSvgXml(createPrimateAvatar({ species: "tarsier", earring }).svg);
    }
    for (const faceDetail of PRIMATE_FACE_DETAIL_IDS) {
      assertBalancedSvgXml(createPrimateAvatar({ species: "capuchin", faceDetail }).svg);
      assertBalancedSvgXml(
        createPrimateAvatar({ species: "gorilla", palette: "midnight", faceDetail }).svg,
      );
    }
  });

  test("preserves readable WCAG eye and mouth contrast across all 120 species x palette combos", () => {
    for (const species of PRIMATE_SPECIES_IDS) {
      const meta = PRIMATE_SPECIES_MAP[species];
      for (const palette of PRIMATE_PALETTE_IDS) {
        const colors = resolveSpeciesColors(meta.natural, palette);
        const geom = buildSpeciesGeometry(species, colors);
        const eyeSurfaceHex = geom.anchors.eyeSurface === "accent" ? colors.accent : colors.face;
        const mouthSurfaceHex =
          geom.anchors.mouthSurface === "accent" ? colors.accent : colors.face;

        const eyeLum = hexLuminance(eyeSurfaceHex);
        const mouthLum = hexLuminance(mouthSurfaceHex);
        if (eyeLum > 0.65) expect(isDarkColor(eyeSurfaceHex)).toBe(false);
        if (eyeLum < 0.08) expect(isDarkColor(eyeSurfaceHex)).toBe(true);
        if (mouthLum > 0.65) expect(isDarkColor(mouthSurfaceHex)).toBe(false);
        if (mouthLum < 0.08) expect(isDarkColor(mouthSurfaceHex)).toBe(true);

        const avatar = createPrimateAvatar({
          species,
          palette,
          eyes: "happy",
          mouth: "smile",
        });
        assertBalancedSvgXml(avatar.svg);
      }
    }

    // Dark-faced primates with starry eyes and filled dark mouths receive light contrast strokes
    const darkStarry = createPrimateAvatar({
      species: "gorilla",
      palette: "midnight",
      eyes: "starry",
      mouth: "surprised",
    });
    expect(darkStarry.svg).toContain('stroke="#f8fafc" stroke-width="2.2"');
    expect(darkStarry.svg).toContain('fill="#7f1d1d" stroke="#f8fafc"');

    // Tarsier glasses expand to frame its oversized iris rings
    const tarsierGlasses = createPrimateAvatar({ species: "tarsier", glasses: "round" });
    expect(tarsierGlasses.svg).toContain('cx="101" cy="120" r="23"');
    expect(tarsierGlasses.svg).toContain('cx="155" cy="120" r="23"');
    expect(tarsierGlasses.svg).toContain('cx="101" cy="120" r="14.5"');
    expect(tarsierGlasses.svg).toContain('cx="155" cy="120" r="14.5"');
  });

  test("generates deterministic avatars with strong avalanche and supports partial overrides", () => {
    const a = createPrimateAvatar({ seed: "macaquiz-player-42" });
    const b = createPrimateAvatar({ seed: "macaquiz-player-42" });
    const c = createPrimateAvatar({ seed: "macaquiz-player-99" });

    expect(a.id).toBe(b.id);
    expect(a.svg).toBe(b.svg);
    expect(a.id).not.toBe(c.id);

    const overridden = resolvePrimateConfig({
      seed: "macaquiz-player-42",
      species: "tarsier",
      headwear: "crown",
    });
    expect(overridden.species).toBe("tarsier");
    expect(overridden.headwear).toBe("crown");
    expect(["fierce", "curious", "side-eye"]).toContain(overridden.eyes);
    const legacy = { seed: "macaquiz-player-42", seedOptions: { mode: "unrestricted" } } as const;
    const original = resolvePrimateConfig(legacy);
    const customized = resolvePrimateConfig({ ...legacy, species: "tarsier", headwear: "crown" });
    expect(customized.eyes).toBe(original.eyes);
    expect(customized.mouth).toBe(original.mouth);

    // Sequential seeds should hit a broad spread of species (at least 12 distinct in 40 seeds)
    const speciesSeen = new Set<string>();
    for (let i = 0; i < 40; i += 1) {
      speciesSeen.add(configFromSeed(`player-${i}`).species);
    }
    expect(speciesSeen.size).toBeGreaterThanOrEqual(12);
  });

  test("versions seeded selection independently of stored avatar IDs", () => {
    expect(PRIMATE_SEED_VERSIONS).toEqual({ curated: 2, unrestricted: 1 });
    const curated = configFromSeed("hello", { mode: "curated" });
    expect(configFromSeed("hello")).toEqual(curated);
    expect(serializePrimateConfig(curated)).toBe(
      "pangen:v1:sp=capuchin:p=natural:e=sleepy:m=smile:hw=none:g=none:ac=none:bg=ffe4e6:of=jersey",
    );
    const legacy = { mode: "unrestricted" } as const;
    const previous =
      "pangen:v1:sp=capuchin:p=natural:e=chill:m=bubblegum:hw=none:g=none:ac=banana-pin:bg=0c4a6e";
    expect(serializePrimateConfig(configFromSeed("hello", legacy))).toBe(previous);
    expect(serializePrimateConfig(configFromSeed("abc", legacy))).toBe(
      "pangen:v1:sp=orangutan:p=jungle:e=wink:m=grin:hw=halo:g=none:ac=banana-pin:bg=ffedd5",
    );
    const extended = configFromSeed("hello", {
      ...legacy,
      outfitChance: 1,
      faceDetailChance: 1,
      earringChance: 1,
      bgStyleChance: 1,
    });
    expect(serializePrimateConfig(extended)).toBe(
      previous + ":bs=canopy:of=space-suit:er=gold-hoop:fd=star-sticker",
    );
    expect(createPrimateRoster(["hello"], { seedOptions: legacy })[0]!.id).toBe(previous);
  });

  test("curated rolls balance extras and keep distinctive facial features clear", () => {
    const totals = [0, 0, 0, 0];
    const sampleSize = 4000;
    const seen = new Set<string>();
    for (let index = 0; index < sampleSize; index++) {
      const config = configFromSeed(`mix-${index}`);
      const { species, eyes, mouth, glasses, headwear, accessory, outfit, earring, faceDetail } =
        config;
      seen.add(species);
      const extras = [headwear, glasses, accessory, outfit, earring, faceDetail].filter(
        (item) => item && item !== "none",
      ).length;
      expect(extras).toBeLessThanOrEqual(3);
      totals[extras] = totals[extras]! + 1;
      expect(mouth).not.toBe("banana-bite");
      if (mouth === "bubblegum") {
        expect(extras).toBeLessThan(2);
        expect(faceDetail).toBeUndefined();
      }
      if (eyes === "sleepy") expect(["calm", "yawn", "smile"]).toContain(mouth);
      if (eyes === "tears") {
        expect(glasses).toBe("none");
        expect(faceDetail).toBeUndefined();
      }
      if (headwear === "headphones" || !speciesSupportsEarrings(species))
        expect(earring).toBeUndefined();
      if (species === "tarsier") expect(["none", "round", "monocle"]).toContain(glasses);
      if (species === "marmoset") expect(headwear).not.toBe("headphones");
      if (species === "golden-tamarin")
        expect(["none", "crown", "halo", "flower"]).toContain(headwear);
      if (species === "proboscis")
        expect(["yawn", "whistle", "bubblegum", "open"]).not.toContain(mouth);
      if (species === "gorilla") expect(accessory).not.toBe("bandaid");
      if (species === "mandrill" || species === "emperor-tamarin") {
        expect(mouth).not.toBe("bubblegum");
        expect(accessory).not.toBe("bandaid");
        expect([undefined, "sweat-drop"]).toContain(faceDetail);
      }
    }
    expect(seen.size).toBe(PRIMATE_SPECIES_IDS.length);
    for (const [count, target] of [0.25, 0.45, 0.25, 0.05].entries()) {
      expect(Math.abs(totals[count]! / sampleSize - target)).toBeLessThan(0.025);
    }
  });

  test("curation respects slot requests without restricting explicit traits or stored IDs", () => {
    const disabled = {
      headwearChance: 0,
      glassesChance: 0,
      accessoryChance: 0,
      outfitChance: 0,
      earringChance: 0,
      faceDetailChance: 0,
    };
    for (let index = 0; index < 50; index++) {
      const seed = `override-${index}`;
      const plain = configFromSeed(seed, disabled);
      expect([plain.headwear, plain.glasses, plain.accessory]).toEqual(["none", "none", "none"]);
      expect([plain.outfit, plain.earring, plain.faceDetail]).toEqual([
        undefined,
        undefined,
        undefined,
      ]);
      const formal = resolvePrimateConfig({
        seed,
        headwear: "gradcap",
        seedOptions: { glassesChance: 1, accessoryChance: 1 },
      });
      expect(formal.glasses).toBe("round");
      expect(formal.accessory).toBe("bowtie");
      const pinned = resolvePrimateConfig({
        seed,
        species: "mandrill",
        eyes: "tears",
        seedOptions: { glassesChance: 1, faceDetailChance: 1 },
      });
      expect(pinned.glasses).toBe("none");
      expect(pinned.faceDetail).toBeUndefined();
    }
    const manual = createPrimateAvatar({
      seed: "hello",
      species: "tarsier",
      mouth: "banana-bite",
      glasses: "pixel",
      headwear: "cap",
      outfit: "jersey",
      accessory: "bandaid",
    });
    expect(manual.config.mouth).toBe("banana-bite");
    expect(manual.config.glasses).toBe("pixel");
    expect(manual.config.accessory).toBe("bandaid");
    expect(manual.svg).toContain('fill="#1d4ed8"');
    expect(renderFromId(manual.id)).toBe(manual.svg);
    const tinted = createPrimateAvatar({ id: manual.id, seed: "abc", accentColor: "#ab12cd" });
    expect(tinted.id).toBe(manual.id);
    expect(tinted.svg).not.toContain('fill="#1d4ed8"');
    expect(tinted.svg).toContain('fill="#ab12cd"');
  });

  test("curated extras respect pinned expressions and leave room for mouth props", () => {
    const seedOptions = { glassesChance: 1, outfitChance: 1, headwearChance: 1 };
    for (let index = 0; index < 100; index++) {
      const options = { seed: String(index), seedOptions };
      const yawn = resolvePrimateConfig({ ...options, mouth: "yawn" });
      expect(yawn.eyes).toBe("sleepy");
      expect(["pixel", "shades"]).not.toContain(yawn.glasses);
      expect(resolvePrimateConfig({ ...options, mouth: "fang" }).eyes).toBe("fierce");
      const kiss = resolvePrimateConfig({ ...options, mouth: "kiss" });
      expect(["wink", "heart"]).toContain(kiss.eyes);
      const sparkle = resolvePrimateConfig({ ...options, eyes: "sparkle" });
      expect(["pixel", "shades"]).not.toContain(sparkle.glasses);
      for (const mouth of ["bubblegum", "banana-bite"] as const) {
        const config = resolvePrimateConfig({ ...options, mouth });
        const { headwear, glasses, accessory, outfit, earring, faceDetail } = config;
        const extras = [headwear, glasses, accessory, outfit, earring, faceDetail];
        expect(extras.filter((item) => item && item !== "none")).toHaveLength(1);
        expect(config.mouth).toBe(mouth);
      }
    }
    const manual = resolvePrimateConfig({
      seed: "test",
      eyes: "wink",
      mouth: "yawn",
      glasses: "pixel",
    });
    expect(manual).toMatchObject({ eyes: "wink", mouth: "yawn", glasses: "pixel" });
  });

  test("round-trips serialized pangen:v1 configs (presets, bgStyle, and custom hex)", () => {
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

    const withTransparent = { ...PRIMATE_PRESETS[0]!.config, bgStyle: "none" as const };
    const transparentId = serializePrimateConfig(withTransparent);
    expect(transparentId).toContain(":bs=none");
    expect(parsePrimateConfig(transparentId)).toEqual(withTransparent);

    // Canonicalizes explicit bs=spotlight by omitting default bgStyle
    const spotlightParsed = parsePrimateConfig(
      "pangen:v1:sp=gorilla:p=natural:e=bright:m=smirk:hw=none:g=none:ac=none:bg=dbeafe:bs=spotlight",
    );
    expect(spotlightParsed).toEqual(PRIMATE_PRESETS[0]!.config);

    // Custom 6-digit hex bgColor stays consistent across config, id, and svg
    const customHex = createPrimateAvatar({
      species: "orangutan",
      bgColor: "#112233",
      bgStyle: "solid",
      flip: true,
    });
    expect(customHex.config.bgColor).toBe("112233");
    expect(customHex.id).toContain(":bg=112233");
    expect(customHex.svg).toContain('fill="#112233"');
    expect(customHex.svg).toContain('transform="translate(256 0) scale(-1 1)"');
    expect(parsePrimateConfig(customHex.id)).toEqual(customHex.config);

    // Invalid/malicious serialized IDs are rejected
    expect(
      parsePrimateConfig(
        "pangen:v1:sp=<script>:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=fef3c7",
      ),
    ).toBeNull();
    expect(parsePrimateConfig("pangen:v1:sp=gorilla")).toBeNull();
    expect(parsePrimateConfig("custom:v1:s=f2d3b1")).toBeNull();
    // Duplicate key
    expect(
      parsePrimateConfig(
        "pangen:v1:sp=gorilla:sp=gorilla:e=bright:m=smile:hw=none:g=none:ac=none:bg=fef3c7",
      ),
    ).toBeNull();
    // Prototype key
    expect(
      parsePrimateConfig(
        "pangen:v1:sp=gorilla:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=fef3c7:constructor=solid",
      ),
    ).toBeNull();
    // 9th part with non-bs key
    expect(
      parsePrimateConfig(
        "pangen:v1:sp=gorilla:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=fef3c7:extra=1",
      ),
    ).toBeNull();
    // Length cap (>240 chars) with valid key=value structure
    expect(
      parsePrimateConfig(
        `pangen:v1:sp=gorilla:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=fef3c7:bs=${"a".repeat(200)}`,
      ),
    ).toBeNull();
    // Invalid hex length
    expect(
      parsePrimateConfig(
        "pangen:v1:sp=gorilla:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=fff",
      ),
    ).toBeNull();

    // Unsupported-species earrings are canonicalized consistently in parsePrimateConfig and serializePrimateConfig
    const orangutanWithEarringId =
      "pangen:v1:sp=orangutan:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=dbeafe:er=gold-hoop";
    const parsedOrangutan = parsePrimateConfig(orangutanWithEarringId);
    expect(parsedOrangutan?.earring).toBeUndefined();
    expect(parsedOrangutan).toEqual(createPrimateAvatar({ id: orangutanWithEarringId }).config);
    expect(
      serializePrimateConfig({
        ...PRIMATE_PRESETS[1]!.config,
        earring: "gold-hoop",
      }),
    ).not.toContain(":er=");

    // serializePrimateConfig treats bgColor: "transparent" consistently with resolvePrimateConfig / renderPrimateSvg
    const transparentCfg = { ...DEFAULT_PRIMATE_CONFIG, bgColor: "transparent" };
    const transparentAliasId = serializePrimateConfig(transparentCfg);
    expect(transparentAliasId).toContain(":bs=none");
    expect(renderFromId(transparentAliasId)).toBe(renderPrimateSvg(transparentCfg));

    // serializePrimateConfig sanitizes invalid/missing required fields identically to DEFAULT_PRIMATE_CONFIG
    const sanitizedId = serializePrimateConfig({ species: "evil" } as never);
    expect(parsePrimateConfig(sanitizedId)).not.toBeNull();
    expect(sanitizedId).toBe(serializePrimateConfig(DEFAULT_PRIMATE_CONFIG));
    expect(serializePrimateConfig(null as never)).toBe(
      serializePrimateConfig(DEFAULT_PRIMATE_CONFIG),
    );
  });

  test("supports transparent backgrounds, accessibility attributes, and size sanitization", () => {
    const transparentByStyle = createPrimateAvatar({ species: "lemur", bgStyle: "none" });
    expect(transparentByStyle.svg).not.toContain('<rect width="256" height="256"');
    expect(transparentByStyle.config.bgStyle).toBe("none");

    const transparentByColor = createPrimateAvatar({ species: "lemur", bgColor: "transparent" });
    expect(transparentByColor.svg).not.toContain('<rect width="256" height="256"');
    expect(transparentByColor.config.bgStyle).toBe("none");

    // Accessibility: decorative by default, role="img" + aria-label + <title> when titled
    expect(transparentByStyle.svg).toContain('aria-hidden="true"');
    expect(transparentByStyle.svg).not.toContain('role="img"');

    const titled = createPrimateAvatar({ species: "gibbon", title: 'Gibbon "Pro" & <1>' });
    expect(titled.svg).toContain('role="img"');
    expect(titled.svg).toContain('aria-label="Gibbon &quot;Pro&quot; &amp; &lt;1&gt;"');
    expect(titled.svg).toContain("<title>Gibbon &quot;Pro&quot; &amp; &lt;1&gt;</title>");
    expect(titled.svg).not.toContain('aria-hidden="true"');
    assertBalancedSvgXml(titled.svg);

    // Size sanitization (check root <svg> tag)
    expect(createPrimateAvatar({ size: 64.6 }).svg).toMatch(/^<svg[^>]* width="65" height="65"/);
    expect(createPrimateAvatar({ size: 0.1 }).svg).toMatch(/^<svg[^>]* width="1" height="1"/);
    expect(createPrimateAvatar({ size: 1e30 }).svg).toMatch(
      /^<svg[^>]* width="16384" height="16384"/,
    );
    expect(createPrimateAvatar({ size: 0 }).svg).not.toMatch(/^<svg[^>]* width=/);
    expect(createPrimateAvatar({ size: -32 }).svg).not.toMatch(/^<svg[^>]* width=/);
    expect(createPrimateAvatar({ size: Number.NaN }).svg).not.toMatch(/^<svg[^>]* width=/);
    expect(createPrimateAvatar({ size: Number.POSITIVE_INFINITY }).svg).not.toMatch(
      /^<svg[^>]* width=/,
    );

    // Illegal XML 1.0 control characters and unpaired surrogates in title are stripped while preserving emoji pairs
    const ctrlTitle = createPrimateAvatar({ species: "gorilla", title: "Hi\x00\x07\x0c\x1b!" });
    expect(ctrlTitle.svg).toContain("<title>Hi!</title>");
    const emptyCtrlTitle = createPrimateAvatar({ species: "gorilla", title: "\x00\x07" });
    expect(emptyCtrlTitle.svg).toContain('aria-hidden="true"');
    expect(emptyCtrlTitle.svg).not.toContain("<title>");
    const surrogateTitle = createPrimateAvatar({
      species: "gorilla",
      title: "Hi\ud800\ud83d\udc12\udc00!",
    });
    expect(surrogateTitle.svg).toContain("<title>Hi🐒!</title>");
    expect(() => encodeURIComponent(surrogateTitle.toDataUri())).not.toThrow();
    const onlyLoneSurrogate = createPrimateAvatar({
      species: "gorilla",
      title: "\ud800\udc00".slice(0, 1),
    });
    expect(onlyLoneSurrogate.svg).toContain('aria-hidden="true"');
    expect(onlyLoneSurrogate.svg).not.toContain("<title>");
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

    assertBalancedSvgXml(hostile.svg);
    expect(hostile.svg).not.toContain("<script>");
    expect(hostile.svg).toContain("<title>Gorilla &gt; &lt;script&gt;&quot;&amp;</title>");
    expect(hostile.config.species).toBe("gorilla");

    // Direct renderPrimateSvg and null inputs also sanitize cleanly without throwing
    const directSvg = renderPrimateSvg({ species: "<evil>" } as never);
    assertBalancedSvgXml(directSvg);
    expect(directSvg).not.toContain("<evil>");
    // renderPrimateSvg ignores stray seed/id properties on config objects (e.g. database rows)
    const plainDefaultSvg = renderPrimateSvg(DEFAULT_PRIMATE_CONFIG);
    expect(renderPrimateSvg({ ...DEFAULT_PRIMATE_CONFIG, seed: "hello" } as never)).toBe(
      plainDefaultSvg,
    );
    const richId = createPrimateAvatar({
      species: "gorilla",
      outfit: "hoodie",
      earring: "pearl",
      faceDetail: "scar",
      bgStyle: "rings",
    }).id;
    expect(renderPrimateSvg({ ...DEFAULT_PRIMATE_CONFIG, id: richId } as never)).toBe(
      plainDefaultSvg,
    );
    expect(resolvePrimateConfig(null as never)).toEqual(DEFAULT_PRIMATE_CONFIG);
    assertBalancedSvgXml(createPrimateAvatar(null as never).svg);
    assertBalancedSvgXml(renderPrimateSvg(null as never, null as never));
    expect(createPrimateRoster(["a"], null as never)).toHaveLength(1);
    expect(createPrimateRoster("alice" as never)).toEqual([]);

    // svgToDataUri escapes unsafe URI characters cleanly and preserves valid XML on raw apostrophes & backslashes
    const uri = svgToDataUri('<svg><title>100% #1 "hi"</title></svg>');
    expect(uri).toBe(
      "data:image/svg+xml;charset=utf-8,%3Csvg%3E%3Ctitle%3E100%25 %231 'hi'%3C/title%3E%3C/svg%3E",
    );
    const apoUri = svgToDataUri(`<svg aria-label="Bob's"></svg>`);
    expect(apoUri).toBe(
      "data:image/svg+xml;charset=utf-8,%3Csvg aria-label=%22Bob%27s%22%3E%3C/svg%3E",
    );
    expect(decodeURIComponent(apoUri.slice("data:image/svg+xml;charset=utf-8,".length))).toBe(
      `<svg aria-label="Bob's"></svg>`,
    );
    const backslashUri = createPrimateAvatar({ species: "gorilla", title: "foo\\bar" }).toDataUri();
    expect(backslashUri).not.toContain("\\");
    expect(backslashUri).toContain("foo%5Cbar");
    const lineSepUri = svgToDataUri("<svg><title>a\fb\u2028c\u2029d</title></svg>");
    expect(lineSepUri).not.toContain("\f");
    expect(lineSepUri).toContain("a%0Cb%E2%80%A8c%E2%80%A9d");
    const wsUri = svgToDataUri(
      '<svg\nxmlns="http://www.w3.org/2000/svg"><title>A\tB\r\nC</title></svg>',
    );
    expect(wsUri).not.toMatch(/[\t\r\n]/);
    expect(wsUri).toContain("%0Axmlns=");
    expect(wsUri).toContain("A%09B%0D%0AC");
    expect(decodeURIComponent(wsUri.slice("data:image/svg+xml;charset=utf-8,".length))).toBe(
      "<svg\nxmlns='http://www.w3.org/2000/svg'><title>A\tB\r\nC</title></svg>",
    );

    // Seeding and roster APIs sanitize malformed runtime inputs without throwing
    expect(configFromSeed(null as never).species).toBeDefined();
    expect(
      configFromSeed("a", {
        species: "gorilla" as never,
        groups: "great-ape" as never,
        excludeSpecies: "gorilla" as never,
        palettes: "frost" as never,
        bgColors: "#ffffff" as never,
      }).species,
    ).toBeDefined();
    expect(createPrimateRoster(null as never)).toEqual([]);
    const coercedRoster = createPrimateRoster([1, 2, 3, Object.create(null)] as never);
    expect(coercedRoster).toHaveLength(4);
    expect(new Set(coercedRoster.map((a) => a.config.species)).size).toBe(4);

    // Mutable custom natural color maps do not return stale cached colors after mutation
    const customNatural = { ...PRIMATE_SPECIES_MAP.gorilla.natural };
    expect(resolveSpeciesColors(customNatural, "natural").fur).toBe("#2f333b");
    customNatural.fur = "#112233";
    expect(resolveSpeciesColors(customNatural, "natural").fur).toBe("#112233");

    // hexLuminance and resolveSpeciesColors handle malformed runtime inputs safely and freeze cached objects
    expect(hexLuminance("-f0000")).toBe(0.5);
    expect(hexLuminance("1z2z3z")).toBe(0.5);
    expect(hexLuminance(null as never)).toBe(0.5);
    expect(hexLuminance(" #fff ")).toBeCloseTo(1, 5);
    const fallbackColors = resolveSpeciesColors(
      PRIMATE_SPECIES_MAP.gorilla.natural,
      "invalid" as never,
    );
    expect(fallbackColors).toBe(PRIMATE_SPECIES_MAP.gorilla.natural);
    expect(Object.isFrozen(fallbackColors)).toBe(true);
    expect(Object.isFrozen(resolveSpeciesColors(null as never, "midnight"))).toBe(true);
    expect(Object.isFrozen(resolveSpeciesColors(null as never, "natural"))).toBe(true);
    expect(
      Object.isFrozen(resolveSpeciesColors(PRIMATE_SPECIES_MAP.gorilla.natural, "midnight")),
    ).toBe(true);
    expect(Object.isFrozen(DEFAULT_PRIMATE_CONFIG)).toBe(true);
    expect(Object.isFrozen(PRIMATE_PRESETS)).toBe(true);
    expect(Object.isFrozen(PRIMATE_PRESETS[0]!.config)).toBe(true);
    expect(Object.isFrozen(PRIMATE_SPECIES_MAP)).toBe(true);
    expect(Object.isFrozen(PRIMATE_SPECIES_MAP.gorilla.natural)).toBe(true);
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
    expect(schema.outfits).toEqual([...PRIMATE_OUTFIT_IDS]);
    expect(schema.earrings).toEqual([...PRIMATE_EARRING_IDS]);
    expect(schema.faceDetails).toEqual([...PRIMATE_FACE_DETAIL_IDS]);
    expect(schema.earringCompatibleSpecies.length).toBe(17);
    expect(schema.bgColors).toEqual([...PRIMATE_BG_COLORS]);
    expect(schema.bgStyles).toEqual([...PRIMATE_BG_STYLES]);
    expect(schema.shapes).toEqual([...PRIMATE_SHAPES]);
    expect(schema.clipModes).toEqual([...PRIMATE_CLIP_MODES]);
    expect(schema.groups).toEqual([...PRIMATE_GROUPS]);
    expect(schema.seedVersions).toEqual(PRIMATE_SEED_VERSIONS);
    expect(schema.maxIdLength).toBe(240);
    expect(schema.maxSize).toBe(16384);
    expect(schema.maxPngSize).toBe(4096);
    expect(schema.borderWidth).toEqual({ min: 1, max: 24, default: 8 });
    expect(schema.defaults).toEqual(DEFAULT_PRIMATE_CONFIG);
    expect(schema.bgPattern).toBe("^[0-9a-f]{6}$");
    expect(schema.idKeys).toEqual({
      required: ["sp", "p", "e", "m", "hw", "g", "ac", "bg"],
      optional: ["bs", "of", "er", "fd"],
    });
    expect(schema.idKeyFields).toEqual({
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
    });
    expect(schema.canonicalDefaults).toEqual({
      bgStyle: "spotlight",
      outfit: "none",
      earring: "none",
      faceDetail: "none",
    });
    expect(Object.keys(schema.speciesGroups).length).toBe(20);
    expect(schema.speciesGroups.tarsier).toBe("prosimian");
    expect(schema.bgTones.light.length).toBe(12);
    expect(schema.bgTones.dark.length).toBe(6);
    expect(schema.presets).toEqual(PRIMATE_PRESETS.map((p) => p.id));

    // .d.cts files never leak ESM .js specifiers and internal modules are pruned
    const distDir = new URL("../dist/", import.meta.url);
    for (const file of readdirSync(distDir)) {
      if (file.endsWith(".d.cts")) {
        expect(readFileSync(new URL(file, distDir), "utf8")).not.toMatch(/\.js["']/);
      }
    }
    for (const internal of ["curate", "validate", "features", "species"]) {
      expect(existsSync(new URL(`${internal}.d.ts`, distDir))).toBe(false);
      expect(existsSync(new URL(`${internal}.d.cts`, distDir))).toBe(false);
    }
  });

  test("supports shape clipping, dark background adaptation, and direct ID rendering", () => {
    // Shape clipping (zero <defs> IDs)
    const square = createPrimateAvatar({ species: "gorilla", shape: "square" });
    const rounded = createPrimateAvatar({ species: "gorilla", shape: "rounded" });
    const circle = createPrimateAvatar({ species: "gorilla", shape: "circle" });
    const invalidShape = createPrimateAvatar({ species: "gorilla", shape: "triangle" as never });

    expect(square.svg).not.toContain("clip-path=");
    expect(square.svg).toContain('filter="opacity(1)"');
    expect(invalidShape.svg).not.toContain("clip-path=");
    expect(rounded.svg).toContain('clip-path="inset(0 round 18.75%)"');
    expect(rounded.svg).toContain('filter="opacity(1)"');
    expect(circle.svg).toContain('clip-path="circle(50%)"');
    expect(circle.svg).toContain('filter="opacity(1)"');
    expect(circle.svg).not.toContain("<defs");
    assertBalancedSvgXml(rounded.svg);
    assertBalancedSvgXml(circle.svg);

    // Opt-in <defs><clipPath> clipping for resvg/Sharp/Inkscape
    const defsCircle = createPrimateAvatar({
      species: "gorilla",
      shape: "circle",
      clipMode: "defs",
    });
    expect(defsCircle.svg).toContain('<defs><clipPath id="pg-clip-circle">');
    expect(defsCircle.svg).toContain('clip-path="url(#pg-clip-circle)" filter="opacity(1)"');
    expect(defsCircle.svg.slice(0, defsCircle.svg.indexOf(">"))).not.toContain("filter=");
    assertBalancedSvgXml(defsCircle.svg);
    const defsRounded = createPrimateAvatar({
      species: "gorilla",
      shape: "rounded",
      clipMode: "defs",
    });
    expect(defsRounded.svg).toContain('<defs><clipPath id="pg-clip-rounded">');
    expect(defsRounded.svg).toContain('clip-path="url(#pg-clip-rounded)" filter="opacity(1)"');
    assertBalancedSvgXml(defsRounded.svg);

    // bgHex / bgColor overrides and invalid bgStyle preservation in renderPrimateSvg / renderFromId
    expect(renderPrimateSvg(PRIMATE_PRESETS[0]!.config, { bgHex: "transparent" })).not.toContain(
      '<rect width="256" height="256"',
    );
    expect(renderPrimateSvg(PRIMATE_PRESETS[0]!.config, { bgColor: "#112233" })).toContain(
      'fill="#112233"',
    );
    expect(
      renderPrimateSvg(PRIMATE_PRESETS[0]!.config, { bgHex: "", bgColor: "#112233" }),
    ).toContain('fill="#112233"');
    const transparentAvatar = createPrimateAvatar({ species: "gorilla", bgColor: "transparent" });
    expect(renderFromId(transparentAvatar.id, { bgHex: "#ff0000" })).toContain('fill="#ff0000"');
    expect(renderPrimateSvg(transparentAvatar.config, { bgColor: "#ff0000" })).toContain(
      'fill="#ff0000"',
    );
    expect(
      renderPrimateSvg(transparentAvatar.config, { bgColor: "#ff0000", bgStyle: "none" }),
    ).not.toContain('<rect width="256" height="256"');
    const restoredWithBg = createPrimateAvatar({ id: transparentAvatar.id, bgColor: "#ff0000" });
    expect(restoredWithBg.config.bgColor).toBe("ff0000");
    expect(restoredWithBg.config.bgStyle).toBeUndefined();
    expect(restoredWithBg.svg).toContain('fill="#ff0000"');
    const ringsCfg = resolvePrimateConfig({ species: "gorilla", bgStyle: "rings" });
    expect(renderPrimateSvg(ringsCfg, { bgStyle: "bogus" as never })).toContain('r="116"');

    // Dark & light background presets and adaptive canopy shading
    const lightBgs = PRIMATE_BG_OPTIONS.filter((b) => b.tone === "light");
    const darkBgs = PRIMATE_BG_OPTIONS.filter((b) => b.tone === "dark");
    expect(lightBgs.length).toBe(12);
    expect(darkBgs.length).toBe(6);
    expect(PRIMATE_BG_COLORS.length).toBe(18);

    const darkCanopy = createPrimateAvatar({
      species: "bonobo",
      bgColor: "1e1b4b",
      bgStyle: "canopy",
    });
    const lightCanopy = createPrimateAvatar({
      species: "bonobo",
      bgColor: "fef3c7",
      bgStyle: "canopy",
    });
    expect(darkCanopy.svg).toContain('fill="#fff" opacity="0.08"');
    expect(lightCanopy.svg).toContain('fill="#000" opacity="0.06"');

    // Direct ID rendering & overrides
    const source = createPrimateAvatar({
      species: "emperor-tamarin",
      palette: "midnight",
      headwear: "crown",
      bgColor: "1e293b",
      bgStyle: "sunburst",
    });
    const restored = createPrimateAvatar({ id: source.id, glasses: "monocle" });
    expect(restored.config.species).toBe("emperor-tamarin");
    expect(restored.config.palette).toBe("midnight");
    expect(restored.config.bgColor).toBe("1e293b");
    expect(restored.config.bgStyle).toBe("sunburst");
    expect(restored.config.glasses).toBe("monocle");

    // Invalid ID gracefully falls back to seed
    const fallbackToSeed = createPrimateAvatar({ id: "bad-id", seed: "player-7" });
    expect(fallbackToSeed.config).toEqual(configFromSeed("player-7"));

    // renderFromId returns SVG or null
    const renderedSvg = renderFromId(source.id, { shape: "circle", size: 96 });
    expect(renderedSvg).not.toBeNull();
    expect(renderedSvg!).toContain('width="96" height="96"');
    expect(renderedSvg!).toContain('clip-path="circle(50%)"');
    assertBalancedSvgXml(renderedSvg!);
    expect(renderFromId("not-a-valid-id")).toBeNull();
  });

  test("supports SeedOptions constraints in configFromSeed and createPrimateAvatar", () => {
    const darkHexes = new Set<string>(
      PRIMATE_BG_OPTIONS.filter((b) => b.tone === "dark").map((b) => b.id),
    );
    const lightHexes = new Set<string>(
      PRIMATE_BG_OPTIONS.filter((b) => b.tone === "light").map((b) => b.id),
    );

    for (let i = 0; i < 30; i += 1) {
      const cfg = configFromSeed(`constrained-${i}`, {
        groups: ["prosimian"],
        naturalWeight: 1,
        headwearChance: 0,
        glassesChance: 0,
        accessoryChance: 0,
        bgTone: "dark",
        bgStyleChance: 1,
      });
      expect(["lemur", "tarsier"]).toContain(cfg.species);
      expect(cfg.palette).toBe("natural");
      expect(cfg.headwear).toBe("none");
      expect(cfg.glasses).toBe("none");
      expect(cfg.accessory).toBe("none");
      expect(darkHexes.has(cfg.bgColor)).toBe(true);
      expect(["solid", "canopy", "sunburst", "rings", "dots", "stripes"]).toContain(cfg.bgStyle!);
    }

    const customPool = createPrimateAvatar({
      seed: "custom-pool",
      seedOptions: {
        species: ["gorilla", "bonobo"],
        palettes: ["frost", "berry"],
        bgColors: ["#abcdef"],
      },
    });
    expect(["gorilla", "bonobo"]).toContain(customPool.config.species);
    expect(["frost", "berry"]).toContain(customPool.config.palette);
    expect(customPool.config.bgColor).toBe("abcdef");

    const lightOnly = configFromSeed("light-seed", { bgTone: "light" });
    expect(lightHexes.has(lightOnly.bgColor)).toBe(true);

    for (let index = 0; index < 50; index++) {
      const darkCoat = {
        seed: `contrast-${index}`,
        species: "gorilla",
        palette: "natural",
      } as const;
      expect(lightHexes.has(resolvePrimateConfig(darkCoat).bgColor)).toBe(true);
      const custom = resolvePrimateConfig({ ...darkCoat, seedOptions: { bgTone: "dark" } });
      expect(darkHexes.has(custom.bgColor)).toBe(true);
    }

    // Incremental excludeSpecies for join-as-you-go rooms
    const excluded = configFromSeed("prosimian-join", {
      groups: ["prosimian"],
      excludeSpecies: ["lemur"],
    });
    expect(excluded.species).toBe("tarsier");

    // Seeding/curation override edge cases
    // 1. Unrestricted mode honors explicit species & headwear for earring eligibility
    const unrestEarring = resolvePrimateConfig({
      seed: "abc",
      species: "chimpanzee",
      seedOptions: { mode: "unrestricted", earringChance: 1 },
    });
    expect(unrestEarring.earring).toBeDefined();
    const unrestHeadphones = resolvePrimateConfig({
      seed: "hello",
      headwear: "headphones",
      seedOptions: { mode: "unrestricted", earringChance: 1 },
    });
    expect(unrestHeadphones.earring).toBeUndefined();

    // 2. Curated mode ignores dropped/unsupported pinned earring on earless species
    expect(
      resolvePrimateConfig({ seed: "hello", species: "orangutan", earring: "gold-hoop" }),
    ).toEqual(resolvePrimateConfig({ seed: "hello", species: "orangutan" }));

    // 3. Curated mode satisfies *Chance: 1 even when multiple pinned traits don't share one wardrobe look
    const multiPin = resolvePrimateConfig({
      seed: "hello",
      headwear: "crown",
      glasses: "round",
      seedOptions: { outfitChance: 1 },
    });
    expect(multiPin.headwear).toBe("crown");
    expect(multiPin.glasses).toBe("round");
    expect(multiPin.outfit).toBeDefined();

    // 4. Curated mode avoids picking tears behind pinned opaque sunglasses
    for (let i = 0; i < 100; i += 1) {
      const shadesGrin = resolvePrimateConfig({
        seed: `shades-grin-${i}`,
        mouth: "grin",
        glasses: "shades",
      });
      expect(shadesGrin.eyes).not.toBe("tears");
    }

    // 5. Empty/invalid bgColors does not disable dark-coat light background contrast
    for (let i = 0; i < 40; i += 1) {
      const cfg = resolvePrimateConfig({
        seed: `empty-bg-${i}`,
        species: "gorilla",
        palette: "natural",
        seedOptions: { bgColors: [] },
      });
      expect(lightHexes.has(cfg.bgColor)).toBe(true);
    }

    // 6. Curated mode relaxes strict look matching when a pinned trait's look omits requested *Chance slots
    for (let i = 0; i < 40; i += 1) {
      const crownGlasses = resolvePrimateConfig({
        seed: `cg-${i}`,
        headwear: "crown",
        seedOptions: { glassesChance: 1 },
      });
      expect(crownGlasses.headwear).toBe("crown");
      expect(crownGlasses.glasses).not.toBe("none");

      const mandrillBandana = resolvePrimateConfig({
        seed: `mb-${i}`,
        species: "mandrill",
        headwear: "bandana",
        seedOptions: { faceDetailChance: 1 },
      });
      expect(mandrillBandana.faceDetail).toBe("sweat-drop");

      const pinnedFaceDetail = resolvePrimateConfig({
        seed: `pfd-${i}`,
        faceDetail: "war-paint",
      });
      expect(pinnedFaceDetail.mouth).not.toBe("bubblegum");

      // 7. Curated mode satisfies cross-look 2-slot requests and avoids tears with pinned faceDetail
      const glassesAndDetail = configFromSeed(`gd-${i}`, {
        species: ["chimpanzee"],
        glassesChance: 1,
        faceDetailChance: 1,
      });
      expect(glassesAndDetail.glasses).not.toBe("none");
      expect(glassesAndDetail.faceDetail).toBeDefined();

      const goldenPair = configFromSeed(`gp-${i}`, {
        species: ["golden-tamarin"],
        headwearChance: 1,
        glassesChance: 1,
      });
      expect(["halo", "flower", "crown"]).toContain(goldenPair.headwear);
      expect(goldenPair.glasses).not.toBe("none");

      const sweatOpen = resolvePrimateConfig({
        seed: `so-${i}`,
        faceDetail: "sweat-drop",
        mouth: "open",
      });
      expect(sweatOpen.eyes).not.toBe("tears");
    }

    // 8. When requested slots exceed count (e.g. mouth prop limit=1), no slot is deterministically starved
    let hwWins = 0;
    let glWins = 0;
    for (let i = 0; i < 60; i += 1) {
      const cfg = resolvePrimateConfig({
        seed: `fair-${i}`,
        species: "chimpanzee",
        mouth: "bubblegum",
        seedOptions: { headwearChance: 1, glassesChance: 1 },
      });
      if (cfg.headwear !== "none") hwWins += 1;
      if (cfg.glasses !== "none") glWins += 1;
    }
    expect(hwWins).toBeGreaterThan(0);
    expect(glWins).toBeGreaterThan(0);

    // 9. Requested earringChance avoids picking headphones when no single look covers all 3 slots
    for (let i = 0; i < 40; i += 1) {
      const cfg = configFromSeed(`et-3slot-${i}`, {
        species: ["emperor-tamarin"],
        headwearChance: 1,
        glassesChance: 1,
        earringChance: 1,
      });
      expect(cfg.headwear).not.toBe("none");
      expect(cfg.headwear).not.toBe("headphones");
      expect(cfg.glasses).not.toBe("none");
      expect(cfg.earring).toBe("pearl");
    }

    // 10. Empty or invalid-only species/groups arrays do not wipe out the other active filter
    for (let i = 0; i < 20; i += 1) {
      expect(["lemur", "tarsier"]).toContain(
        configFromSeed(`empty-sp-${i}`, { groups: ["prosimian"], species: [] }).species,
      );
      expect(["gorilla", "bonobo"]).toContain(
        configFromSeed(`empty-gr-${i}`, { groups: [], species: ["gorilla", "bonobo"] }).species,
      );
      expect(["lemur", "tarsier"]).toContain(
        configFromSeed(`bad-sp-${i}`, {
          groups: ["prosimian"],
          species: ["not-a-species" as never],
        }).species,
      );
      expect(["gorilla", "bonobo"]).toContain(
        configFromSeed(`bad-gr-${i}`, {
          groups: ["not-a-group" as never],
          species: ["gorilla", "bonobo"],
        }).species,
      );
    }

    // 11. Pinned earring hidden under pinned headphones does not steal a visible extra slot
    for (let i = 0; i < 30; i += 1) {
      const cfg = resolvePrimateConfig({
        seed: `hp-ear-${i}`,
        species: "gorilla",
        headwear: "headphones",
        earring: "pearl",
        seedOptions: { glassesChance: 1, outfitChance: 1 },
      });
      expect(cfg.earring).toBe("pearl");
      expect(cfg.glasses).not.toBe("none");
      expect(cfg.outfit).toBeDefined();
    }

    // 12. Tie-breaking when requested slots fill count does not exclude looks with fewer optional slots
    let sawExplorerHawaiian = false;
    for (let i = 0; i < 120; i += 1) {
      const cfg = configFromSeed(`tarsier-tie-${i}`, {
        species: ["tarsier"],
        headwearChance: 1,
        glassesChance: 1,
        outfitChance: 1,
      });
      if (cfg.headwear === "explorer" && cfg.outfit === "hawaiian") {
        sawExplorerHawaiian = true;
        break;
      }
    }
    expect(sawExplorerHawaiian).toBe(true);
  });

  test("createPrimateRoster avoids duplicate species and stays stable as players join", () => {
    const seeds20 = Array.from({ length: 20 }, (_, i) => `lobby-player-${i}`);
    const roster20 = createPrimateRoster(seeds20, { shape: "circle", border: "#60a5fa" });
    expect(roster20.length).toBe(20);
    expect(new Set(roster20.map((a) => a.config.species)).size).toBe(20);
    expect(roster20[0]!.svg).toContain('clip-path="circle(50%)"');
    expect(roster20[0]!.svg).toContain('stroke="#60a5fa"');

    // Beyond 20 players wraps cleanly without clustering
    const seeds25 = Array.from({ length: 25 }, (_, i) => `lobby-player-${i}`);
    const roster25 = createPrimateRoster(seeds25);
    expect(new Set(roster25.slice(0, 20).map((a) => a.config.species)).size).toBe(20);
    expect(new Set(roster25.slice(20, 25).map((a) => a.config.species)).size).toBe(5);

    // Appending a new player never changes earlier players' avatars
    const five = createPrimateRoster(["alice", "bob", "carol", "dave", "eve"]);
    const six = createPrimateRoster(["alice", "bob", "carol", "dave", "eve", "frank"]);
    expect(six.slice(0, 5).map((a) => a.id)).toEqual(five.map((a) => a.id));

    // Respects group constraints and initial excludeSpecies
    const prosimians = createPrimateRoster(["p1", "p2"], {
      seedOptions: { groups: ["prosimian"] },
    });
    expect(new Set(prosimians.map((a) => a.config.species))).toEqual(new Set(["lemur", "tarsier"]));

    const restricted = createPrimateRoster(seeds20, {
      seedOptions: { species: ["gorilla", "lemur", "tarsier"], excludeSpecies: ["lemur"] },
    });
    for (let start = 0; start < restricted.length; start += 2) {
      const pair = restricted.slice(start, start + 2).map((avatar) => avatar.config.species);
      expect(pair.sort()).toEqual(["gorilla", "tarsier"]);
    }

    // Runtime id/species options passed by untrusted JS callers cannot defeat roster uniqueness
    const runtimeHardened = createPrimateRoster(["a", "b", "c"], {
      species: "gorilla",
      id: createPrimateAvatar({ species: "lemur" }).id,
    } as never);
    expect(new Set(runtimeHardened.map((a) => a.config.species)).size).toBe(3);
  });

  test("supports border rings, accentColor tinting, custom colors, animate, and base64 Data URIs", () => {
    // Border rings across shapes + width clamping
    const circleBorder = createPrimateAvatar({
      species: "gorilla",
      shape: "circle",
      border: { color: "#f5b82e", width: 10 },
    });
    expect(circleBorder.svg).toContain(
      '<circle cx="128" cy="128" r="125" stroke="#f5b82e" stroke-width="14"/>',
    );
    assertBalancedSvgXml(circleBorder.svg);

    const roundedBorder = createPrimateAvatar({
      species: "gorilla",
      shape: "rounded",
      border: "#38bdf8",
    });
    expect(roundedBorder.svg).toContain(
      '<rect x="2" y="2" width="252" height="252" rx="46" stroke="#38bdf8" stroke-width="12"/>',
    );

    const squareBorder = createPrimateAvatar({
      species: "gorilla",
      shape: "square",
      border: { color: "ff00aa", width: 99 },
    });
    expect(squareBorder.svg).toContain('stroke="#ff00aa" stroke-width="24"');

    // Invalid border hex is ignored safely
    const badBorder = createPrimateAvatar({
      species: "gorilla",
      border: '"/><script>alert(1)</script>',
    });
    expect(badBorder.svg).not.toContain("<script>");

    // accentColor tints themeable headwear, glasses, and accessories
    const tinted = createPrimateAvatar({
      species: "bonobo",
      headwear: "wizard",
      glasses: "heart",
      accessory: "bowtie",
      accentColor: "#6366f1",
    });
    expect(tinted.svg).toContain('fill="#6366f1"');
    expect(tinted.svg).toContain('stroke="#6366f1"');
    assertBalancedSvgXml(tinted.svg);

    // Custom species color overrides are sanitized
    const customCoat = createPrimateAvatar({
      species: "gorilla",
      colors: { fur: "#123456", face: 'bad"/><script>' },
    });
    expect(customCoat.svg).toContain('fill="#123456"');
    expect(customCoat.svg).not.toContain("<script>");
    assertBalancedSvgXml(customCoat.svg);

    // Opt-in accessible CSS micro-animations (zero <defs> IDs)
    const animated = createPrimateAvatar({
      species: "chimpanzee",
      headwear: "halo",
      animate: true,
    });
    expect(animated.svg).toContain("prefers-reduced-motion:no-preference");
    expect(animated.svg).toContain('class="pg-eyes"');
    expect(animated.svg).toContain('class="pg-halo"');
    expect(animated.svg).not.toContain("<defs");
    assertBalancedSvgXml(animated.svg);

    // Base64 Data URI decodes back identically (including Unicode titles)
    const unicode = createPrimateAvatar({
      species: "golden-tamarin",
      title: "Mico-Leão-Dourado 🐒",
    });
    const b64 = unicode.toBase64DataUri();
    expect(b64.startsWith("data:image/svg+xml;base64,")).toBe(true);
    expect(svgToBase64DataUri(unicode.svg)).toBe(b64);
    const decoded = Buffer.from(b64.slice("data:image/svg+xml;base64,".length), "base64").toString(
      "utf8",
    );
    expect(decoded).toBe(unicode.svg);
  });

  test("fits the portrait inside the ring without transforming the background or changing the ID", () => {
    const base = createPrimateAvatar({
      species: "golden-tamarin",
      headwear: "party-hat",
      bgStyle: "solid",
    });
    for (const shape of PRIMATE_SHAPES) {
      for (const width of [1, 8.5, 24, 99]) {
        const inset = Math.min(width, 24);
        const framed = createPrimateAvatar({
          id: base.id,
          shape,
          flip: true,
          border: { color: "#ffffff", width },
        });
        expect(framed.id).toBe(base.id);
        const transform = `translate(${inset} ${inset}) scale(${1 - inset / 128}) translate(256 0) scale(-1 1)`;
        expect(framed.svg).toContain(`transform="${transform}"`);
        expect(framed.svg.slice(0, framed.svg.indexOf(transform))).toContain('<rect width="256"');
        expect(framed.svg.lastIndexOf('stroke="#ffffff"')).toBeGreaterThan(
          framed.svg.lastIndexOf("</g>"),
        );
      }
    }
    expect(createPrimateAvatar({ id: base.id, border: "bad-color" }).svg).toBe(base.svg);
  });

  test("opaque sunglasses conceal eye edges without removing visible expressions", () => {
    for (const glasses of ["pixel", "shades"] as const) {
      const base = { species: "tarsier", glasses, animate: true } as const;
      const wide = createPrimateAvatar({ ...base, eyes: "wide" });
      const heart = createPrimateAvatar({ ...base, eyes: "heart" });
      expect(wide.id).not.toBe(heart.id);
      expect(wide.svg).toBe(heart.svg);
      expect(wide.svg).not.toContain('class="pg-eyes"');
      expect(wide.svg).not.toContain("<style>");
      expect(wide.svg).not.toContain('cx="101" cy="120" r="22"');
      expect(createPrimateAvatar({ ...base, headwear: "halo" }).svg).toContain("<style>");
      for (const eyes of ["tears", "fierce", "curious"] as const) {
        expect(createPrimateAvatar({ ...base, eyes }).svg).not.toBe(wide.svg);
      }
      // Spider-monkey eye patches also stay invariant across hidden eyes behind opaque shades
      expect(createPrimateAvatar({ species: "spider-monkey", glasses, eyes: "bright" }).svg).toBe(
        createPrimateAvatar({ species: "spider-monkey", glasses, eyes: "happy" }).svg,
      );
      // Dark-surface opaque shades receive a readable light rim stroke
      expect(createPrimateAvatar({ species: "lemur", glasses }).svg).toContain('stroke="#cbd5e1"');
    }

    // Tarsier eyelids use face skin (not iris accent), blink wraps iris + eyes, and closed eyes do not blink
    const tarsierChill = createPrimateAvatar({
      species: "tarsier",
      eyes: "chill",
      animate: true,
    }).svg;
    expect(tarsierChill).toContain('fill="#baa088" stroke="#1c171a" stroke-width="3.6"');
    expect(tarsierChill).toMatch(/class="pg-eyes"[^>]*><circle cx="101" cy="120" r="22"/);
    for (const closed of ["happy", "sleepy", "tears"] as const) {
      const closedAnim = createPrimateAvatar({
        species: "gorilla",
        eyes: closed,
        animate: true,
      }).svg;
      expect(closedAnim).not.toContain('class="pg-eyes"');
      expect(closedAnim).not.toContain("<style>");
    }
  });

  test("keeps brows outside the blink group and cheek details clear of the eyes", () => {
    const fierce = createPrimateAvatar({ species: "gorilla", eyes: "fierce", animate: true }).svg;
    expect(fierce).toMatch(/class="pg-eyes"[^]*?<\/g>[^]*?stroke-width="4.4"/);
    const scar = createPrimateAvatar({ species: "tarsier", faceDetail: "scar" }).svg;
    expect(scar).toContain('d="M105 144 l-12 15');
    const sweat = createPrimateAvatar({
      species: "tarsier",
      glasses: "shades",
      faceDetail: "sweat-drop",
    }).svg;
    expect(sweat.indexOf('fill="#38bdf8"')).toBeGreaterThan(sweat.lastIndexOf('fill="#111827"'));
    const lemur = createPrimateAvatar({ species: "lemur", faceDetail: "freckles" });
    const spider = createPrimateAvatar({ species: "spider-monkey", faceDetail: "freckles" });
    expect(lemur.svg).toContain('<g fill="#4c210e"');
    expect(spider.svg).toContain('<g fill="#fef3c7"');
  });

  test("places cheek stickers above markings and opposite competing accessories", () => {
    const options = {
      species: "mandrill",
      faceDetail: "star-sticker",
      accentColor: "#ab12cd",
    } as const;
    const plain = createPrimateAvatar(options).svg;
    const stickerX = (svg: string) =>
      Number(svg.match(/<path d="M([\d.]+) [^"]+" fill="#ab12cd"/)?.[1]);
    expect(plain.indexOf('fill="#ab12cd"')).toBeGreaterThan(plain.indexOf('cy="149"'));
    expect(stickerX(plain)).toBeGreaterThan(128);
    expect(stickerX(createPrimateAvatar({ ...options, accessory: "bandaid" }).svg)).toBeLessThan(
      128,
    );
    expect(stickerX(createPrimateAvatar({ ...options, mouth: "banana-bite" }).svg)).toBeLessThan(
      128,
    );
  });

  test("keeps tall headwear (beanie, wizard, party-hat) safely inside viewBox and circle bounds", () => {
    for (const species of PRIMATE_SPECIES_IDS) {
      const { hatY } = buildSpeciesGeometry(species, PRIMATE_SPECIES_MAP[species].natural).anchors;
      // Beanie pom-pom (cy=27, r=9.5, stroke/2=1.8) with clamped minDy=-6
      const beanieDy = Math.max(-6, hatY - 60);
      const beanieTopY = 27 - 9.5 - 1.8 + beanieDy;
      expect(beanieTopY).toBeGreaterThanOrEqual(4);

      for (const headwear of ["beanie", "wizard", "party-hat", "cap", "beret"] as const) {
        assertBalancedSvgXml(createPrimateAvatar({ species, headwear, shape: "circle" }).svg);
      }
    }
  });

  test("supports outfits, species-aware earrings, face details, and optional v1 ID round-trip", () => {
    // 17 ear-visible species support earrings; 3 maned/tufted species do not — all 3 sources stay in parity
    for (const species of PRIMATE_SPECIES_IDS) {
      const supports = speciesSupportsEarrings(species);
      expect(supports).toBe(!UNSUPPORTED_EARRING_SPECIES.has(species));
      expect(supports).toBe(
        Boolean(
          buildSpeciesGeometry(species, PRIMATE_SPECIES_MAP[species].natural).anchors.earLobe,
        ),
      );
    }
    expect(speciesSupportsEarrings("chimpanzee")).toBe(true);
    expect(speciesSupportsEarrings("lemur")).toBe(true);
    expect(speciesSupportsEarrings("tarsier")).toBe(true);
    expect(speciesSupportsEarrings("orangutan")).toBe(false);
    expect(speciesSupportsEarrings("golden-tamarin")).toBe(false);
    expect(speciesSupportsEarrings("marmoset")).toBe(false);

    // Unsupported species automatically drop earring from config, ID, and SVG
    const orangutan = createPrimateAvatar({ species: "orangutan", earring: "gold-hoop" });
    expect(orangutan.config.earring).toBeUndefined();
    expect(orangutan.id).not.toContain(":er=");

    // Headphones suppress earring rendering cleanly without mutating config
    const chimpPlain = createPrimateAvatar({ species: "chimpanzee", headwear: "headphones" });
    const chimpHeadphonesEarring = createPrimateAvatar({
      species: "chimpanzee",
      headwear: "headphones",
      earring: "gold-hoop",
    });
    expect(chimpHeadphonesEarring.svg).toBe(chimpPlain.svg);

    // Full optional-field round-trip in pangen:v1:
    const full = createPrimateAvatar({
      species: "bonobo",
      eyes: "heart",
      mouth: "bubblegum",
      outfit: "hoodie",
      earring: "star-drop",
      faceDetail: "war-paint",
      bgStyle: "rings",
    });
    expect(full.id).toContain(":bs=rings:of=hoodie:er=star-drop:fd=war-paint");
    expect(parsePrimateConfig(full.id)).toEqual(full.config);
    assertBalancedSvgXml(full.svg);

    // SeedOptions respects speciesSupportsEarrings & headphones
    for (let i = 0; i < 25; i += 1) {
      const noEars = configFromSeed(`maned-${i}`, {
        species: ["orangutan", "golden-tamarin", "marmoset"],
        earringChance: 1,
        outfitChance: 1,
        faceDetailChance: 1,
      });
      expect(noEars.earring).toBeUndefined();
      expect(noEars.outfit).toBeDefined();
      expect(noEars.faceDetail).toBeDefined();

      const withEars = configFromSeed(`eared-${i}`, {
        species: ["chimpanzee"],
        headwearChance: 0,
        earringChance: 1,
      });
      expect(withEars.earring).toBeDefined();
    }

    // Layering invariants: outfits render before manes/ruffs, after lemur tail
    const goldenHoodie = createPrimateAvatar({ species: "golden-tamarin", outfit: "hoodie" }).svg;
    const mane = buildSpeciesGeometry(
      "golden-tamarin",
      PRIMATE_SPECIES_MAP["golden-tamarin"].natural,
    ).back;
    expect(goldenHoodie).toContain('fill="#6366f1"');
    expect(goldenHoodie.indexOf(mane)).toBeGreaterThan(goldenHoodie.indexOf('fill="#6366f1"'));
    const lemurSweater = createPrimateAvatar({ species: "lemur", outfit: "sweater" }).svg;
    expect(lemurSweater.indexOf('stroke-dasharray="12 12"')).toBeLessThan(
      lemurSweater.indexOf('fill="#d97706"'),
    );

    // Tarsier scar renders after eyeBack; Bonobo sweat-drop renders after bangs (front)
    const tarsierScar = createPrimateAvatar({ species: "tarsier", faceDetail: "scar" }).svg;
    expect(tarsierScar.indexOf('r="22"')).toBeLessThan(tarsierScar.indexOf('stroke="#881337"'));
    const bonoboSweat = createPrimateAvatar({ species: "bonobo", faceDetail: "sweat-drop" }).svg;
    const bangs = buildSpeciesGeometry("bonobo", PRIMATE_SPECIES_MAP.bonobo.natural).front;
    expect(bonoboSweat).toContain(bangs);
    expect(bonoboSweat.indexOf(bangs)).toBeLessThan(bonoboSweat.indexOf('fill="#38bdf8"'));
  });

  test("svgToPngBlob and avatar.toPngBlob reject cleanly outside browser DOM environments", async () => {
    await expect(svgToPngBlob("<svg></svg>")).rejects.toThrow("browser DOM environment");
    await expect(createPrimateAvatar({ species: "gorilla" }).toPngBlob(256)).rejects.toThrow(
      "browser DOM environment",
    );
  });

  test("svgToPngBlob injects explicit SVG dimensions, clamps huge sizes, and revokes object URLs", async () => {
    const origDocument = globalThis.document;
    const origImage = globalThis.Image;
    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;

    let capturedBlob: Blob | null = null;
    let drawnSize = 0;
    let revokedCount = 0;
    let failDecode = false;

    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => {
          if (failDecode) this.onerror?.();
          else this.onload?.();
        });
      }
    }

    try {
      (globalThis as Record<string, unknown>).Image = MockImage;
      (globalThis as Record<string, unknown>).document = {
        createElement: () => ({
          width: 0,
          height: 0,
          getContext: () => ({
            drawImage: (_img: unknown, _x: number, _y: number, w: number) => {
              drawnSize = w;
            },
          }),
          toBlob: (cb: (b: Blob | null) => void) => cb(new Blob(["png"], { type: "image/png" })),
        }),
      };
      URL.createObjectURL = (blob: Blob) => {
        capturedBlob = blob;
        return "blob:mock";
      };
      URL.revokeObjectURL = () => {
        revokedCount += 1;
      };

      const viewBoxOnly = createPrimateAvatar({ species: "gorilla" }).svg;
      const out = await svgToPngBlob(viewBoxOnly, 99999);
      expect(out.type).toBe("image/png");
      expect(drawnSize).toBe(4096);
      expect(await capturedBlob!.text()).toContain('width="4096" height="4096"');
      expect(revokedCount).toBe(1);

      const smallSvg = createPrimateAvatar({ species: "gorilla", size: 32 }).svg;
      await svgToPngBlob(smallSvg, 512);
      const smallText = await capturedBlob!.text();
      expect(smallText).toContain('width="512" height="512"');
      expect(smallText).not.toContain('width="32"');

      // Single-quoted dimensions and CSS circle clip-path are normalized for cross-engine rasterization
      await svgToPngBlob(
        `<svg xmlns="http://www.w3.org/2000/svg" width='32' height='32'></svg>`,
        256,
      );
      const sqText = await capturedBlob!.text();
      expect(sqText).toContain('width="256" height="256"');
      expect(sqText).not.toContain("width='32'");

      const cssCircle = createPrimateAvatar({ species: "gorilla", shape: "circle" }).svg;
      await svgToPngBlob(cssCircle, 256);
      const clipText = await capturedBlob!.text();
      expect(clipText).toContain('<defs><clipPath id="pg-png-clip-circle">');
      expect(clipText).toContain('<g clip-path="url(#pg-png-clip-circle)" filter="opacity(1)">');
      expect(clipText.slice(0, clipText.indexOf(">"))).not.toContain("filter=");
      expect(clipText).not.toContain('clip-path="circle(50%)"');

      // SVGs with leading XML declarations still wrap clipPath inside <svg>, and self-closing <svg/> stays valid
      await svgToPngBlob(`<?xml version="1.0"?>${cssCircle}`, 256);
      const xmlDeclText = await capturedBlob!.text();
      expect(xmlDeclText.startsWith('<?xml version="1.0"?><svg')).toBe(true);
      expect(xmlDeclText).toContain('<defs><clipPath id="pg-png-clip-circle">');

      await svgToPngBlob(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"/>`, 128);
      expect(await capturedBlob!.text()).toBe(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="128" height="128"/>`,
      );

      await expect(svgToPngBlob(null as never, 256)).rejects.toThrow("SVG string");

      failDecode = true;
      await expect(svgToPngBlob(viewBoxOnly, 256)).rejects.toThrow("Failed to decode SVG");
      expect(revokedCount).toBe(7);
    } finally {
      (globalThis as Record<string, unknown>).document = origDocument;
      (globalThis as Record<string, unknown>).Image = origImage;
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });

  test("PangenAvatarElement avoids redundant pre-connect renders, respects attributes, and humanizes alt", async () => {
    const { PangenAvatarElement } = await import("../src/element.js");
    const attrs = new Map<string, string>();
    let styleWrites = 0;
    let srcWrites = 0;
    const styleEl = {
      _text: "",
      get textContent() {
        return this._text;
      },
      set textContent(v: string) {
        styleWrites += 1;
        this._text = v;
      },
    };
    const imgEl = {
      _src: "",
      get src() {
        return this._src;
      },
      set src(v: string) {
        srcWrites += 1;
        this._src = v;
      },
      alt: "",
      attrs: new Map<string, string>(),
      setAttribute(k: string, v: string) {
        this.attrs.set(k, v);
      },
    };
    const origDocument = globalThis.document;
    try {
      (globalThis as Record<string, unknown>).document = {
        createElement: (tag: string) => (tag === "style" ? styleEl : imgEl),
      };

      class TestElement extends PangenAvatarElement {
        isConnected = false;
        renderCount = 0;
        attachShadow() {
          return { append: () => {} } as unknown as ShadowRoot;
        }
        hasAttribute(name: string) {
          return attrs.has(name);
        }
        getAttribute(name: string) {
          return attrs.get(name) ?? null;
        }
        setAttribute(name: string, value: string) {
          const prev = attrs.get(name) ?? null;
          attrs.set(name, value);
          this.attributeChangedCallback(name, prev, value);
        }
        removeAttribute(name: string) {
          const prev = attrs.get(name) ?? null;
          attrs.delete(name);
          this.attributeChangedCallback(name, prev, null);
        }
        override render() {
          this.renderCount += 1;
          super.render();
        }
      }

      const el = new TestElement();
      expect(imgEl.attrs.get("width")).toBe("256");
      expect(imgEl.attrs.get("height")).toBe("256");
      attrs.set("species", "golden-tamarin");
      el.attributeChangedCallback("species", null, "golden-tamarin");
      attrs.set("shape", "circle");
      el.attributeChangedCallback("shape", null, "circle");
      attrs.set("clip-mode", "defs");
      el.attributeChangedCallback("clip-mode", null, "defs");
      attrs.set("flip", " FALSE ");
      el.attributeChangedCallback("flip", null, " FALSE ");
      expect(el.renderCount).toBe(0);

      el.isConnected = true;
      el.connectedCallback();
      expect(el.renderCount).toBe(1);
      expect(imgEl.alt).toBe("Golden Tamarin avatar");
      expect(styleEl._text).toContain("aspect-ratio:1");
      expect(el.avatar?.svg).toContain('clip-path="url(#pg-clip-circle)"');
      expect(el.avatar?.svg).not.toContain("scale(-1 1)");

      // No-op attribute change does not re-render
      el.attributeChangedCallback("shape", "circle", "circle");
      expect(el.renderCount).toBe(1);

      attrs.set("flip", "");
      el.attributeChangedCallback("flip", " FALSE ", "");
      expect(el.renderCount).toBe(2);
      expect(el.avatar?.svg).toContain("scale(-1 1)");
      expect(srcWrites).toBe(2);
      expect(styleWrites).toBe(1);

      // Attribute change that produces identical SVG & style skips redundant DOM writes
      attrs.set("border-width", "   ");
      el.attributeChangedCallback("border-width", null, "   ");
      expect(el.renderCount).toBe(3);
      expect(srcWrites).toBe(2);
      expect(styleWrites).toBe(1);

      // Whitespace or non-positive border-width falls back to default 8 (not clamped 1); circle ring overdraws +4 outward
      el.border = "#ffffff";
      expect(el.avatar?.svg).toContain(
        '<circle cx="128" cy="128" r="126" stroke="#ffffff" stroke-width="12"/>',
      );
      expect(el.avatar?.svg).toContain("translate(8 8)");
      el.borderWidth = 0;
      expect(el.avatar?.svg).toContain("translate(8 8)");
      expect(styleEl._text).toContain("border-radius:50%;overflow:hidden");

      // Reflected JS properties sync attributes & re-render without shadowing Element.prototype.animate
      el.bgColor = "#112233";
      expect(attrs.get("bg-color")).toBe("#112233");
      expect(el.bgColor).toBe("#112233");
      expect(el.avatar?.config.bgColor).toBe("112233");
      el.animated = true;
      expect(attrs.has("animate")).toBe(true);
      expect(el.animated).toBe(true);
      el.animated = false;
      expect(attrs.has("animate")).toBe(false);

      // Empty title explicitly writes decorative alt="" on the shadow <img>
      const emptyTitleAttrs = new Map<string, string>([["title", ""]]);
      let emptyAltWrites = 0;
      const emptyImg = {
        _alt: null as string | null,
        set alt(v: string) {
          emptyAltWrites += 1;
          this._alt = v;
        },
        get alt() {
          return this._alt ?? "";
        },
        src: "",
        setAttribute() {},
      };
      (globalThis as Record<string, unknown>).document = {
        createElement: (tag: string) =>
          tag === "img" ? emptyImg : { textContent: "", setAttribute() {} },
      };
      class EmptyTitleElement extends PangenAvatarElement {
        isConnected = true;
        attachShadow() {
          return { append() {} } as unknown as ShadowRoot;
        }
        hasAttribute(name: string) {
          return emptyTitleAttrs.has(name);
        }
        getAttribute(name: string) {
          return emptyTitleAttrs.get(name) ?? null;
        }
        setAttribute(name: string, value: string) {
          emptyTitleAttrs.set(name, value);
        }
        removeAttribute(name: string) {
          emptyTitleAttrs.delete(name);
        }
      }
      const decorative = new EmptyTitleElement();
      decorative.connectedCallback();
      expect(emptyAltWrites).toBe(1);
      expect(emptyImg._alt).toBe("");

      // Control-character title is sanitized consistently on shadow img.alt
      emptyTitleAttrs.set("title", "Hi\x00\x07!");
      decorative.render();
      expect(emptyImg._alt).toBe("Hi!");

      // Pre-upgrade own properties flush on connect in a single render and stay reactive
      const upgradeAttrs = new Map<string, string>();
      class UpgradeTestElement extends PangenAvatarElement {
        isConnected = false;
        renderCount = 0;
        attachShadow() {
          return { append() {} } as unknown as ShadowRoot;
        }
        hasAttribute(name: string) {
          return upgradeAttrs.has(name);
        }
        getAttribute(name: string) {
          return upgradeAttrs.get(name) ?? null;
        }
        setAttribute(name: string, value: string) {
          const prev = upgradeAttrs.get(name) ?? null;
          upgradeAttrs.set(name, value);
          this.attributeChangedCallback(name, prev, value);
        }
        removeAttribute(name: string) {
          const prev = upgradeAttrs.get(name) ?? null;
          upgradeAttrs.delete(name);
          this.attributeChangedCallback(name, prev, null);
        }
        override render() {
          this.renderCount += 1;
          super.render();
        }
      }
      const upgraded = new UpgradeTestElement();
      Object.defineProperty(upgraded, "seed", {
        value: "hydrate-me",
        writable: true,
        configurable: true,
      });
      Object.defineProperty(upgraded, "seedMode", {
        value: " UNRESTRICTED ",
        writable: true,
        configurable: true,
      });
      Object.defineProperty(upgraded, "flip", { value: true, writable: true, configurable: true });
      upgraded.isConnected = true;
      upgraded.connectedCallback();
      expect(upgraded.renderCount).toBe(1);
      expect(Object.hasOwn(upgraded, "seed")).toBe(false);
      expect(upgraded.avatar?.id).toBe(
        serializePrimateConfig(configFromSeed("hydrate-me", { mode: "unrestricted" })),
      );
      expect(upgraded.avatar?.svg).toContain("scale(-1 1)");
      upgraded.flip = false;
      expect(upgraded.renderCount).toBe(2);
      expect(upgraded.avatar?.svg).not.toContain("scale(-1 1)");

      // Reuses an existing Declarative Shadow DOM root cleanly instead of throwing
      let replacedNodes = 0;
      let attachCalls = 0;
      const existingRoot = {
        append: () => {},
        replaceChildren: (...nodes: unknown[]) => {
          replacedNodes = nodes.length;
        },
      } as unknown as ShadowRoot;
      class DeclarativeTestElement extends PangenAvatarElement {
        get shadowRoot() {
          return existingRoot;
        }
        attachShadow() {
          attachCalls += 1;
          return existingRoot;
        }
      }
      new DeclarativeTestElement();
      expect(attachCalls).toBe(0);
      expect(replacedNodes).toBe(2);

      // Reuses pre-rendered Declarative Shadow DOM <style> + <img part="img"> without wiping SSR nodes
      let ssrReplaced = 0;
      const ssrStyle = { textContent: "ssr" };
      const ssrImg = { src: "data:ssr", alt: "ssr" };
      const ssrRoot = {
        append: () => {},
        replaceChildren: () => {
          ssrReplaced += 1;
        },
        querySelector: (sel: string) =>
          sel === "style" ? ssrStyle : sel === 'img[part="img"]' ? ssrImg : null,
      } as unknown as ShadowRoot;
      class SsrDeclarativeElement extends PangenAvatarElement {
        get shadowRoot() {
          return ssrRoot;
        }
      }
      new SsrDeclarativeElement();
      expect(ssrReplaced).toBe(0);
      expect(ssrImg.src).toBe("data:ssr");
    } finally {
      (globalThis as Record<string, unknown>).document = origDocument;
    }
  });

  test("CLI binary generates SVGs, IDs, Data URIs, Base64, seed constraints, lists, and version", () => {
    const cliPath = new URL("../bin/pangen.mjs", import.meta.url).pathname;

    const svgOut = execFileSync("node", [cliPath, "player-42"], { encoding: "utf8" });
    assertBalancedSvgXml(svgOut);

    for (const mode of ["curated", "unrestricted"] as const) {
      const result = execFileSync("node", [cliPath, "hello", "--seed-mode", mode, "--print-id"], {
        encoding: "utf8",
      });
      expect(result.trim()).toBe(serializePrimateConfig(configFromSeed("hello", { mode })));
    }

    const idOut = execFileSync(
      "node",
      [cliPath, "--species", "tarsier", "--bg", "transparent", "--shape", "circle", "--print-id"],
      { encoding: "utf8" },
    ).trim();
    expect(isPrimateAvatarId(idOut)).toBe(true);
    expect(idOut).toContain("sp=tarsier");
    expect(idOut).toContain(":bs=none");

    const constrainedId = execFileSync(
      "node",
      [
        cliPath,
        "room-1",
        "--group",
        "prosimian",
        "--natural-only",
        "--no-headwear",
        "--no-glasses",
        "--no-accessory",
        "--print-id",
      ],
      { encoding: "utf8" },
    ).trim();
    const parsedCli = parsePrimateConfig(constrainedId);
    expect(parsedCli).not.toBeNull();
    expect(["lemur", "tarsier"]).toContain(parsedCli!.species);
    expect(parsedCli!.palette).toBe("natural");
    expect(parsedCli!.headwear).toBe("none");
    expect(parsedCli!.glasses).toBe("none");
    expect(parsedCli!.accessory).toBe("none");

    const styledSvg = execFileSync(
      "node",
      [
        cliPath,
        "--species",
        "gorilla",
        "--headwear",
        "wizard",
        "--shape",
        "circle",
        "--border",
        "f5b82e",
        "--border-width",
        "12",
        "--accent-color",
        "6366f1",
        "--animate",
      ],
      { encoding: "utf8" },
    );
    expect(styledSvg).toContain(
      '<circle cx="128" cy="128" r="124" stroke="#f5b82e" stroke-width="16"/>',
    );
    expect(styledSvg).toContain("translate(12 12)");
    expect(styledSvg).toContain('fill="#6366f1"');
    expect(styledSvg).toContain("prefers-reduced-motion:no-preference");

    const uriOut = execFileSync("node", [cliPath, "player-42", "--data-uri"], {
      encoding: "utf8",
    }).trim();
    expect(uriOut.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);

    const b64Out = execFileSync("node", [cliPath, "player-42", "--base64"], {
      encoding: "utf8",
    }).trim();
    expect(b64Out.startsWith("data:image/svg+xml;base64,")).toBe(true);

    const listOut = execFileSync("node", [cliPath, "--list", "species"], { encoding: "utf8" })
      .trim()
      .split("\n");
    expect(listOut).toEqual([...PRIMATE_SPECIES_IDS]);

    const versionOut = execFileSync("node", [cliPath, "--version"], { encoding: "utf8" }).trim();
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    expect(versionOut).toBe(pkg.version);

    const defsCliSvg = execFileSync(
      "node",
      [cliPath, "--species", "gorilla", "--shape", "circle", "--clip-mode", "defs"],
      { encoding: "utf8" },
    );
    expect(defsCliSvg).toContain('<defs><clipPath id="pg-clip-circle">');

    const noExtrasId = execFileSync(
      "node",
      [
        cliPath,
        "--no-headwear",
        "--no-glasses",
        "--no-accessory",
        "--no-outfit",
        "--no-earring",
        "--no-face-detail",
        "--print-id",
        "--",
        "-dash-seed",
      ],
      { encoding: "utf8" },
    ).trim();
    const parsedNoExtras = parsePrimateConfig(noExtrasId);
    expect(parsedNoExtras).not.toBeNull();
    expect(parsedNoExtras!.outfit).toBeUndefined();
    expect(parsedNoExtras!.earring).toBeUndefined();
    expect(parsedNoExtras!.faceDetail).toBeUndefined();

    const presetId = execFileSync(
      "node",
      [cliPath, "--preset", "primate-tarsier", "--headwear", "wizard", "--print-id"],
      { encoding: "utf8" },
    ).trim();
    const parsedPreset = parsePrimateConfig(presetId);
    expect(parsedPreset).toMatchObject({
      species: "tarsier",
      eyes: "wide",
      mouth: "surprised",
      headwear: "wizard",
    });

    const equalsId = execFileSync(
      "node",
      [cliPath, "--species=tarsier", "--headwear=wizard", "--print-id"],
      { encoding: "utf8" },
    ).trim();
    expect(equalsId).toContain("sp=tarsier");
    expect(equalsId).toContain("hw=wizard");
    expect(
      execFileSync("node", [cliPath, "--list=seed-modes"], { encoding: "utf8" }).trim().split("\n"),
    ).toEqual(["curated", "unrestricted"]);
    expect(
      execFileSync("node", [cliPath, "--list=bg-tones"], { encoding: "utf8" }).trim().split("\n"),
    ).toEqual(["all", "light", "dark"]);

    // CLI rejects invalid values, conflicting options, and prototype keys cleanly with non-zero exit code
    for (const badArgs of [
      ["--list", "toString"],
      ["--list="],
      ["--list", ""],
      ["--species", "not-a-species"],
      ["--preset", "not-a-preset"],
      ["--id", presetId, "--id", presetId],
      ["--preset", "primate-tarsier", "--preset", "primate-gorilla"],
      ["--id", presetId, "--preset", "primate-tarsier"],
      ["--id", presetId, "seed-a"],
      ["--preset", "primate-tarsier", "--seed", "seed-a"],
      ["--id", "bad-id"],
      ["--size", "abc"],
      ["--size", "0.5"],
      ["--size", "99999"],
      ["--bg", "not-hex"],
      ["--border-width", "12"],
      ["--border", "ffffff", "--border-width", "30"],
      ["--group", "prosimian"],
      ["--id", presetId, "--natural-only"],
      ["seed-a", "--seed", "seed-b"],
      ["--seed", "seed-a", "--seed", "seed-b"],
      ["player-42", "--print-id", "--base64"],
      ["player-42", "--flip=true"],
      ["player-42", "-o", ""],
      ["seed-a", "-o", "/nonexistent-pangen-dir/out.svg"],
    ]) {
      expect(() => execFileSync("node", [cliPath, ...badArgs], { stdio: "pipe" })).toThrow();
    }
  });

  test("production builds keep the side-effect-only component registration", async () => {
    const bundle = await Bun.build({
      entrypoints: [new URL("./fixtures/element.ts", import.meta.url).pathname],
      target: "browser",
      minify: true,
    });
    expect(bundle.success).toBe(true);
    expect(await bundle.outputs[0]!.text()).toContain("pangen-avatar");
  });

  test("ESM & CJS subpath bundles (including pangen/element) load cleanly and stay lightweight", async () => {
    const metaEsm = await import("../dist/meta.js");
    const presetsEsm = await import("../dist/presets.js");
    const serializeEsm = await import("../dist/serialize.js");
    const elementEsm = await import("../dist/element.js");

    expect(metaEsm.PRIMATE_SPECIES_LIST.length).toBe(20);
    expect(presetsEsm.PRIMATE_PRESETS.length).toBe(20);
    expect(typeof elementEsm.PangenAvatarElement).toBe("function");
    expect(typeof elementEsm.definePangenElement).toBe("function");
    expect(
      serializeEsm.parsePrimateConfig(
        serializeEsm.serializePrimateConfig(presetsEsm.DEFAULT_PRIMATE_CONFIG),
      ),
    ).toEqual(presetsEsm.DEFAULT_PRIMATE_CONFIG);

    const indexCjs = require("../dist/index.cjs");
    const metaCjs = require("../dist/meta.cjs");
    const presetsCjs = require("../dist/presets.cjs");
    const serializeCjs = require("../dist/serialize.cjs");
    const elementCjs = require("../dist/element.cjs");

    expect(indexCjs.createPrimateAvatar({ species: "gorilla" }).svg.startsWith("<svg ")).toBe(true);
    expect(metaCjs.PRIMATE_SPECIES_LIST.length).toBe(20);
    expect(presetsCjs.PRIMATE_PRESETS.length).toBe(20);
    expect(serializeCjs.isPrimateAvatarId("pangen:v1:test")).toBe(true);
    expect(typeof elementCjs.PangenAvatarElement).toBe("function");

    // Ensure meta and serialize subpaths stay decoupled from the SVG renderer and don't leak internal sets
    expect(Object.keys(serializeEsm).sort()).toEqual([
      "PANGEN_PREFIX",
      "isPrimateAvatarId",
      "parsePrimateConfig",
      "serializePrimateConfig",
    ]);
    const metaCjsBytes = statSync(new URL("../dist/meta.cjs", import.meta.url)).size;
    const serializeCjsBytes = statSync(new URL("../dist/serialize.cjs", import.meta.url)).size;
    expect(metaCjsBytes).toBeLessThan(15_000);
    expect(serializeCjsBytes).toBeLessThan(6_000);

    // Ensure ESM subpath entrypoints + reachable chunks also stay decoupled from the SVG renderer
    const esmGraphBytes = (entry: string) => {
      const visited = new Set<string>();
      const queue = [entry];
      let total = 0;
      while (queue.length > 0) {
        const file = queue.pop()!;
        if (visited.has(file)) continue;
        visited.add(file);
        const url = new URL(`../dist/${file}`, import.meta.url);
        const content = readFileSync(url, "utf8");
        total += statSync(url).size;
        for (const match of content.matchAll(/from\s*["']\.\/([^"']+\.js)["']/g)) {
          queue.push(match[1]!);
        }
      }
      return total;
    };
    expect(esmGraphBytes("meta.js")).toBeLessThan(15_000);
    expect(esmGraphBytes("serialize.js")).toBeLessThan(6_000);

    // Strict non-DOM consumer typecheck (NodeNext, exactOptionalPropertyTypes, skipLibCheck: false)
    const checkDir = mkdtempSync(join(tmpdir(), "pangen-dts-check-"));
    try {
      const distRoot = new URL("../dist", import.meta.url).pathname;
      writeFileSync(join(checkDir, "package.json"), JSON.stringify({ type: "module" }));
      writeFileSync(
        join(checkDir, "tsconfig.json"),
        JSON.stringify({
          compilerOptions: {
            target: "ES2022",
            module: "NodeNext",
            moduleResolution: "NodeNext",
            lib: ["ES2022"],
            strict: true,
            exactOptionalPropertyTypes: true,
            skipLibCheck: false,
            noEmit: true,
            types: [],
          },
          include: ["esm.ts", "cjs.cts"],
        }),
      );
      writeFileSync(
        join(checkDir, "esm.ts"),
        [
          `import { createPrimateAvatar, renderFromId } from "${distRoot}/index.js";`,
          `import { PangenAvatarElement, definePangenElement } from "${distRoot}/element.js";`,
          `const av = createPrimateAvatar({ species: "gorilla", size: undefined, title: undefined });`,
          `const svg = renderFromId(av.id, { shape: undefined, bgColor: "#112233" });`,
          `void [svg, PangenAvatarElement, definePangenElement];`,
        ].join("\n"),
      );
      writeFileSync(
        join(checkDir, "cjs.cts"),
        [
          `import pangen = require("${distRoot}/index.cjs");`,
          `import el = require("${distRoot}/element.cjs");`,
          `const av = pangen.createPrimateAvatar({ species: "gorilla", size: undefined });`,
          `void [av, el.PangenAvatarElement];`,
        ].join("\n"),
      );
      execFileSync("bunx", ["tsc", "-p", join(checkDir, "tsconfig.json")], { stdio: "pipe" });
    } finally {
      rmSync(checkDir, { recursive: true, force: true });
    }
  });
});
