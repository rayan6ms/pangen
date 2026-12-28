import { hexLuminance, isDarkColor } from "./palettes.js";
import type { PrimateEyeId, PrimateSpeciesId, SpeciesColors } from "./types.js";

export const INK = "#1c171a";
const MIN_BROW_BACKGROUND = 3 * (hexLuminance(INK) + 0.05) - 0.05;

/** Use a highlight when the brow ink would have less than 3:1 contrast. */
export function needsBrowHighlight(surface: string): boolean {
  return hexLuminance(surface) < MIN_BROW_BACKGROUND;
}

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
    /** Shorten brows at the temples and lower them when there are no frames. */
    browInset?: number;
    browDrop?: number;
    /** Resting height for short brows tucked inside the face mask, before fitting frames. */
    compactBrowY?: number;
    /** Omit the coloured edge on uninterrupted light facial fur. */
    browOutline?: boolean;
    /** Top of the face mask at the brow, where raised brows cross onto the coat. */
    maskTop?: number;
    /** Color token behind brows lifted above `maskTop` (defaults to `"fur"`). */
    foreheadSurface?: "fur" | "accent";
    /** Top Y of a static `browRidge` so frames and headwear clear it. */
    browRidgeTop?: number;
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
    /** Override color token for `chill`/`side-eye` eyelids when `eyeSurface` is an iris rather than skin. */
    eyelidSurface?: "face" | "accent";
    /** Which color token sits behind the mouth (used to compute WCAG contrast). */
    mouthSurface?: "face" | "accent";
  };
};

export function f(n: number): number {
  return Math.round(n * 10) / 10;
}

