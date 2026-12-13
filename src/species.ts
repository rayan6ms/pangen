import { isDarkColor } from "./palettes.js";
import type { PrimateSpeciesId, SpeciesColors } from "./types.js";

export const INK = "#1c171a";

export type SpeciesGeometry = {
  /** Optional far-background element behind shoulders (e.g. lemur striped tail). */
  tail?: string;
  /** Fur shoulders (replaced cleanly by `outfit` when an outfit is selected). */
  shoulders: string;
  /** Back layer draping over shoulders behind ears/head (manes, flanges, beards, ruffs). */
  back: string;
  /** Ears layer. */
  ears: string;
  /** Main cranium + face mask + species-specific markings. */
  head: string;
  /** Nose / snout drawn between eyes and mouth. */
  nose: string;
  /** Foreground details drawn above face mask (bangs, mustache, brow ridge, tufts). */
  front: string;
  browRidge?: string;
  /** Anchor adjustments so universal eyes, mouths, headwear, glasses never collide. */
  anchors: {
    eyeY: number;
    eyeScale: number;
    mouthY: number;
    cheekY?: number;
    hatY: number;
    /** Approximate half-width of the upper cranium/face for glasses temples, bandana, and flower placement. */
    headRx?: number;
    /** Approximate half-width of the inner face mask for cheek details (blush, freckles, war-paint, star). */
    faceRx?: number;
    /** Horizontal distance from center (128) to ear outer edge for headphones placement. */
    earX?: number;
    headphoneY?: number;
    longRuff?: boolean;
    cheekSurface?: "face" | "accent";
    /** `[dxFromCenter, y]` lower earlobe anchor for earrings. Omitted when ears are hidden by manes/tufts. */
    earLobe?: readonly [number, number];
    /** True for broad-shouldered species (e.g. gorilla) so torso outfits match shoulder silhouette. */
    wideShoulders?: boolean;
    /** Optional species eye-patch/halo behind universal eyes (e.g. tarsier golden iris ring). */
    eyeBack?: string;
    /** Which color token sits behind the eyes (used to compute WCAG contrast + chill eyelid fill). */
    eyeSurface?: "face" | "accent";
    /** Which color token sits behind the mouth (used to compute WCAG contrast). */
    mouthSurface?: "face" | "accent";
  };
};

export function f(n: number): number {
  return Math.round(n * 10) / 10;
}

function standardShoulders(fill: string, highlight: string): string {
  return (
    `<path d="M50 260 C54 210 86 194 128 194 C170 194 202 210 206 260 Z" fill="${fill}" stroke="${INK}" stroke-width="4.5"/>` +
    `<path d="M96 204 Q128 220 160 204 Q152 238 128 242 Q104 238 96 204 Z" fill="${highlight}" opacity="0.42"/>` +
    `<path d="M92 202 Q128 190 164 202 Q128 226 92 202Z" fill="#000" opacity="0.16"/>`
  );
}

function roundEars(
  outer: string,
  inner: string,
  rx: number,
  ry: number,
  offsetX = 64,
  cy = 126,
): string {
  const lx = 128 - offsetX;
  const rxPos = 128 + offsetX;
  const irx = f(rx * 0.56);
  const iry = f(ry * 0.56);
  const cyTop = f(cy - ry * 0.24);
  const cyBot = f(cy + ry * 0.26);
  return (
    `<ellipse cx="${lx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${outer}" stroke="${INK}" stroke-width="4.5"/>` +
    `<ellipse cx="${lx + 2}" cy="${cy + 1}" rx="${irx}" ry="${iry}" fill="${inner}"/>` +
    `<path d="M${f(lx - rx * 0.12)} ${cyTop} Q${f(lx + rx * 0.24)} ${cy} ${f(lx - rx * 0.05)} ${cyBot}" stroke="${INK}" stroke-width="2.2" opacity="0.32"/>` +
    `<ellipse cx="${rxPos}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${outer}" stroke="${INK}" stroke-width="4.5"/>` +
    `<ellipse cx="${rxPos - 2}" cy="${cy + 1}" rx="${irx}" ry="${iry}" fill="${inner}"/>` +
    `<path d="M${f(rxPos + rx * 0.12)} ${cyTop} Q${f(rxPos - rx * 0.24)} ${cy} ${f(rxPos + rx * 0.05)} ${cyBot}" stroke="${INK}" stroke-width="2.2" opacity="0.32"/>`
  );
}

