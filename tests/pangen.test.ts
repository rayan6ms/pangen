import { describe, expect, test } from "bun:test";
import {
  createPrimateAvatar,
  isPrimateAvatarId,
  parsePrimateConfig,
  PRIMATE_ACCESSORY_IDS,
  PRIMATE_BG_COLORS,
  PRIMATE_EYE_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_MOUTH_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_PRESETS,
  PRIMATE_SPECIES_IDS,
  serializePrimateConfig,
} from "../src/index.js";

describe("pangen", () => {
  test("ships 20 distinct primate species and 20 matching presets", () => {
    expect(PRIMATE_SPECIES_IDS.length).toBe(20);
    expect(PRIMATE_PRESETS.length).toBe(20);
    const presetSpecies = new Set(PRIMATE_PRESETS.map((p) => p.config.species));
    expect(presetSpecies.size).toBe(20);
  });

  test("renders valid SVG for every species and every trait", () => {
    for (const species of PRIMATE_SPECIES_IDS) {
      const avatar = createPrimateAvatar({ species });
      expect(avatar.svg.startsWith("<svg ")).toBe(true);
      expect(avatar.svg.endsWith("</svg>")).toBe(true);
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
  });

  test("generates deterministic avatars from seeds", () => {
    const a = createPrimateAvatar({ seed: "macaquiz-player-42" });
    const b = createPrimateAvatar({ seed: "macaquiz-player-42" });
    const c = createPrimateAvatar({ seed: "macaquiz-player-99" });

    expect(a.id).toBe(b.id);
    expect(a.svg).toBe(b.svg);
    expect(a.id).not.toBe(c.id);
  });

  test("round-trips serialized pangen:v1 config and rejects invalid input", () => {
    for (const preset of PRIMATE_PRESETS) {
      const id = serializePrimateConfig(preset.config);
      expect(isPrimateAvatarId(id)).toBe(true);
      expect(parsePrimateConfig(id)).toEqual(preset.config);
    }

    expect(parsePrimateConfig("pangen:v1:sp=<script>:p=natural:e=bright:m=smile:hw=none:g=none:ac=none:bg=fef3c7")).toBeNull();
    expect(parsePrimateConfig("pangen:v1:sp=gorilla")).toBeNull();
    expect(parsePrimateConfig("custom:v1:s=f2d3b1")).toBeNull();
  });

  test("escapes XML title safely and supports bgStyle and flip options", () => {
    const avatar = createPrimateAvatar({
      species: "gorilla",
      title: 'Gorilla <script>"&',
      bgColor: PRIMATE_BG_COLORS[0],
      bgStyle: "sunburst",
      flip: true,
    });
    expect(avatar.svg).toContain("<title>Gorilla &lt;script&gt;&quot;&amp;</title>");
    expect(avatar.svg).not.toContain("<script>");
    expect(avatar.svg).toContain('transform="translate(256 0) scale(-1 1)"');
    expect(avatar.svg).toContain("<polygon");
    expect(createPrimateAvatar({ species: "lemur", bgStyle: "canopy" }).svg).toContain("<svg");
    expect(createPrimateAvatar({ species: "tarsier", bgStyle: "solid" }).svg).toContain("<svg");
  });
});
