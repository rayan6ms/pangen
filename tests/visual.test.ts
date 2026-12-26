import { Resvg } from "@resvg/resvg-js";
import { describe, expect, test } from "bun:test";
import {
  fitForehead,
  renderBrows,
  renderEyes,
  renderGlasses,
  renderHeadwear,
  renderMouth,
} from "../src/features.js";
import {
  createPrimateAvatar,
  hexLuminance,
  isDarkColor,
  PRIMATE_EYE_IDS,
  PRIMATE_GLASSES_IDS,
  PRIMATE_HEADWEAR_IDS,
  PRIMATE_PALETTE_IDS,
  PRIMATE_SPECIES_IDS,
  PRIMATE_SPECIES_MAP,
  resolveSpeciesColors,
  type PrimateCreateOptions,
} from "../src/index.js";
import { buildSpeciesGeometry } from "../src/species.js";

function raster(svg: string) {
  return new Resvg(svg, { font: { loadSystemFonts: false } }).render().pixels;
}

function avatar(options: PrimateCreateOptions) {
  return raster(createPrimateAvatar({ bgStyle: "none", ...options }).svg);
}

function layer(markup: string) {
  return raster(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" fill="none" stroke-linecap="round" stroke-linejoin="round">${markup}</svg>`,
  );
}

function overlap(first: Buffer, second: Buffer) {
  let count = 0;
  for (let alpha = 3; alpha < first.length; alpha += 4) {
    if (first[alpha]! > 128 && second[alpha]! > 128) count++;
  }
  return count;
}

function luminance(image: Buffer, column: number, row: number) {
  const offset = (row * 256 + column) * 4;
  return hexLuminance(image.toString("hex", offset, offset + 3));
}