function classicPrimateMask(face: string, shadow: string): string {
  return (
    `<path d="M84 114 C84 94 102 86 116 94 C122 97 125 101 128 101 C131 101 134 97 140 94 C154 86 172 94 172 114 C172 126 168 134 171 146 C175 164 158 184 128 184 C98 184 81 164 85 146 C88 134 84 126 84 114 Z" fill="${face}" stroke="${INK}" stroke-width="3.2"/>` +
    `<path d="M90 152 C96 172 112 181 128 181 C144 181 160 172 166 152 C156 164 142 169 128 169 C114 169 100 164 90 152 Z" fill="${shadow}" opacity="0.36"/>` +
    `<ellipse cx="97" cy="144" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.22"/>` +
    `<ellipse cx="159" cy="144" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.22"/>`
  );
}

function crownSheen(y = 74): string {
  return `<path d="M96 ${y + 10} Q128 ${y - 6} 160 ${y + 10}" stroke="#fff" stroke-width="5.5" opacity="0.16"/>`;
}

function standardNostrils(colors: SpeciesColors, width: number, y: number): string {
  const lx = f(128 - width * 0.42);
  const rx = f(128 + width * 0.42);
  const highlight = isDarkColor(colors.face)
    ? `<ellipse cx="128" cy="${y - 1}" rx="${width}" ry="8" fill="#fff" opacity="0.34"/>`
    : "";
  return (
    `<ellipse cx="128" cy="${y}" rx="${width}" ry="9" fill="${colors.nose}" opacity="0.28"/>` +
    highlight +
    `<ellipse cx="${lx}" cy="${y}" rx="4.2" ry="3.2" fill="${INK}" transform="rotate(-14 ${lx} ${y})"/>` +
    `<ellipse cx="${rx}" cy="${y}" rx="4.2" ry="3.2" fill="${INK}" transform="rotate(14 ${rx} ${y})"/>`
  );
}