function standardShoulders(fill: string, highlight?: string): string {
  // Long ruffs shade the chest themselves.
  const chest = highlight
    ? `<path d="M61 244 Q70 207 102 205 Q93 210 86 221 L88 215 Q73 224 61 244Z M195 244 Q186 207 154 205 Q163 210 170 221 L168 215 Q183 224 195 244Z" fill="${highlight}" opacity="0.26"/>`
    : "";
  return (
    `<path d="M50 260 C54 210 86 194 128 194 C170 194 202 210 206 260 Z" fill="${fill}" stroke="${INK}" stroke-width="4.5"/>` +
    chest +
    `<path d="M94 200 Q128 192 162 200 Q128 218 94 200Z" fill="#000" opacity="0.16"/>`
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

function pair(shape: string): string {
  return shape + `<g transform="translate(256 0) scale(-1 1)">${shape}</g>`;
}

function classicPrimateMask(face: string, shadow: string, raised: boolean): string {
  const forehead = raised
    ? "C84 91 102 84 116 92 C122 97 125 101 128 101 C131 101 134 97 140 92 C154 84 172 91"
    : "C84 94 102 86 116 94 C122 97 125 101 128 101 C131 101 134 97 140 94 C154 86 172 94";
  return (
    `<path d="M84 114 ${forehead} 172 114 C172 126 168 134 171 146 C175 164 158 184 128 184 C98 184 81 164 85 146 C88 134 84 126 84 114 Z" fill="${face}" stroke="${INK}" stroke-width="3.2"/>` +
    `<path d="M90 152 C96 172 112 181 128 181 C144 181 160 172 166 152 C156 164 142 169 128 169 C114 169 100 164 90 152 Z" fill="${shadow}" opacity="0.36"/>` +
    `<ellipse cx="97" cy="144" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.22"/>` +
    `<ellipse cx="159" cy="144" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.22"/>`
  );
}

function liftHex(hex: string, steps = 2): string {
  let lifted = hex;
  for (let step = 0; step < steps; step++) {
    lifted = lifted.replace(/[\da-f]{2}/gi, (channel) =>
      Math.round((Number.parseInt(channel, 16) + 255) / 2)
        .toString(16)
        .padStart(2, "0"),
    );
  }
  return lifted;
}

function standardNostrils(colors: SpeciesColors, width: number, y: number): string {
  const lx = f(128 - width * 0.42);
  const rx = f(128 + width * 0.42);
  const dark = isDarkColor(colors.face);
  // Let the coat tint the highlight on dark muzzles while keeping the nostrils readable.
  const pad =
    "M-16 0 C-16 -5 -5 -9 0 -9 C5 -9 16 -5 16 0 Q16 6 8 5 Q4 5 0 8 Q-4 5 -8 5 Q-16 6 -16 0Z";
  return (
    `<path transform="translate(128 ${y}) scale(${width / 16} 1)" d="${pad}" fill="${dark ? liftHex(colors.furLight) : colors.nose}" opacity="${dark ? 0.36 : 0.26}"/>` +
    `<ellipse cx="${lx}" cy="${y}" rx="4.2" ry="3.2" fill="${INK}" transform="rotate(-14 ${lx} ${y})"/>` +
    `<ellipse cx="${rx}" cy="${y}" rx="4.2" ry="3.2" fill="${INK}" transform="rotate(14 ${rx} ${y})"/>`
  );
}

export function buildSpeciesGeometry(
  species: PrimateSpeciesId,
  c: SpeciesColors,
  eyes: PrimateEyeId = "bright",
): SpeciesGeometry {
  const raised = eyes === "curious" || eyes === "fierce";
  switch (species) {
    case "gorilla": {
      const highlight = needsBrowHighlight(c.fur);
      const ridgeHighlight =
        highlight && hexLuminance(c.furLight) < 0.08 ? liftHex(c.furLight) : c.furLight;
      return {
        shoulders:
          `<path d="M36 260 C40 202 78 186 128 186 C178 186 216 202 220 260 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M49 239 Q65 197 113 203 Q95 206 83 219 L86 213 Q66 219 49 239Z M207 239 Q191 197 143 203 Q161 206 173 219 L170 213 Q190 219 207 239Z" fill="${c.furLight}" opacity="0.45"/>` +
          `<ellipse cx="128" cy="194" rx="48" ry="12" fill="#000" opacity="0.22"/>`,
        back: "",
        ears: roundEars(c.fur, c.earInner, 13, 15, 62, 128),
        head:
          `<path d="M66 134 C66 90 88 54 128 52 C168 54 190 90 190 134 C190 172 166 196 128 196 C90 196 66 172 66 134 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M84 82 Q113 40 163 70 Q142 64 127 70 L132 66 Q111 68 99 77 L102 72Z" fill="${c.furLight}" opacity="0.36"/>` +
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
          `<path d="M82 104 Q104 94 128 100 Q152 94 174 104" stroke="${highlight ? ridgeHighlight : c.furDark}" stroke-width="7.5"${highlight ? ' opacity="0.55"' : ""}/>` +
          `<path d="M84 103 Q104 94 128 100 Q152 94 172 103" stroke="${INK}" stroke-width="3.2"/>`,
        anchors: {
          maskTop: 96,
          browRidgeTop: 94,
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
    }
    case "orangutan":
      return {
        shoulders: standardShoulders(c.fur),
        // Wide shaggy orangutan cheek flanges & long side fur
        back:
          `<path d="M70 89 Q75 65 112 62 Q123 54 141 54 L135 60 Q152 55 164 63 L158 65 Q179 71 186 89 C215 97 219 137 207 157 L207 148 Q199 181 171 190 L178 181 Q157 199 128 204 Q99 199 78 181 L85 190 Q57 181 49 148 L49 157 C37 137 41 97 70 89Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M89 91 C48 84 34 146 83 169 Q101 176 114 188 Q82 153 89 91Z M167 91 C208 84 222 146 173 169 Q155 176 142 188 Q174 153 167 91Z" fill="${c.mane}"/>` +
          `<path d="M85 99 C55 89 39 138 81 161 Q69 147 70 130 Q70 111 85 99 M171 99 C201 89 217 138 175 161 Q187 147 186 130 Q186 111 171 99" fill="${c.furDark}" opacity="0.72"/>`,
        ears: "",
        head: `<path d="M84 114 C84 96 104 90 128 90 C152 90 172 96 172 114 C174 152 162 184 128 184 C94 184 82 152 84 114 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>`,
        nose:
          `<ellipse cx="128" cy="143" rx="16" ry="9" fill="${c.faceShadow}"/>` +
          (isDarkColor(c.faceShadow)
            ? `<ellipse cx="128" cy="143" rx="14.5" ry="7.5" fill="#fff" opacity="0.38"/>`
            : "") +
          `<ellipse cx="120" cy="143" rx="4.3" ry="3.2" fill="${INK}"/>` +
          `<ellipse cx="136" cy="143" rx="4.3" ry="3.2" fill="${INK}"/>`,
        // Wild shaggy ginger crown tufts
        front: `<path d="M76 94 Q95 63 135 66 L122 73 Q148 64 175 86 Q152 77 139 81 L145 77 Q127 79 114 85 L117 79 Q96 80 76 94Z" fill="${c.furLight}" opacity="0.85"/>`,
        anchors: {
          maskTop: 91,
          eyeY: 118,
          eyeScale: 0.96,
          mouthY: 166,
          hatY: 54,
          headRx: 58,
          earX: 78,
        },
      };

    case "chimpanzee": {
      const forehead = raised
        ? "C82 91 101 82 117 91 Q128 101 139 91 C155 82 174 91 174 114"
        : "C82 94 101 85 117 95 Q128 105 139 95 C155 85 174 94 174 114";
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: pair(
          `<path d="M76 111 C66 96 41 99 40 119 C39 136 51 146 66 142 Q74 140 78 133Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>` +
            `<path d="M69 114 C58 104 46 112 47 122 Q48 134 62 135 Q55 131 59 125 Q65 119 69 128Z" fill="${c.earInner}"/>` +
            `<path d="M52 121 Q53 114 60 116 Q63 117 60 120" stroke="${INK}" stroke-width="2.2" opacity="0.34"/>`,
        ),
        head:
          `<path d="M68 124 C67 94 84 71 109 66 Q115 58 127 58 L123 63 Q136 56 150 65 C173 72 190 96 188 124 Q189 136 184 146 C175 173 156 189 128 189 C100 189 81 173 72 146 Q67 136 68 124Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M84 96 Q95 71 128 68 L120 73 Q134 68 151 76 Q129 74 110 85 L114 80 Q96 83 84 96Z" fill="${c.furLight}" opacity="0.32"/>` +
          `<path d="M82 114 ${forehead} C174 128 166 131 170 145 C176 163 156 184 128 184 C100 184 80 163 86 145 C90 131 82 128 82 114Z" fill="${c.face}" stroke="${INK}" stroke-width="2.6"/>` +
          `<path d="M87 147 C90 166 108 178 128 178 C148 178 166 166 169 147 C172 164 153 182 128 182 C103 182 84 164 87 147Z" fill="${c.faceShadow}" opacity="0.28"/>`,
        nose: standardNostrils(c, 17, 142),
        front: "",
        anchors: {
          maskTop: 90,
          compactBrowY: 97.5,
          browOutline: false,
          eyeY: 118,
          eyeScale: 1,
          mouthY: 164,
          hatY: 60,
          headRx: 58,
          earX: 74,
          earLobe: [75, 140],
        },
      };
    }

    case "bonobo":
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.fur, c.earInner, 17, 18, 63, 126),
        // The two sweeps meet at the part and fall into the sideburns.
        head:
          `<path d="M128 72 C105 60 76 77 71 104 Q67 122 74 143 Q79 165 96 178 Q110 189 128 189 Q146 189 160 178 Q177 165 182 143 Q189 122 185 104 C180 77 151 60 128 72Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          pair(
            `<path d="M126 77 Q95 69 79 107 Q85 98 94 94 L88 103 Q98 94 112 89 L107 88 Q118 85 126 77Z" fill="${c.furLight}" opacity="0.38"/>`,
          ) +
          `<path d="M128 96 C114 89 86 93 85 115 C84 129 93 137 93 149 C92 167 106 184 128 184 C150 184 164 167 163 149 C163 137 172 129 171 115 C170 93 142 89 128 96Z" fill="${c.face}" stroke="${c.furDark}" stroke-width="2.6"/>` +
          `<path d="M95 149 C98 167 111 179 128 179 C145 179 158 167 161 149 C162 166 149 182 128 182 C107 182 94 166 95 149Z" fill="${c.faceShadow}" opacity="0.32"/>`,
        nose: standardNostrils(c, 14, 142),
        front: "",
        anchors: {
          maskTop: 93,
          browDrop: 4,
          browInset: 4,
          eyeY: 120,
          eyeScale: 1,
          mouthY: 164,
          hatY: 64,
          headRx: 58,
          earX: 72,
          earLobe: [69, 141],
        },
      };

    case "mandrill": {
      const forehead = raised
        ? "C84 90 102 86 128 86 C154 86 172 90"
        : "C84 96 102 90 128 90 C154 90 172 96";
      return {
        shoulders: standardShoulders(c.fur),
        // Golden beard & cheek ruff
        back: `<path d="M69 133 Q56 161 69 181 L71 174 Q78 195 105 201 L100 195 Q112 206 128 210 Q144 206 156 195 L151 201 Q178 195 185 174 L187 181 Q200 161 187 133Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.2"/>`,
        ears: roundEars(c.furDark, c.earInner, 14, 15, 62, 122),
        head:
          `<path d="M68 128 C68 90 86 63 116 57 Q120 48 135 45 L131 54 Q138 50 148 53 L144 58 C172 66 188 93 188 128 C188 168 162 192 128 192 C94 192 68 168 68 128Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M84 114 ${forehead} 172 114 C172 156 156 187 128 187 C100 187 84 156 84 114 Z" fill="${c.face}" stroke="${INK}" stroke-width="3"/>`,
        // Iconic vibrant blue ribbed cheek flutes + scarlet bridge
        nose:
          pair(
            `<path d="M87 133 C95 136 110 132 120 125 L116 156 Q93 157 87 133Z" fill="${c.accent}"/>` +
              `<path d="M92 138 Q104 139 112 134 M96 144 Q105 145 112 141 M102 150 L112 149" stroke="${isDarkColor(c.accent) ? "#fff" : INK}" stroke-width="2.1" opacity="0.46"/>`,
          ) +
          `<path d="M121 112 Q128 108 135 112 C135 129 143 139 142 148 C141 162 115 162 114 148 C113 139 121 129 121 112Z" fill="${c.accentAlt}"/>` +
          `<path d="M118 132 C113 146 109 158 128 158 C147 158 143 146 138 132" stroke="${INK}" stroke-width="2.6"/>` +
          `<circle cx="122" cy="149" r="3" fill="${INK}"/>` +
          `<circle cx="134" cy="149" r="3" fill="${INK}"/>`,
        front: "",
        anchors: {
          maskTop: 87,
          compactBrowY: 96,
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
    }
    case "proboscis":
      return {
        shoulders: standardShoulders(c.mane),
        back:
          `<path d="M74 140 Q54 162 64 183 L67 176 Q74 199 103 207 L99 201 Q115 213 128 216 Q141 213 157 201 L153 207 Q182 199 189 176 L192 183 Q202 162 182 140Z" fill="${c.mane}" stroke="${INK}" stroke-width="4"/>` +
          `<path d="M73 156 Q75 188 110 197 L105 192 Q128 205 151 192 L146 197 Q181 188 183 156Z" fill="${c.furDark}" opacity="0.16"/>`,
        ears: roundEars(c.face, c.earInner, 16, 17, 62, 126),
        head:
          `<ellipse cx="128" cy="130" rx="59" ry="64" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M84 112 C84 94 102 90 128 90 C154 90 172 94 172 112 C174 156 160 192 128 192 C96 192 82 156 84 112 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>`,
        // Iconic big bulbous pear-shaped nose
        nose:
          `<path d="M122 117 C120 127 109 144 111.3 155.5 Q116.4 166.8 128 166.8 Q139.6 166.8 144.7 155.5 C147 144 136 127 134 117Z" fill="${INK}"/>` +
          `<path d="M122 117 C122 130 113 143 114.7 154.4 Q119.6 163.2 128 163.2 Q136.4 163.2 141.3 154.4 C143 143 134 130 134 117 Q128 113 122 117Z" fill="${c.nose}"/>` +
          `<circle cx="121" cy="157" r="2.6" fill="${isDarkColor(c.nose) ? "#f8fafc" : INK}"/>` +
          `<circle cx="135" cy="157" r="2.6" fill="${isDarkColor(c.nose) ? "#f8fafc" : INK}"/>`,
        front: `<path d="M82 94 Q128 74 174 94 Q162 72 128 68 Q94 72 82 94 Z" fill="${c.furDark}" opacity="0.4"/>`,
        anchors: {
          maskTop: 94,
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
        back: `<path d="M54 138 C48 101 73 65 128 65 C183 65 208 101 202 138 Q208 148 203 162 L199 156 Q196 176 173 185 L177 179 Q160 196 128 196 Q96 196 79 179 L83 185 Q60 176 57 156 L53 162 Q48 148 54 138Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>`,
        ears: roundEars(c.face, c.faceShadow, 14, 15, 65, 122),
        head:
          `<path d="M70 131 C64 102 91 70 128 70 C165 70 192 102 186 131 Q182 165 157 178 L161 170 Q128 196 95 170 L99 178 Q74 165 70 131Z" fill="${c.fur}"/>` +
          `<path d="M78 112 Q92 75 128 70 Q164 75 178 112 Q153 87 134 87 L138 91 Q121 83 98 91 L107 85 Q91 90 78 112Z" fill="${c.furLight}"/>` +
          classicPrimateMask(c.face, c.faceShadow, raised),
        nose: standardNostrils(c, 15, 143),
        front: `<path d="M61 147 Q69 169 90 173 Q75 164 72 151 L71 157Z M195 147 Q187 169 166 173 Q181 164 184 151 L185 157Z" fill="${c.furDark}" opacity="0.38"/>`,
        anchors: {
          compactBrowY: 97.5,
          browOutline: false,
          maskTop: 89,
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
        shoulders: standardShoulders(c.mane),
        // Let the cheek fur fan out into the mane without a second head outline.
        back:
          `<path d="M43 160 C43 104 69 64 118 62 Q140 58 155 66 L151 65 Q193 73 206 118 L201 112 Q213 135 212 158 L207 151 Q210 176 187 192 L191 184 Q168 204 128 213 Q88 204 65 184 L69 192 Q46 176 49 151 L43 160Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>` +
          pair(
            `<path d="M78 94 Q61 112 56 147 L63 137 Q61 165 91 186 L86 176 Q102 192 128 199 Q86 164 78 94Z" fill="${c.furDark}" opacity="0.23"/>`,
          ),
        ears: roundEars(c.furDark, c.earInner, 13, 14, 60, 118),
        head:
          `<path d="M72 143 Q72 92 98 76 Q128 60 158 76 Q184 92 184 143 L179 137 Q177 157 156 175 L160 165 Q128 195 96 165 L100 175 Q79 157 77 137 Z" fill="${c.fur}"/>` +
          // Arch the mask above both brows, including when round frames push them up.
          `<path d="M84 115 C84 79 99 74 128 80 C157 74 172 79 172 115 C172 138 160 146 158 164 C154 194 102 194 98 164 C96 146 84 138 84 115Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>`,
        nose:
          `<path d="M123 116 Q128 118 133 116 C134 131 147 134 147 145 C147 161 109 161 109 145 C109 134 120 132 120 117Z" fill="${c.faceShadow}"/>` +
          `<path d="M114 136 C100 154 128 156 128 156 C128 156 156 154 142 136" stroke="${INK}" stroke-width="2.4"/>` +
          (isDarkColor(c.faceShadow)
            ? `<ellipse cx="128" cy="145" rx="14" ry="8" fill="#fff" opacity="0.34"/>`
            : "") +
          `<circle cx="121" cy="145" r="3.4" fill="${INK}"/>` +
          `<circle cx="135" cy="145" r="3.4" fill="${INK}"/>`,
        front: "",
        browRidge: `<path d="M96 97 Q107 92 119 97 M137 97 Q149 92 160 97" stroke="${needsBrowHighlight(c.face) ? liftHex(c.furLight) : c.furDark}" stroke-width="4.6"/>`,
        anchors: {
          browRidgeTop: 90,
          eyeY: 116,
          eyeScale: 0.96,
          mouthY: 169,
          browInset: 5,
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
        // The pale fur fans out at the cheeks and narrows below the chin.
        head:
          `<path d="M67 125 C67 88 90 65 128 65 C166 65 189 88 189 125 Q190 141 181 155 C168 177 150 188 128 188 C106 188 88 177 75 155 Q66 141 67 125Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M128 83 C101 77 79 95 76 122 L80 117 Q74 138 89 155 L88 149 Q104 178 128 179 Q152 178 168 149 L167 155 Q182 138 176 117 L180 122 C177 95 155 77 128 83Z" fill="${c.accent}" opacity="0.84"/>` +
          `<path d="M128 93 C109 86 85 94 85 117 C85 136 95 139 99 153 C103 166 115 174 128 174 C141 174 153 166 157 153 C161 139 171 136 171 117 C171 94 147 86 128 93Z" fill="${c.face}" stroke="${c.faceShadow}" stroke-width="2.8"/>`,
        nose: standardNostrils(c, 13, 138),
        front: "",
        anchors: {
          eyeY: 120,
          eyeScale: 1,
          mouthY: 157,
          browInset: 9,
          browDrop: 5,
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
        shoulders: standardShoulders(c.fur),
        // Dramatic white flowing side whiskers & chin fringe
        back: `<path d="M46 153 C42 101 77 74 128 74 C179 74 214 101 210 153 L205 147 Q206 175 185 192 L186 182 Q165 203 128 209 Q91 203 70 182 L71 192 Q50 175 51 147Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>`,
        ears: roundEars(c.fur, c.earInner, 12, 14, 62, 124),
        head:
          `<path d="M76 116 C76 78 98 62 128 62 C158 62 180 78 180 116 C180 156 158 184 128 184 C98 184 76 156 76 116 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.2"/>` +
          `<path d="M84 118 C84 98 106 90 128 90 C150 90 172 98 172 118 C172 154 152 180 128 180 C104 180 84 154 84 118Z" fill="${c.face}" stroke="${INK}" stroke-width="3"/>`,
        nose: standardNostrils(c, 14, 142),
        // Taper the white band into the temples.
        front: `<path d="M81 99 C85 84 102 73 128 78 C154 73 171 84 175 99 Q167 91 161 90 L163 93 Q144 84 128 89 Q112 84 93 93 L95 90 Q89 91 81 99Z" fill="${c.accent}"/>`,
        anchors: {
          compactBrowY: 98,
          maskTop: 92,
          foreheadSurface: "accent",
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
        shoulders: standardShoulders(c.furDark),
        // Glorious radiating golden lion mane
        back:
          `<path d="M114 54 Q130 43 154 49 L146 53 Q188 51 205 95 L194 87 Q218 110 216 144 L206 132 Q205 174 175 193 L179 181 Q159 204 126 211 Q98 207 78 181 L82 193 Q50 171 50 132 L40 144 Q39 109 65 84 L52 92 Q70 52 114 54Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.2"/>` +
          `<path d="M60 127 Q72 64 124 63 L115 69 Q164 52 193 108 Q179 91 161 89 L169 97 Q136 76 104 94 L111 86 Q81 93 60 127Z" fill="${c.furLight}" opacity="0.84"/>` +
          `<path d="M72 118 Q68 155 99 176 L92 166 Q128 188 164 166 L157 176 Q188 155 184 118 Q198 154 166 181 L169 173 Q154 191 128 198 Q102 191 87 173 L90 181 Q58 154 72 118Z" fill="${c.furDark}" opacity="0.55"/>` +
          `<path d="M83 100 Q59 124 76 158 Q69 135 83 122Z M177 110 Q194 123 188 154 Q201 127 180 95Z" fill="${c.furLight}" opacity="0.6"/>`,
        ears: "",
        head:
          `<ellipse cx="128" cy="130" rx="46" ry="50" fill="${c.face}" stroke="${INK}" stroke-width="3.8"/>` +
          `<ellipse cx="128" cy="140" rx="34" ry="32" fill="${c.faceShadow}" opacity="0.35"/>`,
        nose: standardNostrils(c, 13, 142),
        front: `<path d="M91 90 Q119 69 151 80 L165 93 Q150 83 126 91 L134 84 Q115 83 91 90Z" fill="${c.mane}"/>`,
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
        front:
          `<path d="M128 145 C115 140 106 138 94 141 L98 142 C77 145 71 164 46 172 Q61 176 79 165 L73 172 Q81 170 94 160 Q108 150 128 151 Q148 150 162 160 Q175 170 183 172 L177 165 Q195 176 210 172 C185 164 179 145 158 142 L162 141 C150 138 141 140 128 145Z" fill="${c.accent}" stroke="${INK}" stroke-width="2.4"/>` +
          pair(
            `<path d="M117 147 Q100 143 85 155 Q95 150 99 151 L95 153 Q104 148 117 147Z" fill="${c.furDark}" opacity="0.2"/>`,
          ),
        anchors: {
          compactBrowY: 96,
          maskTop: 94,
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
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.face, c.earInner, 17, 17, 62, 126),
        head: `<ellipse cx="128" cy="126" rx="58" ry="60" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>`,
        nose: standardNostrils(c, 15, 142),
        // Friar cap and sideburns frame the eyes.
        front: `<path d="M71 125 C69 86 94 64 128 64 C162 64 187 86 185 125 Q184 138 178 146 C174 120 180 87 152 86 C137 86 133 99 128 103 C123 99 119 86 104 86 C76 87 82 120 78 146 Q72 138 71 125Z" fill="${c.fur}" stroke="${INK}" stroke-width="3.8"/>`,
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
          `<path d="M81 113 Q76 85 37 90 L49 98 Q38 97 29 107 L39 108 Q30 117 37 135 L42 128 Q48 146 72 147 L81 136Z M175 113 Q180 85 219 90 L207 98 Q218 97 227 107 L217 108 Q226 117 219 135 L214 128 Q208 146 184 147 L175 136Z" fill="${c.mane}" stroke="${INK}" stroke-width="4"/>` +
          `<path d="M45 108 Q69 105 77 124 L78 143 Q57 141 48 123 L60 131 Q56 118 43 116 L58 116Z M211 108 Q187 105 179 124 L178 143 Q199 141 208 123 L196 131 Q200 118 213 116 L198 116Z" fill="${c.furDark}" opacity="0.24"/>`,
        ears: `<path d="M77 119 Q62 107 65 126 Q67 140 78 140 M179 119 Q194 107 191 126 Q189 140 178 140" fill="${c.earInner}" stroke="${INK}" stroke-width="3"/>`,
        head:
          `<ellipse cx="128" cy="128" rx="54" ry="56" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          classicPrimateMask(c.face, c.faceShadow, raised),
        nose: standardNostrils(c, 12, 142),
        // Tapered white forehead blaze
        front: `<path d="M114 80 Q128 74 142 80 Q135 84 135 94 L132 91 Q131 99 128 104 Q125 99 124 91 L121 94 Q121 84 114 80Z" fill="${c.accent}"/>`,
        anchors: {
          eyeY: 120,
          eyeScale: 1.02,
          compactBrowY: 98,
          browOutline: false,
          maskTop: 91,
          mouthY: 164,
          hatY: 64,
          headRx: 52,
          earX: 74,
        },
      };

    case "howler":
      return {
        shoulders: standardShoulders(c.fur),
        // Thick voluminous chestnut throat beard & hood
        back:
          `<path d="M56 124 C56 78 86 58 128 58 C170 58 200 78 200 124 Q204 154 191 176 L191 167 Q180 199 151 211 L155 204 Q144 215 128 219 Q112 215 101 204 L105 211 Q76 199 65 167 L65 176 Q52 154 56 124Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M75 149 Q84 181 128 180 Q172 181 181 149 Q169 184 145 195 L149 189 Q128 210 107 189 L111 195 Q87 184 75 149Z" fill="${c.furDark}" opacity="0.64"/>`,
        ears: roundEars(c.furDark, c.earInner, 13, 14, 62, 122),
        head:
          `<ellipse cx="128" cy="124" rx="54" ry="56" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>` +
          `<path d="M84 112 C84 94 106 88 128 88 C150 88 172 94 172 112 C172 150 154 180 128 180 C102 180 84 150 84 112Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>`,
        nose: standardNostrils(c, 16, 141),
        front: "",
        anchors: {
          maskTop: 91,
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
        shoulders: standardShoulders(c.mane),
        // Fluffy shaggy pale ivory neck ruff contrasting scarlet head
        back:
          `<path d="M74 114 C54 123 46 146 54 167 L57 161 Q57 185 84 200 Q104 208 128 213 Q152 208 172 200 Q199 185 199 161 L202 167 C210 146 202 123 182 114Z" fill="${c.mane}"/>` +
          `<path d="M74 114 C54 123 46 146 54 167 L57 161 Q57 185 84 200 M172 200 Q199 185 199 161 L202 167 C210 146 202 123 182 114" fill="none" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M65 148 Q72 184 110 194 L102 188 Q128 202 154 188 L146 194 Q184 184 191 148 Q180 198 128 208 Q76 198 65 148Z" fill="${INK}" opacity="0.1"/>`,
        ears: roundEars(c.fur, c.furDark, 15, 16, 58, 124),
        // Iconic bald bright crimson-scarlet head
        head:
          `<path d="M72 116 C72 81 98 64 128 64 C158 64 184 81 184 116 L183 133 C181 159 157 186 128 186 C99 186 75 159 73 133Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M94 82 Q128 68 162 82" stroke="${c.furLight}" stroke-width="6" opacity="0.55"/>` +
          `<path d="M91 151 Q128 185 165 151 Q154 181 128 182 Q102 181 91 151Z" fill="${c.faceShadow}" opacity="0.32"/>`,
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

    case "squirrel-monkey": {
      const forehead = raised
        ? "C82 92 100 84 116 93 C122 97 125 102 128 102 C131 102 134 97 140 93 C156 84 174 92"
        : "C82 96 100 88 116 96 C122 99 125 104 128 104 C131 104 134 99 140 96 C156 88 174 96";
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.face, c.earInner, 16, 17, 60, 122),
        // White goggle-like facial mask + black muzzle mask
        head:
          `<ellipse cx="128" cy="126" rx="57" ry="59" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M82 122 ${forehead} 174 122 C174 156 156 184 128 184 C100 184 82 156 82 122 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>` +
          `<path d="M100 157 C101 148 111 148 115 141 Q119 135 128 135 Q137 135 141 141 C145 148 155 148 156 157 C157 170 143 182.5 128 182.5 C113 182.5 99 170 100 157Z" fill="${c.accent}"/>`,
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
          maskTop: 93,
          compactBrowY: 97.5,
          browOutline: false,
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
    }
    case "spider-monkey":
      const closedEyes = eyes === "happy" || eyes === "sleepy" || eyes === "tears";
      const eyePatch = (closed: boolean) =>
        closed
          ? `<path d="M86 116 C95 101 117 104 120 128 Q120 131 118 131 Q111 131 105 133 C94 136 88 128 86 116Z" fill="${c.accent}" opacity="0.88"/>`
          : `<path d="M86 113 Q94 99 107 103 Q121 107 120 125 Q118 139 103 137 Q86 135 86 113Z" fill="${c.accent}" opacity="0.88"/>`;
      const eyePatches =
        closedEyes || eyes === "wink"
          ? eyePatch(closedEyes) +
            `<g transform="translate(256 0) scale(-1 1)">${eyePatch(closedEyes || eyes === "wink")}</g>`
          : `<path d="M86 113 Q94 99 107 103 Q121 107 120 125 Q118 139 103 137 Q86 135 86 113Z M170 113 Q162 99 149 103 Q135 107 136 125 Q138 139 153 137 Q170 135 170 113Z" fill="${c.accent}" opacity="0.88"/>`;
      return {
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: roundEars(c.fur, c.earInner, 14, 15, 59, 126),
        // Pale spectacle eye rings
        head:
          `<path d="M73 128 Q73 86 106 74 Q114 60 137 50 L133 62 Q143 56 156 58 Q146 63 148 74 Q183 85 183 128 C183 160 159 186 128 186 C97 186 73 160 73 128Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>` +
          `<path d="M104 81 Q113 68 132 63 L126 71 Q133 68 144 69 L139 75 Q121 74 104 81Z" fill="${c.furLight}" opacity="0.72"/>` +
          `<path d="M82 126 C82 99 103 88 128 88 C153 88 174 99 174 126 C174 160 154 180 128 180 C102 180 82 160 82 126Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>` +
          eyePatches,
        nose: standardNostrils(c, 14, 142),
        front: "",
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
      const tail = "M168 234 C194 216 212 186 206 164";
      const contour =
        "M72 122 C72 86 96 70 128 70 C160 70 184 86 184 122 C184 158 156 188 128 188 C100 188 72 158 72 122 Z";
      return {
        // Subtle ring-tailed curve peeking behind shoulders on lower right
        tail:
          `<path d="${tail}" stroke="${INK}" stroke-width="27"/>` +
          `<path d="${tail}" stroke="${c.face}" stroke-width="20"/>` +
          `<path d="${tail}" stroke="${c.accent}" stroke-width="20" stroke-dasharray="12 12" stroke-linecap="butt"/>`,
        shoulders: standardShoulders(c.fur, c.furLight),
        back: "",
        ears: pair(
          `<path d="M79 121 C64 117 55 97 57 76 Q58 67 67 70 Q86 75 97 95 Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>` +
            `<path d="M78 112 Q65 101 66 80 Q79 83 88 97 Z" fill="${c.fur}"/>` +
            `<path d="M77 111 Q69 101 69 91 Q79 94 82 101" fill="${c.furLight}" opacity="0.68"/>`,
        ),
        // Let the crown share the head outline and taper the eye patches toward the nose.
        head:
          `<path d="${contour}" fill="${c.face}"/>` +
          `<path d="M73 110 C77 84 99 70 128 70 C157 70 179 84 183 110 C175 92 163 86 149 87 Q137 88 128 99 Q119 88 107 87 C93 86 81 92 73 110Z" fill="${c.fur}"/>` +
          `<path d="${contour}" stroke="${INK}" stroke-width="4.5"/>` +
          pair(
            `<path d="M82 116 C85 106 96 101 106 104 C117 107 121 119 121 130 Q121 135 117 134 C109 133 104 139 94 136 C84 133 79 125 82 116Z" fill="${c.accent}"/>`,
          ),
        nose:
          `<path d="M116 142 C116 136 140 136 140 142 C140 150 133 156 128 156 C123 156 116 150 116 142 Z" fill="${c.nose}" stroke="${INK}" stroke-width="3"/>` +
          `<ellipse cx="128" cy="142" rx="5" ry="2.2" fill="#fff" opacity="0.35"/>`,
        front: "",
        anchors: {
          eyeY: 120,
          eyeScale: 0.96,
          browOutline: false,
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

    case "tarsier": {
      const closed = eyes === "happy" || eyes === "tears" || eyes === "sleepy";
      const iris = (cx: number, shut: boolean) =>
        shut
          ? `<ellipse cx="${cx}" cy="120" rx="21" ry="16" fill="${c.accent}" fill-opacity="${isDarkColor(c.accent) ? 1 : 0.62}" stroke="${INK}" stroke-width="3.2"/>`
          : `<circle cx="${cx}" cy="120" r="22" fill="${c.accent}" stroke="${INK}" stroke-width="3.6"/>`;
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
          maskTop: 94,
          eyeY: 120,
          eyeScale: 1.32,
          browInset: 8,
          browDrop: 2,
          eyeSurface: "accent",
          eyelidSurface: "face",
          mouthY: 164,
          cheekY: 151,
          hatY: 70,
          headRx: 55,
          earX: 78,
          earLobe: [82, 148],
          eyeBack: iris(101, closed) + iris(155, closed || eyes === "wink"),
        },
      };
    }
  }
}
