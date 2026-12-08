import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import {
  configFromSeed,
  createPrimateAvatar,
  hexLuminance,
  isDarkColor,
  isPrimateAvatarId,
  parsePrimateConfig,
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_BG_OPTIONS,
  PRIMATE_BG_STYLES,
  PRIMATE_EYE_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_PRESETS,
  PRIMATE_SHAPES,
  PRIMATE_SPECIES_IDS,
  PRIMATE_SPECIES_MAP,
  renderFromId,
  renderPrimateSvg,
  resolvePrimateConfig,
  resolveSpeciesColors,
  serializePrimateConfig,
  svgToDataUri,
  svgToPngBlob,
} from "../src/index.js";
import { buildSpeciesGeometry } from "../src/species.js";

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
    expect(tarsierGlasses.svg).toContain("scale(1.2)");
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
    expect(overridden.eyes).toBe(a.config.eyes);
    expect(overridden.mouth).toBe(a.config.mouth);

    // Sequential seeds should hit a broad spread of species (at least 12 distinct in 40 seeds)
    const speciesSeen = new Set<string>();
    for (let i = 0; i < 40; i += 1) {
      speciesSeen.add(configFromSeed(`player-${i}`).species);
    }
    expect(speciesSeen.size).toBeGreaterThanOrEqual(12);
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
    // Length cap (>180 chars)
    expect(parsePrimateConfig(`pangen:v1:${"a".repeat(200)}`)).toBeNull();
    // Invalid hex length
    expect(
      parsePrimateConfig(
        "pangen:v1:sp=gorilla:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=fff",
      ),
    ).toBeNull();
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
    expect(createPrimateAvatar({ size: 0 }).svg).not.toMatch(/^<svg[^>]* width=/);
    expect(createPrimateAvatar({ size: -32 }).svg).not.toMatch(/^<svg[^>]* width=/);
    expect(createPrimateAvatar({ size: Number.NaN }).svg).not.toMatch(/^<svg[^>]* width=/);
    expect(createPrimateAvatar({ size: Number.POSITIVE_INFINITY }).svg).not.toMatch(
      /^<svg[^>]* width=/,
    );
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

    // Direct renderPrimateSvg also sanitizes untrusted configs
    const directSvg = renderPrimateSvg({ species: "<evil>" } as never);
    assertBalancedSvgXml(directSvg);
    expect(directSvg).not.toContain("<evil>");

    // svgToDataUri escapes unsafe URI characters cleanly
    const uri = svgToDataUri('<svg><title>100% #1 "hi"</title></svg>');
    expect(uri).toBe(
      "data:image/svg+xml;charset=utf-8,%3Csvg%3E%3Ctitle%3E100%25 %231 'hi'%3C/title%3E%3C/svg%3E",
    );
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
    expect(schema.shapes).toEqual([...PRIMATE_SHAPES]);
    expect(schema.presets).toEqual(PRIMATE_PRESETS.map((p) => p.id));
  });

  test("supports shape clipping, dark background adaptation, and direct ID rendering", () => {
    // Shape clipping (zero <defs> IDs)
    const square = createPrimateAvatar({ species: "gorilla", shape: "square" });
    const rounded = createPrimateAvatar({ species: "gorilla", shape: "rounded" });
    const circle = createPrimateAvatar({ species: "gorilla", shape: "circle" });
    const invalidShape = createPrimateAvatar({ species: "gorilla", shape: "triangle" as never });

    expect(square.svg).not.toContain("clip-path=");
    expect(invalidShape.svg).not.toContain("clip-path=");
    expect(rounded.svg).toContain('clip-path="inset(0 round 18.75%)"');
    expect(circle.svg).toContain('clip-path="circle(50%)"');
    expect(circle.svg).not.toContain("<defs");
    assertBalancedSvgXml(rounded.svg);
    assertBalancedSvgXml(circle.svg);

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
      expect(["solid", "canopy", "sunburst"]).toContain(cfg.bgStyle!);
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
  });

  test("svgToPngBlob throws a descriptive error outside browser DOM environments", async () => {
    await expect(svgToPngBlob("<svg></svg>")).rejects.toThrow("browser DOM environment");
  });

  test("CLI binary generates SVGs, IDs, Data URIs, trait lists, and version", () => {
    const cliPath = new URL("../bin/pangen.mjs", import.meta.url).pathname;

    const svgOut = execFileSync("node", [cliPath, "player-42"], { encoding: "utf8" });
    assertBalancedSvgXml(svgOut);

    const idOut = execFileSync(
      "node",
      [cliPath, "--species", "tarsier", "--bg", "transparent", "--shape", "circle", "--print-id"],
      { encoding: "utf8" },
    ).trim();
    expect(isPrimateAvatarId(idOut)).toBe(true);
    expect(idOut).toContain("sp=tarsier");
    expect(idOut).toContain(":bs=none");

    const uriOut = execFileSync("node", [cliPath, "player-42", "--data-uri"], {
      encoding: "utf8",
    }).trim();
    expect(uriOut.startsWith("data:image/svg+xml;charset=utf-8,")).toBe(true);

    const listOut = execFileSync("node", [cliPath, "--list", "species"], { encoding: "utf8" })
      .trim()
      .split("\n");
    expect(listOut).toEqual([...PRIMATE_SPECIES_IDS]);

    const versionOut = execFileSync("node", [cliPath, "--version"], { encoding: "utf8" }).trim();
    const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
    expect(versionOut).toBe(pkg.version);
  });

  test("ESM & CJS subpath bundles load cleanly and keep meta/serialize lightweight", async () => {
    const metaEsm = await import("../dist/meta.js");
    const presetsEsm = await import("../dist/presets.js");
    const serializeEsm = await import("../dist/serialize.js");

    expect(metaEsm.PRIMATE_SPECIES_LIST.length).toBe(20);
    expect(presetsEsm.PRIMATE_PRESETS.length).toBe(20);
    expect(
      serializeEsm.parsePrimateConfig(
        serializeEsm.serializePrimateConfig(presetsEsm.DEFAULT_PRIMATE_CONFIG),
      ),
    ).toEqual(presetsEsm.DEFAULT_PRIMATE_CONFIG);

    const indexCjs = require("../dist/index.cjs");
    const metaCjs = require("../dist/meta.cjs");
    const presetsCjs = require("../dist/presets.cjs");
    const serializeCjs = require("../dist/serialize.cjs");

    expect(indexCjs.createPrimateAvatar({ species: "gorilla" }).svg.startsWith("<svg ")).toBe(true);
    expect(metaCjs.PRIMATE_SPECIES_LIST.length).toBe(20);
    expect(presetsCjs.PRIMATE_PRESETS.length).toBe(20);
    expect(serializeCjs.isPrimateAvatarId("pangen:v1:test")).toBe(true);

    // Ensure meta and serialize subpaths stay decoupled from the SVG renderer
    const metaCjsBytes = statSync(new URL("../dist/meta.cjs", import.meta.url)).size;
    const serializeCjsBytes = statSync(new URL("../dist/serialize.cjs", import.meta.url)).size;
    expect(metaCjsBytes).toBeLessThan(15_000);
    expect(serializeCjsBytes).toBeLessThan(6_000);
  });
});