export function buildSpeciesGeometry(species: PrimateSpeciesId, c: SpeciesColors): SpeciesGeometry {
  switch (species) {
    case "gorilla":
      return {
        shoulders:
          `<path d="M36 260 C40 202 78 186 128 186 C178 186 216 202 220 260 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M62 214 Q128 198 194 214 Q182 238 128 238 Q74 238 62 214 Z" fill="${c.furLight}" opacity="0.45"/>` +
          `<ellipse cx="128" cy="194" rx="48" ry="12" fill="#000" opacity="0.22"/>`,
        back: "",
        ears: roundEars(c.fur, c.earInner, 13, 15, 62, 128),
        head:
          `<path d="M66 134 C66 90 88 54 128 52 C168 54 190 90 190 134 C190 172 166 196 128 196 C90 196 66 172 66 134 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M96 62 C110 54 146 54 160 62 C150 76 106 76 96 62 Z" fill="${c.furLight}" opacity="0.55"/>` +
          `<path d="M84 120 C84 102 100 96 128 96 C156 96 172 102 172 120 C176 152 162 184 128 184 C94 184 80 152 84 120 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>` +
          `<path d="M88 156 C96 176 112 182 128 182 C144 182 160 176 168 156 C156 168 142 172 128 172 C114 172 100 168 88 156 Z" fill="${c.faceShadow}" opacity="0.45"/>`,
        nose:
          `<path d="M106 144 C106 134 116 130 128 130 C140 130 150 134 150 144 C150 152 140 155 128 155 C116 155 106 152 106 144 Z" fill="${c.faceShadow}" stroke="${INK}" stroke-width="3.2"/>` +
          (isDarkColor(c.faceShadow)
            ? `<ellipse cx="128" cy="143" rx="19.5" ry="9.5" fill="#fff" opacity="0.38"/>`
            : "") +
          `<ellipse cx="118" cy="144" rx="5.2" ry="3.8" fill="${INK}" transform="rotate(-12 118 144)"/>` +
          `<ellipse cx="138" cy="144" rx="5.2" ry="3.8" fill="${INK}" transform="rotate(12 138 144)"/>`,
        front: "",
        browRidge:
          `<path d="M82 104 Q104 94 128 100 Q152 94 174 104" stroke="${c.furDark}" stroke-width="7.5"/>` +
          `<path d="M84 103 Q104 94 128 100 Q152 94 172 103" stroke="${INK}" stroke-width="3.2"/>`,
        anchors: {
          eyeY: 120,
          eyeScale: 0.96,
          mouthY: 168,
          hatY: 56,
          headRx: 62,
          earX: 72,
          earLobe: [71, 138],
          wideShoulders: true,
        },
      };

    case "orangutan":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        // Wide shaggy orangutan cheek flanges & long side fur
        back:
          `<path d="M44 134 C42 94 70 68 128 66 C186 68 214 94 212 134 C214 166 196 196 168 198 L128 202 L88 198 C60 196 42 166 44 134 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M52 134 C52 104 68 90 84 92 L84 174 C66 172 52 158 52 134 Z" fill="${c.furDark}" opacity="0.5"/>` +
          `<path d="M204 134 C204 104 188 90 172 92 L172 174 C190 172 204 158 204 134 Z" fill="${c.furDark}" opacity="0.5"/>` +
          `<path d="M54 114 Q42 132 50 156 M202 114 Q214 132 206 156" stroke="${c.furLight}" stroke-width="4.5"/>`,
        ears: "",
        head:
          `<ellipse cx="128" cy="128" rx="56" ry="59" fill="${c.fur}" stroke="${INK}" stroke-width="4.2"/>` +
          `<path d="M84 114 C84 96 104 90 128 90 C152 90 172 96 172 114 C174 152 162 184 128 184 C94 184 82 152 84 114 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>`,
        nose:
          `<ellipse cx="128" cy="143" rx="16" ry="9" fill="${c.faceShadow}"/>` +
          (isDarkColor(c.faceShadow)
            ? `<ellipse cx="128" cy="143" rx="14.5" ry="7.5" fill="#fff" opacity="0.38"/>`
            : "") +
          `<ellipse cx="120" cy="143" rx="4.3" ry="3.2" fill="${INK}"/>` +
          `<ellipse cx="136" cy="143" rx="4.3" ry="3.2" fill="${INK}"/>`,
        // Wild shaggy ginger crown tufts
        front:
          `<path d="M86 80 Q96 50 112 68 Q124 44 136 66 Q150 48 164 76 Q146 82 128 76 Q106 82 86 80 Z" fill="${c.furLight}" stroke="${INK}" stroke-width="3.8"/>` +
          `<path d="M62 162 Q62 177 75 185 M194 162 Q194 177 181 185" stroke="${c.furLight}" stroke-width="4.2"/>`,
        anchors: { eyeY: 118, eyeScale: 0.96, mouthY: 166, hatY: 54, headRx: 58, earX: 78 },
      };

    case "chimpanzee":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.face, c.earInner, 23, 21, 66, 122),
        head:
          `<ellipse cx="128" cy="126" rx="60" ry="62" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          crownSheen(72) +
          classicPrimateMask(c.face, c.faceShadow),
        nose: standardNostrils(c, 17, 142),
        front: `<path d="M112 66 Q124 52 134 64 Q142 54 148 68" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>`,
        anchors: {
          eyeY: 118,
          eyeScale: 1,
          mouthY: 164,
          hatY: 60,
          headRx: 58,
          earX: 74,
          earLobe: [75, 140],
        },
      };

    case "bonobo":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.fur, c.earInner, 17, 18, 63, 126),
        head:
          `<ellipse cx="128" cy="128" rx="58" ry="60" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M86 116 C86 98 104 92 128 92 C152 92 170 98 170 116 C170 156 156 184 128 184 C100 184 86 156 86 116 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>` +
          `<ellipse cx="98" cy="144" rx="8" ry="5" fill="${c.accent}" opacity="0.35"/>` +
          `<ellipse cx="158" cy="144" rx="8" ry="5" fill="${c.accent}" opacity="0.35"/>`,
        nose: standardNostrils(c, 14, 142),
        // Signature center-parted sleek bonobo bangs
        front:
          `<path d="M72 110 C74 72 104 62 128 74 C112 82 94 94 78 114 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>` +
          `<path d="M184 110 C182 72 152 62 128 74 C144 82 162 94 178 114 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>`,
        anchors: {
          eyeY: 120,
          eyeScale: 1,
          mouthY: 164,
          hatY: 64,
          headRx: 58,
          earX: 72,
          earLobe: [69, 141],
        },
      };

    case "mandrill":
      return {
        shoulders: standardShoulders(c.fur, c.mane),
        // Golden beard & cheek ruff
        back: `<path d="M62 146 Q52 176 74 190 Q100 206 128 206 Q156 206 182 190 Q204 176 194 146 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.2"/>`,
        ears: roundEars(c.furDark, c.earInner, 14, 15, 62, 122),
        head:
          `<path d="M68 128 C68 82 94 56 128 56 C162 56 188 82 188 128 C188 168 162 192 128 192 C94 192 68 168 68 128 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M84 114 C84 96 102 90 128 90 C154 90 172 96 172 114 C172 154 156 184 128 184 C100 184 84 154 84 114 Z" fill="${c.face}" stroke="${INK}" stroke-width="3"/>`,
        // Iconic vibrant blue ribbed cheek flutes + scarlet bridge
        nose:
          `<path d="M90 132 C86 144 96 156 114 156 L116 128 C102 126 94 128 90 132 Z" fill="${c.accent}" stroke="${INK}" stroke-width="3"/>` +
          `<path d="M166 132 C170 144 160 156 142 156 L140 128 C154 126 162 128 166 132 Z" fill="${c.accent}" stroke="${INK}" stroke-width="3"/>` +
          `<path d="M96 138 L112 138 M96 146 L112 146 M144 138 L160 138 M144 146 L160 146" stroke="${isDarkColor(c.accent) ? "#fff" : INK}" stroke-width="2.2" opacity="0.48"/>` +
          `<path d="M118 122 C118 117 138 117 138 122 L142 146 C142 154 136 158 128 158 C120 158 114 154 114 146 Z" fill="${c.accentAlt}" stroke="${INK}" stroke-width="3.2"/>` +
          `<circle cx="122" cy="149" r="3" fill="${INK}"/>` +
          `<circle cx="134" cy="149" r="3" fill="${INK}"/>`,
        // Crown crest
        front: `<path d="M110 64 L120 44 L128 58 L136 44 L146 64 Z" fill="${c.furDark}" stroke="${INK}" stroke-width="3.8"/>`,
        anchors: {
          eyeY: 115,
          eyeScale: 0.94,
          mouthY: 170,
          hatY: 50,
          cheekSurface: "accent",
          headRx: 58,
          earX: 72,
          earLobe: [67, 135],
        },
      };

    case "proboscis":
      return {
        shoulders: standardShoulders(c.mane, c.furLight),
        back: `<path d="M68 176 Q128 214 188 176 Q178 214 128 218 Q78 214 68 176 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4"/>`,
        ears: roundEars(c.face, c.earInner, 16, 17, 62, 126),
        head:
          `<ellipse cx="128" cy="130" rx="59" ry="64" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M84 112 C84 94 102 90 128 90 C154 90 172 94 172 112 C174 156 160 192 128 192 C96 192 82 156 84 112 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>`,
        // Iconic big bulbous pear-shaped nose
        nose:
          `<path d="M118 124 C114 136 108 146 111 155 C114 163 122 165 128 165 C134 165 142 163 145 155 C148 146 142 136 138 124 Z" fill="${c.nose}" stroke="${INK}" stroke-width="3.6"/>` +
          `<ellipse cx="123" cy="148" rx="4" ry="8" fill="#fff" opacity="0.22" transform="rotate(-10 123 148)"/>` +
          `<circle cx="121" cy="157" r="2.6" fill="${isDarkColor(c.nose) ? "#f8fafc" : INK}"/>` +
          `<circle cx="135" cy="157" r="2.6" fill="${isDarkColor(c.nose) ? "#f8fafc" : INK}"/>`,
        front: `<path d="M82 94 Q128 74 174 94 Q162 72 128 68 Q94 72 82 94 Z" fill="${c.furDark}" opacity="0.4"/>`,
        anchors: {
          eyeY: 114,
          eyeScale: 0.96,
          mouthY: 176,
          hatY: 60,
          longRuff: true,
          headRx: 58,
          earX: 72,
          earLobe: [68, 140],
        },
      };

    case "macaque":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        // Fluffy winter snow cheek mane
        back: `<path d="M52 134 C46 104 68 72 128 66 C188 72 210 104 204 134 C210 162 186 196 128 196 C70 196 46 162 52 134 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>`,
        ears: roundEars(c.face, c.faceShadow, 14, 15, 65, 122),
        head:
          `<ellipse cx="128" cy="126" rx="56" ry="58" fill="${c.fur}" stroke="${INK}" stroke-width="3.6"/>` +
          classicPrimateMask(c.face, c.faceShadow),
        nose: standardNostrils(c, 15, 143),
        front: `<path d="M98 76 Q112 62 128 70 Q144 62 158 76 Q144 84 128 80 Q112 84 98 76 Z" fill="${c.furLight}" stroke="${INK}" stroke-width="3.6"/>`,
        anchors: {
          eyeY: 118,
          eyeScale: 1,
          mouthY: 165,
          hatY: 60,
          headRx: 56,
          earX: 74,
          earLobe: [70, 135],
        },
      };

    case "baboon":
      return {
        shoulders: standardShoulders(c.mane, c.accent),
        // Noble shaggy cape mane
        back: `<path d="M44 156 C44 92 78 62 128 62 C178 62 212 92 212 156 C206 184 188 206 166 204 L128 214 L90 204 C68 206 50 184 44 156 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>`,
        ears: roundEars(c.furDark, c.earInner, 13, 14, 60, 118),
        head:
          `<ellipse cx="128" cy="124" rx="54" ry="56" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>` +
          `<path d="M88 112 C88 94 106 88 128 88 C150 88 168 94 168 112 C168 152 154 186 128 186 C102 186 88 152 88 112 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>`,
        nose:
          `<path d="M110 132 L146 132 L142 152 C138 157 118 157 114 152 Z" fill="${c.faceShadow}" stroke="${INK}" stroke-width="3"/>` +
          (isDarkColor(c.faceShadow)
            ? `<ellipse cx="128" cy="145" rx="14" ry="8" fill="#fff" opacity="0.34"/>`
            : "") +
          `<circle cx="121" cy="145" r="3.4" fill="${INK}"/>` +
          `<circle cx="135" cy="145" r="3.4" fill="${INK}"/>`,
        front: "",
        browRidge: `<path d="M88 104 Q128 96 168 104" stroke="${c.furDark}" stroke-width="5.5"/>`,
        anchors: {
          eyeY: 116,
          eyeScale: 0.96,
          mouthY: 169,
          hatY: 58,
          longRuff: true,
          headRx: 56,
          earX: 76,
          earLobe: [65, 130],
        },
      };

    case "gibbon":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.fur, c.earInner, 11, 13, 60, 126),
        // Iconic bright white ring around round dark face
        head:
          `<ellipse cx="128" cy="126" rx="60" ry="60" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          crownSheen(72) +
          `<ellipse cx="128" cy="130" rx="50" ry="49" fill="${c.accent}" stroke="${INK}" stroke-width="3.6"/>` +
          `<ellipse cx="128" cy="131" rx="42" ry="41" fill="${c.face}" stroke="${INK}" stroke-width="3"/>`,
        nose: standardNostrils(c, 13, 138),
        front: "",
        anchors: {
          eyeY: 120,
          eyeScale: 1,
          mouthY: 157,
          cheekY: 140,
          hatY: 62,
          headRx: 58,
          faceRx: 35,
          earX: 70,
          earLobe: [68, 136],
        },
      };

    case "colobus":
      return {
        shoulders: standardShoulders(c.fur, c.mane),
        // Dramatic white flowing side whiskers & chin fringe
        back: `<path d="M46 146 C44 108 66 78 128 74 C190 78 212 108 210 146 C206 182 184 204 156 198 Q128 212 100 198 C72 204 50 182 46 146 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>`,
        ears: roundEars(c.fur, c.earInner, 12, 14, 62, 124),
        head:
          `<path d="M76 116 C76 78 98 62 128 62 C158 62 180 78 180 116 C180 156 158 184 128 184 C98 184 76 156 76 116 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.2"/>` +
          `<path d="M88 118 C88 98 106 90 128 90 C150 90 168 98 168 118 C168 154 152 180 128 180 C104 180 88 154 88 118 Z" fill="${c.face}" stroke="${INK}" stroke-width="3"/>`,
        nose: standardNostrils(c, 14, 142),
        // Crisp white brow band
        front: `<path d="M82 96 Q128 82 174 96 Q168 106 128 100 Q88 106 82 96 Z" fill="${c.accent}" stroke="${INK}" stroke-width="2.6"/>`,
        anchors: {
          eyeY: 120,
          eyeScale: 0.98,
          mouthY: 164,
          hatY: 58,
          headRx: 56,
          earX: 76,
          earLobe: [66, 136],
        },
      };

    case "golden-tamarin":
      return {
        shoulders: standardShoulders(c.furDark, c.furLight),
        // Glorious radiating golden lion mane
        back:
          `<path d="M128 42 L144 62 L168 48 L174 72 L202 70 L194 96 L218 110 L202 132 L218 156 L194 168 L196 194 L170 192 L156 212 L128 202 L100 212 L86 192 L60 194 L62 168 L38 156 L54 132 L38 110 L62 96 L54 70 L82 72 L88 48 L112 62 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.2"/>` +
          `<circle cx="128" cy="128" r="62" fill="${c.furLight}" opacity="0.35"/>`,
        ears: "",
        head:
          `<ellipse cx="128" cy="130" rx="46" ry="50" fill="${c.face}" stroke="${INK}" stroke-width="3.8"/>` +
          `<ellipse cx="128" cy="140" rx="34" ry="32" fill="${c.faceShadow}" opacity="0.35"/>`,
        nose: standardNostrils(c, 13, 142),
        front: `<path d="M98 86 Q128 74 158 86 Q146 98 128 94 Q110 98 98 86 Z" fill="${c.furLight}" stroke="${INK}" stroke-width="3"/>`,
        anchors: {
          eyeY: 120,
          eyeScale: 0.98,
          mouthY: 162,
          hatY: 48,
          headRx: 46,
          faceRx: 40,
          earX: 72,
        },
      };

    case "emperor-tamarin":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.furDark, c.earInner, 16, 17, 60, 122),
        // Warm russet goatee
        head:
          `<ellipse cx="128" cy="126" rx="56" ry="58" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<ellipse cx="128" cy="132" rx="44" ry="48" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>` +
          `<path d="M112 177 Q128 183 144 177 Q140 186 128 190 Q116 186 112 177 Z" fill="${c.accentAlt}" stroke="${INK}" stroke-width="3"/>`,
        nose: standardNostrils(c, 12, 139),
        // Sweeping snowy-white emperor mustache
        front: `<path d="M128 146 C106 137 83 145 63 159 C64 152 57 148 52 154 C43 164 52 177 65 168 C85 153 110 144 128 152 C146 144 171 153 191 168 C204 177 213 164 204 154 C199 148 192 152 193 159 C173 145 150 137 128 146 Z" fill="${c.accent}" stroke="${INK}" stroke-width="3.6"/>`,
        anchors: {
          eyeY: 116,
          eyeScale: 0.98,
          mouthY: 164,
          cheekY: 158,
          hatY: 62,
          headRx: 54,
          faceRx: 41,
          earX: 70,
          earLobe: [74, 128],
        },
      };

    case "capuchin":
      return {
        shoulders: standardShoulders(c.fur, c.face),
        back: "",
        ears: roundEars(c.face, c.earInner, 17, 17, 62, 126),
        // Iconic dark brown friar cap & sideburns
        head:
          `<ellipse cx="128" cy="126" rx="58" ry="60" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M72 126 C70 84 96 64 128 64 C160 64 186 84 184 126 C178 146 172 152 166 142 C164 114 156 96 144 96 C136 96 132 106 128 110 C124 106 120 96 112 96 C100 96 92 114 90 142 C84 152 78 146 72 126 Z" fill="${c.fur}" stroke="${INK}" stroke-width="3.8"/>`,
        nose: standardNostrils(c, 15, 142),
        front: "",
        anchors: {
          eyeY: 120,
          eyeScale: 1,
          mouthY: 165,
          hatY: 60,
          headRx: 56,
          earX: 72,
          earLobe: [68, 140],
        },
      };

    case "marmoset":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        // Iconic fluffy pure-white ear tufts fanning out
        back:
          `<path d="M76 112 Q42 94 34 114 Q46 122 34 134 Q48 142 44 154 Q66 152 78 138 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4"/>` +
          `<path d="M180 112 Q214 94 222 114 Q210 122 222 134 Q208 142 212 154 Q190 152 178 138 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4"/>`,
        ears: "",
        head:
          `<ellipse cx="128" cy="128" rx="54" ry="56" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          classicPrimateMask(c.face, c.faceShadow),
        nose: standardNostrils(c, 12, 142),
        // White forehead diamond blaze
        front: `<path d="M128 78 L136 98 L128 108 L120 98 Z" fill="${c.accent}" stroke="${INK}" stroke-width="2.6"/>`,
        anchors: { eyeY: 120, eyeScale: 1.02, mouthY: 164, hatY: 64, headRx: 52, earX: 74 },
      };

    case "howler":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        // Thick voluminous chestnut throat beard & hood
        back: `<path d="M56 124 C56 78 86 58 128 58 C170 58 200 78 200 124 C202 172 176 212 128 214 C80 212 54 172 56 124 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>`,
        ears: roundEars(c.furDark, c.earInner, 13, 14, 62, 122),
        head:
          `<ellipse cx="128" cy="124" rx="54" ry="56" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>` +
          `<path d="M88 112 C88 94 106 88 128 88 C150 88 168 94 168 112 C168 150 154 180 128 180 C102 180 88 150 88 112 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>`,
        nose: standardNostrils(c, 16, 141),
        front: `<path d="M90 179 Q96 188 108 191 M166 179 Q160 188 148 191" stroke="${c.furLight}" stroke-width="4" opacity="0.65"/>`,
        anchors: {
          eyeY: 118,
          eyeScale: 0.98,
          mouthY: 162,
          hatY: 54,
          longRuff: true,
          headRx: 54,
          earX: 74,
          earLobe: [66, 134],
        },
      };

    case "uakari":
      return {
        shoulders: standardShoulders(c.mane, c.accentAlt),
        // Fluffy shaggy pale ivory neck ruff contrasting scarlet head
        back: `<path d="M54 166 Q66 146 86 160 Q128 182 170 160 Q190 146 202 166 Q198 206 166 214 Q128 224 90 214 Q58 206 54 166 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>`,
        ears: roundEars(c.fur, c.furDark, 15, 16, 58, 124),
        // Iconic bald bright crimson-scarlet head
        head:
          `<ellipse cx="128" cy="124" rx="56" ry="60" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M94 82 Q128 68 162 82" stroke="${c.furLight}" stroke-width="6" opacity="0.55"/>` +
          `<path d="M86 154 C96 174 112 182 128 182 C144 182 160 174 170 154" stroke="${c.faceShadow}" stroke-width="4" opacity="0.45"/>`,
        nose: standardNostrils(c, 15, 142),
        front: "",
        anchors: {
          eyeY: 118,
          eyeScale: 1,
          mouthY: 164,
          hatY: 60,
          headRx: 55,
          longRuff: true,
          earX: 70,
          earLobe: [64, 137],
        },
      };

    case "squirrel-monkey":
      return {
        shoulders: standardShoulders(c.fur, c.accentAlt),
        back: "",
        ears: roundEars(c.face, c.earInner, 16, 17, 60, 122),
        // White goggle-like facial mask + black muzzle mask
        head:
          `<ellipse cx="128" cy="126" rx="57" ry="59" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M82 122 C82 96 100 88 116 96 C122 99 125 104 128 104 C131 104 134 99 140 96 C156 88 174 96 174 122 C174 156 156 184 128 184 C100 184 82 156 82 122 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>` +
          `<ellipse cx="128" cy="158" rx="28" ry="23" fill="${c.accent}" stroke="${INK}" stroke-width="3"/>`,
        nose: (() => {
          const nostrilFill = isDarkColor(c.accent) ? "#e2e8f0" : INK;
          const nostrilOpacity = isDarkColor(c.accent) ? ' opacity="0.45"' : "";
          return (
            `<circle cx="122" cy="145" r="3" fill="${nostrilFill}"${nostrilOpacity}/>` +
            `<circle cx="134" cy="145" r="3" fill="${nostrilFill}"${nostrilOpacity}/>`
          );
        })(),
        front: "",
        anchors: {
          eyeY: 118,
          eyeScale: 1.02,
          mouthY: 164,
          hatY: 62,
          headRx: 56,
          earX: 70,
          earLobe: [66, 136],
          eyeSurface: "face",
          mouthSurface: "accent",
        },
      };

    case "spider-monkey":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.fur, c.earInner, 14, 15, 59, 126),
        // Pale spectacle eye rings
        head:
          `<ellipse cx="128" cy="128" rx="55" ry="58" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<ellipse cx="128" cy="134" rx="44" ry="46" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>` +
          `<circle cx="103" cy="120" r="17" fill="${c.accent}" opacity="0.88"/>` +
          `<circle cx="153" cy="120" r="17" fill="${c.accent}" opacity="0.88"/>`,
        nose: standardNostrils(c, 14, 142),
        // Playful spiky tuft crest
        front: `<path d="M104 76 L112 52 L124 68 L132 46 L142 68 L154 56 L154 78 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>`,
        anchors: {
          eyeY: 120,
          eyeScale: 1,
          mouthY: 164,
          hatY: 50,
          headRx: 54,
          faceRx: 41,
          earX: 69,
          earLobe: [64, 139],
          eyeSurface: "accent",
          mouthSurface: "face",
        },
      };

    case "lemur": {
      const tail = "M178 250 C216 233 234 194 221 169";
      return {
        // Subtle ring-tailed curve peeking behind shoulders on lower right
        tail:
          `<path d="${tail}" stroke="${INK}" stroke-width="27"/>` +
          `<path d="${tail}" stroke="${c.face}" stroke-width="20"/>` +
          `<path d="${tail}" stroke="${c.accent}" stroke-width="20" stroke-dasharray="12 12" stroke-linecap="butt"/>`,
        shoulders: standardShoulders(c.fur, c.face),
        back: "",
        // Pointed fox-like lemur ears
        ears:
          `<path d="M74 118 L52 72 L102 88 Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M76 110 L62 84 L94 94 Z" fill="${c.fur}"/>` +
          `<path d="M182 118 L204 72 L154 88 Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M180 110 L194 84 L162 94 Z" fill="${c.fur}"/>`,
        // Iconic dark eye patches
        head:
          `<path d="M72 122 C72 86 96 70 128 70 C160 70 184 86 184 122 C184 158 156 188 128 188 C100 188 72 158 72 122 Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M88 78 Q128 66 168 78 Q154 96 128 92 Q102 96 88 78 Z" fill="${c.fur}" stroke="${INK}" stroke-width="3.2"/>` +
          `<ellipse cx="102" cy="120" rx="20" ry="16" fill="${c.accent}" transform="rotate(-10 102 120)"/>` +
          `<ellipse cx="154" cy="120" rx="20" ry="16" fill="${c.accent}" transform="rotate(10 154 120)"/>`,
        nose:
          `<path d="M116 142 C116 136 140 136 140 142 C140 150 133 156 128 156 C123 156 116 150 116 142 Z" fill="${c.nose}" stroke="${INK}" stroke-width="3"/>` +
          `<ellipse cx="128" cy="142" rx="5" ry="2.2" fill="#fff" opacity="0.35"/>`,
        front: "",
        anchors: {
          eyeY: 120,
          eyeScale: 0.96,
          mouthY: 169,
          hatY: 64,
          headRx: 55,
          earX: 72,
          earLobe: [64, 104],
          headphoneY: 102,
          eyeSurface: "accent",
          mouthSurface: "face",
        },
      };
    }

    case "tarsier":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        // Big delicate bat-like translucent tarsier ears
        ears:
          `<path d="M78 118 C44 88 30 114 42 142 C50 158 70 158 82 142 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M74 124 C54 106 44 120 52 138 C58 148 68 148 76 138 Z" fill="${c.earInner}"/>` +
          `<path d="M178 118 C212 88 226 114 214 142 C206 158 186 158 174 142 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M182 124 C202 106 212 120 204 138 C198 148 188 148 180 138 Z" fill="${c.earInner}"/>`,
        head:
          `<ellipse cx="128" cy="128" rx="56" ry="54" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<ellipse cx="128" cy="134" rx="48" ry="44" fill="${c.face}" opacity="0.8"/>`,
        nose: `<ellipse cx="128" cy="146" rx="7" ry="5" fill="${c.nose}" stroke="${INK}" stroke-width="2.6"/>`,
        front: "",
        anchors: {
          eyeY: 120,
          eyeScale: 1.32,
          eyeSurface: "accent",
          mouthY: 164,
          cheekY: 151,
          hatY: 70,
          headRx: 55,
          earX: 74,
          earLobe: [82, 148],
          eyeBack:
            `<circle cx="101" cy="120" r="22" fill="${c.accent}" stroke="${INK}" stroke-width="3.6"/>` +
            `<circle cx="155" cy="120" r="22" fill="${c.accent}" stroke="${INK}" stroke-width="3.6"/>`,
        },
      };
  }
}