function contrast(first: number, second: number) {
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

describe("rendered facial details", () => {
  for (const species of ["capuchin", "mandrill", "baboon"] as const) {
    test(`${species}: eyes and tears clear hair, cheek markings and brow ridges`, () => {
      const geometry = buildSpeciesGeometry(species, PRIMATE_SPECIES_MAP[species].natural);
      const { eyeY, eyeScale } = geometry.anchors;
      for (const eyes of PRIMATE_EYE_IDS) {
        const ridge = eyes === "curious" || eyes === "fierce" ? "" : (geometry.browRidge ?? "");
        const foreground = layer(geometry.front + geometry.nose + ridge);
        expect(overlap(foreground, layer(renderEyes(eyes, eyeY, eyeScale))), eyes).toBe(0);
      }
    });
  }

  for (const species of ["gibbon", "colobus", "tarsier"] as const) {
    test(`${species}: bare brows stay inside the head and off the white markings`, () => {
      const colors = PRIMATE_SPECIES_MAP[species].natural;
      const geometry = buildSpeciesGeometry(species, colors);
      const head = layer(geometry.head + geometry.front);
      for (const eyes of ["fierce", "curious"] as const) {
        const fit = fitForehead(eyes, "none", "none", geometry.anchors);
        const brows = layer(renderBrows(eyes, fit.top, geometry.anchors, colors));
        expect(overlap(head, brows), eyes).toBe(overlap(brows, brows));
        if (species !== "tarsier") {
          for (let i = 3; i < brows.length; i += 4) {
            if (brows[i]! > 128) expect(head[i - 3]!, eyes).toBeLessThan(180);
          }
        }
      }
    });
  }

  test("raised and fierce brows use the local palette across masks and coats", () => {
    for (const species of PRIMATE_SPECIES_IDS) {
      for (const palette of PRIMATE_PALETTE_IDS) {
        const colors = resolveSpeciesColors(PRIMATE_SPECIES_MAP[species].natural, palette);
        const { anchors } = buildSpeciesGeometry(species, colors);
        const { maskTop } = anchors;
        for (const eyes of ["curious", "fierce"] as const) {
          for (const glasses of ["none", "round"] as const) {
            const label = `${species}/${palette}/${eyes}/${glasses}`;
            const { top } = fitForehead(eyes, glasses, "none", anchors);
            const brows = renderBrows(eyes, top, anchors, colors);
            expect(brows, label).not.toMatch(/stroke="(?:#fff|#f8fafc)"/);
            const core = [...brows.matchAll(/stroke="(#[a-f0-9]+)"/g)].at(-1)![1]!;
            const surface = top! + 2 < (maskTop ?? 0) ? colors.fur : colors.face;
            expect(
              contrast(hexLuminance(core), hexLuminance(surface)),
              label,
            ).toBeGreaterThanOrEqual(3);
          }
        }
      }
    }
  });

  test("round frames leave the baboon's brows inside the face mask", () => {
    const colors = PRIMATE_SPECIES_MAP.baboon.natural;
    const { head, anchors } = buildSpeciesGeometry("baboon", colors);
    const skin = layer(head);
    for (const eyes of ["curious", "fierce"] as const) {
      const { top } = fitForehead(eyes, "round", "none", anchors);
      const brows = layer(renderBrows(eyes, top, anchors, colors));
      for (let i = 3; i < brows.length; i += 4) {
        if (brows[i]! > 245) expect(skin[i - 3]!, eyes).toBeGreaterThan(100);
      }
    }
  });

  test("both fangs sit below a continuous lip and clear the nose and moustache", () => {
    for (const species of PRIMATE_SPECIES_IDS) {
      const { anchors, nose, front } = buildSpeciesGeometry(
        species,
        PRIMATE_SPECIES_MAP[species].natural,
      );
      const y = anchors.mouthY;
      expect(overlap(layer(renderMouth("fang", y)), layer(nose + front)), species).toBe(0);
      for (const palette of PRIMATE_PALETTE_IDS) {
        const image = avatar({ species, palette, mouth: "fang" });
        const label = `${species}/${palette}`;
        for (const x of [117, 138]) {
          expect(luminance(image, x, y - 1), label).toBeLessThan(0.1);
          expect(luminance(image, x, y + 3), label).toBeGreaterThan(0.8);
        }
        expect(luminance(image, 128, y + 3), label).toBeLessThan(0.1);
      }
    }
  });

  test("lemur crown and ear fur follow the coat and the eye patches leave a clear bridge", () => {
    for (const palette of PRIMATE_PALETTE_IDS) {
      const colors = resolveSpeciesColors(PRIMATE_SPECIES_MAP.lemur.natural, palette);
      const image = avatar({ species: "lemur", palette });
      const fur = hexLuminance(colors.fur);
      const face = hexLuminance(colors.face);
      for (let y = 78; y <= 96; y++) {
        expect(luminance(image, 128, y), palette).toBeCloseTo(fur);
      }
      expect(luminance(image, 128, 132), palette).toBeCloseTo(face);
      for (const x of [68, 187]) {
        expect(luminance(image, x, 89), palette).toBeCloseTo(fur);
      }
      for (const x of [118, 137]) {
        expect(luminance(image, x, 132), palette).toBeCloseTo(hexLuminance(colors.accent));
      }
    }
  });

  test("lemur brows lose the coloured edge on light faces and keep contrast on dark faces", () => {
    for (const eyes of ["curious", "fierce"] as const) {
      const width = eyes === "curious" ? 5.8 : 6.4;
      const outline = `stroke-width="${width}" opacity="0.65"`;
      for (const palette of PRIMATE_PALETTE_IDS) {
        const { svg } = createPrimateAvatar({ species: "lemur", palette, eyes });
        expect(svg, palette).not.toContain(outline);
      }
      const { svg } = createPrimateAvatar({ species: "lemur", eyes, colors: { face: "#111122" } });
      expect(svg).toContain(`stroke="#1c171a" ${outline}`);
      expect(svg).toContain(`stroke="#c4cad4" stroke-width="${width - 2}"`);
    }
  });

  test("v0.7.6 facial refinements stay integrated across approved primates", () => {
    const refined = [
      ["squirrel-monkey", '<path d="M100 157', '<ellipse cx="128" cy="158"'],
      ["colobus", '<path d="M81 99', 'stroke="#1c171a" stroke-width="2.6"'],
      ["baboon", '<path d="M72 143', '<ellipse cx="128" cy="124"'],
      ["mandrill", '<path d="M87 133', 'fill="#2563eb" stroke="#1c171a" stroke-width="3"'],
      [
        "emperor-tamarin",
        'stroke="#1c171a" stroke-width="2.4"',
        'stroke="#1c171a" stroke-width="3.3"',
      ],
    ] as const;
    for (const [species, expected, removed] of refined) {
      const svg = createPrimateAvatar({ species, bgStyle: "none" }).svg;
      expect(svg, species).toContain(expected);
      expect(svg, species).not.toContain(removed);
    }
  });

  test("snow macaque, chimpanzee and marmoset brows stay inside the light face", () => {
    for (const species of ["macaque", "chimpanzee", "marmoset"] as const) {
      for (const eyes of ["curious", "fierce"] as const) {
        for (const palette of PRIMATE_PALETTE_IDS) {
          const svg = createPrimateAvatar({ species, eyes, palette, bgStyle: "none" }).svg;
          expect(svg, `${species}/${palette}/${eyes}`).not.toContain('opacity="0.65"');
          expect(svg, `${species}/${palette}/${eyes}`).toContain(
            eyes === "curious" ? "q9 -2 18 0" : "q6 0 17 4.5",
          );
        }
      }
    }
  });

  test("v0.7.7 optional refinements preserve the distinctive small-size traits", () => {
    for (const palette of PRIMATE_PALETTE_IDS) {
      const proboscis = createPrimateAvatar({ species: "proboscis", palette }).svg;
      expect(proboscis, `proboscis/${palette}`).toContain('fill="#1c171a"/>');
      expect(proboscis, `proboscis/${palette}`).not.toContain('rx="4" ry="8"');

      const gibbon = createPrimateAvatar({ species: "gibbon", palette }).svg;
      expect(gibbon, `gibbon/${palette}`).toContain('stroke-width="2.8"');
      expect(gibbon, `gibbon/${palette}`).not.toContain('stroke-width="3.6"');

      const openSpider = createPrimateAvatar({
        species: "spider-monkey",
        palette,
        eyes: "bright",
      }).svg;
      const closedSpider = createPrimateAvatar({
        species: "spider-monkey",
        palette,
        eyes: "happy",
      }).svg;
      expect(openSpider, `spider-monkey/${palette}/bright`).not.toContain(
        'transform="translate(256 0) scale(-1 1)"',
      );
      expect(closedSpider, `spider-monkey/${palette}/happy`).toContain(
        'transform="translate(256 0) scale(-1 1)"',
      );
    }
  });

  test("tarsier brows use palette-matched contrast on midnight and berry coats", () => {
    const midnight = createPrimateAvatar({
      species: "tarsier",
      palette: "midnight",
      eyes: "curious",
      bgStyle: "none",
    }).svg;
    const berry = createPrimateAvatar({
      species: "tarsier",
      palette: "berry",
      eyes: "curious",
      bgStyle: "none",
    }).svg;

    expect(midnight).toContain('stroke="#a5b4fc" stroke-width="3.8"');
    expect(midnight).toContain('stroke="#1c171a" stroke-width="5.8" opacity="0.65"');
    expect(midnight).not.toContain('stroke="#fff" stroke-width="5.8" opacity="0.65"');
    expect(berry).toContain('stroke="#f9a8d4" stroke-width="3.8"');
    expect(berry).toContain('stroke="#1c171a" stroke-width="5.8" opacity="0.65"');
    expect(berry).not.toContain('stroke="#fff" stroke-width="5.8" opacity="0.65"');
  });

  test("gorilla brow ridges use palette-matched contrast on dark coats", () => {
    const natural = createPrimateAvatar({ species: "gorilla", palette: "natural" }).svg;
    const midnight = createPrimateAvatar({ species: "gorilla", palette: "midnight" }).svg;
    const berry = createPrimateAvatar({ species: "gorilla", palette: "berry" }).svg;
    const golden = createPrimateAvatar({ species: "gorilla", palette: "golden" }).svg;

    for (const [svg, light] of [
      [natural, "#94a3b8"],
      [midnight, "#6366f1"],
      [berry, "#f472b6"],
    ] as const) {
      expect(svg).toContain(`stroke="${light}" stroke-width="7.5" opacity="0.55"`);
      expect(svg).toContain('stroke="#1c171a" stroke-width="3.2"');
    }
    expect(golden).toContain('stroke="#78350f" stroke-width="7.5"');
    expect(golden).not.toContain('stroke="#fbbf24" stroke-width="7.5" opacity="0.55"');
  });

  test("the emperor tamarin's white moustache joins without a second mouth", () => {
    const image = avatar({ species: "emperor-tamarin", mouth: "smile" });
    for (let column = 104; column < 152; column++) {
      let brightest = 0;
      for (let row = 143; row <= 149; row++) {
        brightest = Math.max(brightest, luminance(image, column, row));
      }
      expect(brightest).toBeGreaterThan(0.65);
    }
    for (let row = 151; row < 167; row++) {
      expect(luminance(image, 128, row)).toBeLessThan(0.1);
    }
    expect(luminance(image, 128, 169)).toBeGreaterThan(0.8);
  });

  test("the tinted nose pad keeps dark nostrils readable across coats", () => {
    for (const [species, x, y] of [
      ["bonobo", 122, 142],
      ["gibbon", 123, 138],
      ["colobus", 122, 142],
      ["golden-tamarin", 123, 142],
      ["emperor-tamarin", 123, 139],
      ["howler", 121, 141],
      ["spider-monkey", 122, 142],
    ] as const) {
      for (const palette of PRIMATE_PALETTE_IDS) {
        const image = avatar({ species, palette });
        expect(
          contrast(luminance(image, x, y), luminance(image, 128, y)),
          `${species}/${palette}`,
        ).toBeGreaterThan(3);
      }
    }
  });

  test("dark nostril pads keep the resolved coat hue across palettes", () => {
    const natural = createPrimateAvatar({ species: "gibbon", palette: "natural" }).svg;
    const midnight = createPrimateAvatar({ species: "gibbon", palette: "midnight" }).svg;
    const berry = createPrimateAvatar({ species: "gibbon", palette: "berry" }).svg;

    expect(natural).toContain('fill="#d5d3d2" opacity="0.36"');
    expect(midnight).toContain('fill="#d8d9fc" opacity="0.36"');
    expect(berry).toContain('fill="#fddced" opacity="0.36"');
    expect(midnight).not.toContain('fill="#fff1df" opacity="0.36"');
  });

  test("dark nostrils stand out against the gorilla, orangutan, and proboscis muzzles across palettes", () => {
    for (const palette of PRIMATE_PALETTE_IDS) {
      const gorilla = avatar({ species: "gorilla", palette });
      expect(
        contrast(luminance(gorilla, 118, 144), luminance(gorilla, 128, 144)),
        `gorilla/${palette}`,
      ).toBeGreaterThan(3);

      const orangutan = avatar({ species: "orangutan", palette });
      expect(
        contrast(luminance(orangutan, 120, 143), luminance(orangutan, 128, 143)),
        `orangutan/${palette}`,
      ).toBeGreaterThan(3);

      const proboscis = avatar({ species: "proboscis", palette });
      expect(
        contrast(luminance(proboscis, 121, 157), luminance(proboscis, 128, 157)),
        `proboscis/${palette}`,
      ).toBeGreaterThan(3);
    }
  });

  test("clipMode defs clips circle and rounded corners cleanly in resvg", () => {
    for (const shape of ["circle", "rounded"] as const) {
      const pixels = raster(
        createPrimateAvatar({
          species: "gorilla",
          shape,
          clipMode: "defs",
          bgColor: "ff0000",
          bgStyle: "solid",
          border: "#ffffff",
        }).svg,
      );
      expect(pixels[3], `${shape} top-left alpha`).toBe(0);
      expect(pixels[(255 * 256 + 255) * 4 + 3], `${shape} bottom-right alpha`).toBe(0);
      expect(pixels[(128 * 256 + 128) * 4 + 3], `${shape} center alpha`).toBe(255);
    }
  });

  test("clipped circle and rounded borders do not leak light backgrounds along outer edges", () => {
    for (const shape of ["circle", "rounded"] as const) {
      for (const size of [32, 256]) {
        const pixels = raster(
          createPrimateAvatar({
            species: "orangutan",
            shape,
            clipMode: "defs",
            bgColor: "ffedd5",
            bgStyle: "spotlight",
            border: { color: "#1c171a", width: 8 },
            size,
          }).svg,
        );
        // Check outermost visible pixel along the top edge never leaks the cream background (#ffedd5)
        for (let x = Math.floor(size * 0.25); x <= Math.ceil(size * 0.75); x++) {
          for (let y = 0; y < Math.ceil(size * 0.25); y++) {
            const offset = (y * size + x) * 4;
            if (pixels[offset + 3]! > 0) {
              expect(
                pixels[offset]!,
                `${shape}/${size} outer red at (${x},${y})`,
              ).toBeLessThanOrEqual(35);
              break;
            }
          }
        }
      }
    }
  });

  test("gibbon cheek fur frames the dark muzzle across palettes", () => {
    for (const palette of PRIMATE_PALETTE_IDS) {
      const image = avatar({ species: "gibbon", palette });
      const chin = luminance(image, 128, 171);
      for (const x of [83, 89, 166, 172]) {
        expect(contrast(luminance(image, x, 140), chin), palette).toBeGreaterThan(4.5);
      }
      expect(contrast(luminance(image, 128, 177), chin), palette).toBeGreaterThan(4.5);
    }
  });

  test("gibbon, bonobo and chimpanzee keep the face tone from the eyes to the muzzle", () => {
    for (const species of ["gibbon", "bonobo", "chimpanzee"] as const) {
      for (const palette of PRIMATE_PALETTE_IDS) {
        const image = avatar({ species, palette, eyes: "bright", mouth: "smile" });
        const face = resolveSpeciesColors(PRIMATE_SPECIES_MAP[species].natural, palette).face;
        const tone = hexLuminance(face);
        // Sample both cheeks clear of the eye outlines and nostril pad.
        for (const x of [103, 108, 147, 152]) {
          for (let y = 134; y <= 150; y++) {
            expect(luminance(image, x, y), `${species}/${palette} at ${x},${y}`).toBeCloseTo(
              tone,
              3,
            );
          }
        }
      }
    }
  });

  test("a gibbon's yawn leaves space between the nose and chin ring", () => {
    const image = avatar({ species: "gibbon", mouth: "yawn" });
    for (const row of [147, 170]) expect(luminance(image, 128, row)).toBeLessThan(0.1);
    for (const row of [150, 168]) expect(luminance(image, 128, row)).toBeGreaterThan(0.8);
  });

  test("custom color overrides preserve nostril contrast on squirrel-monkey and baboon", () => {
    const lightMuzzleSquirrel = avatar({
      species: "squirrel-monkey",
      colors: { accent: "#f8fafc" },
    });
    expect(
      contrast(luminance(lightMuzzleSquirrel, 122, 145), luminance(lightMuzzleSquirrel, 128, 145)),
    ).toBeGreaterThan(3);

    const darkSnoutBaboon = avatar({
      species: "baboon",
      colors: { faceShadow: "#1e1b4b" },
    });
    expect(
      contrast(luminance(darkSnoutBaboon, 121, 145), luminance(darkSnoutBaboon, 128, 145)),
    ).toBeGreaterThan(3);
  });

  test("control-character titles render cleanly in resvg and dark monocles outline on dark faces", () => {
    const ctrlSvg = createPrimateAvatar({
      species: "gorilla",
      title: "Gorilla\x00\x07\x0c\x1b",
    }).svg;
    expect(raster(ctrlSvg).length).toBe(256 * 256 * 4);

    const darkMonocleSvg = createPrimateAvatar({
      species: "gorilla",
      glasses: "monocle",
      accentColor: "#111827",
    }).svg;
    expect(darkMonocleSvg).toContain('stroke="#f8fafc" stroke-width="6.4"');
    expect(raster(darkMonocleSvg).length).toBe(256 * 256 * 4);
  });

  test("round and monocle frames outline against eyeSurface contrast on spider-monkey, tarsier, and lemur", () => {
    const spiderBase = avatar({ species: "spider-monkey", palette: "golden" });
    const spiderRoundSvg = createPrimateAvatar({
      species: "spider-monkey",
      palette: "golden",
      glasses: "round",
      bgStyle: "none",
    }).svg;
    expect(spiderRoundSvg).toContain('stroke="#1c171a" stroke-width="6.8"');
    const spiderRound = raster(spiderRoundSvg);
    expect(
      contrast(luminance(spiderBase, 85, 120), luminance(spiderRound, 82, 120)),
    ).toBeGreaterThan(3);

    const tarsierFrostSvg = createPrimateAvatar({
      species: "tarsier",
      palette: "frost",
      glasses: "round",
      bgStyle: "none",
    }).svg;
    expect(tarsierFrostSvg).toContain('stroke="#f8fafc" stroke-width="6.8"');
    const tarsierBase = avatar({ species: "tarsier", palette: "frost" });
    const tarsierFrost = raster(tarsierFrostSvg);
    expect(
      contrast(luminance(tarsierBase, 78, 120), luminance(tarsierFrost, 75, 120)),
    ).toBeGreaterThan(3);

    const lemurRoundSvg = createPrimateAvatar({
      species: "lemur",
      glasses: "round",
      accentColor: "#111827",
      bgStyle: "none",
    }).svg;
    expect(lemurRoundSvg).toContain('stroke="#f8fafc" stroke-width="6.8"');
    const lemurBase = avatar({ species: "lemur" });
    const lemurRound = raster(lemurRoundSvg);
    expect(contrast(luminance(lemurBase, 88, 120), luminance(lemurRound, 88, 120))).toBeGreaterThan(
      3,
    );

    const lemurMonocleSvg = createPrimateAvatar({
      species: "lemur",
      glasses: "monocle",
      accentColor: "#111827",
    }).svg;
    expect(lemurMonocleSvg).toContain('stroke="#f8fafc" stroke-width="6.4"');
  });

  for (const species of PRIMATE_SPECIES_IDS) {
    const colors = PRIMATE_SPECIES_MAP[species].natural;
    const geometry = buildSpeciesGeometry(species, colors);
    const {
      eyeY,
      eyeScale,
      hatY,
      headRx,
      earX,
      headphoneY,
      mouthY,
      cheekY = Math.round((eyeY + mouthY) / 2),
    } = geometry.anchors;

    test(`${species}: tinted lenses preserve the eye stroke and freckles contrast with the cheek`, () => {
      const eyeCenter = eyeScale > 1.1 ? 101 : 103;
      const strokeY = eyeY - Math.round(6 * eyeScale - 1.5);
      for (const palette of PRIMATE_PALETTE_IDS) {
        for (const glasses of ["aviator", "visor"] as const) {
          const image = avatar({ species, palette, glasses, eyes: "happy" });
          const stroke = luminance(image, eyeCenter, strokeY);
          const lens = luminance(image, eyeCenter, eyeY + 3);
          expect(contrast(stroke, lens), `${palette}/${glasses}`).toBeGreaterThanOrEqual(3);
        }
        const plain = avatar({ species, palette });
        const freckles = avatar({ species, palette, faceDetail: "freckles" });
        let strongest = 1;
        for (let column = 87; column <= 108; column++) {
          const dot = luminance(freckles, column, cheekY - 2);
          const skin = luminance(plain, column, cheekY - 2);
          strongest = Math.max(strongest, contrast(dot, skin));
        }
        expect(strongest, palette).toBeGreaterThanOrEqual(3);
      }
    });

    test(`${species}: a medal does not extend past the silhouette`, () => {
      const plain = avatar({ species });
      const medal = avatar({ species, accessory: "collar" });
      expect(luminance(medal, 128, 237)).toBeGreaterThan(0.7);
      expect(overlap(plain, medal)).toBe(overlap(medal, medal));
    });

    test(`${species}: brows clear the frames and headwear stays attached`, () => {
      const head = layer(geometry.head + geometry.front + geometry.ears + geometry.back);
      const darkSurface = isDarkColor(colors.face);
      const halo = renderHeadwear("halo", hatY, headRx, earX);
      expect(overlap(head, layer(`<g transform="translate(0 3)">${halo}</g>`))).toBe(0);
      const masks = new Map<string, Buffer>();
      function mask(markup: string) {
        if (!masks.has(markup)) masks.set(markup, layer(markup));
        return masks.get(markup)!;
      }
      for (const glasses of PRIMATE_GLASSES_IDS) {
        const frames = mask(
          renderGlasses(glasses, eyeY, headRx, eyeScale, undefined, { darkSurface }),
        );
        for (const eyes of ["curious", "fierce"] as const) {
          for (const headwear of PRIMATE_HEADWEAR_IDS) {
            const fit = fitForehead(eyes, glasses, headwear, geometry.anchors);
            const brows = mask(renderBrows(eyes, fit.top, geometry.anchors, colors));
            const hat = mask(
              renderHeadwear(headwear, fit.hatY, headRx, earX, undefined, { headphoneY }),
            );
            const label = `${eyes}/${glasses}/${headwear}`;
            expect(overlap(head, brows), label).toBeGreaterThan(100);
            expect(overlap(brows, frames) + overlap(brows, hat), label).toBe(0);
            if (headwear !== "none" && headwear !== "halo") {
              expect(overlap(head, hat), label).toBeGreaterThan(100);
            }
          }
        }
      }
    });
  }
});
