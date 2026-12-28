import { hexLuminance, isDarkColor } from "./palettes.js";
import { f, INK, needsBrowHighlight, type SpeciesGeometry } from "./species.js";
import type {
  PrimateAccessoryId,
  PrimateEarringId,
  PrimateEyeId,
  PrimateFaceDetailId,
  PrimateGlassesId,
  PrimateHeadwearId,
  PrimateMouthId,
  PrimateOutfitId,
  SpeciesColors,
} from "./types.js";

function singleEye(
  cx: number,
  cy: number,
  scale: number,
  kind: "normal" | "wide" | "sparkle",
): string {
  const rWhite = f((kind === "wide" ? 13 : 11) * scale);
  const rPupil = f((kind === "wide" ? 6.2 : kind === "sparkle" ? 8.2 : 6.4) * scale);
  const rShine = f((kind === "sparkle" ? 3.4 : 2.6) * scale);
  const extra =
    kind === "sparkle"
      ? `<circle cx="${f(cx + 3.6 * scale)}" cy="${f(cy + 3.4 * scale)}" r="${f(2.3 * scale)}" fill="#fff"/>`
      : "";
  return (
    `<circle cx="${cx}" cy="${cy}" r="${rWhite}" fill="#fff" stroke="${INK}" stroke-width="3.2"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${rPupil}" fill="${INK}"/>` +
    `<circle cx="${f(cx - 2.6 * scale)}" cy="${f(cy - 2.8 * scale)}" r="${rShine}" fill="#fff"/>` +
    extra
  );
}

function leftEyeX(scale: number): number {
  return scale > 1.1 ? 101 : 103;
}

const brimDepth: Partial<Record<PrimateHeadwearId, number>> = {
  bandana: 39,
  beanie: 24,
  cap: 23,
  crown: 18,
  explorer: 27,
  flower: 36,
  gradcap: 19,
  beret: 17,
  "party-hat": 16,
  wizard: 25,
};

export function fitForehead(
  eyes: PrimateEyeId,
  glasses: PrimateGlassesId,
  headwear: PrimateHeadwearId,
  { eyeY, eyeScale, hatY, browDrop = 0, compactBrowY, browRidgeTop }: SpeciesGeometry["anchors"],
) {
  const depth = brimDepth[headwear] ?? 0;
  const largeEyes = eyeScale > 1.1;
  const round = glasses === "round" || glasses === "monocle";
  const eyeClearance = largeEyes
    ? 26
    : round
      ? 22
      : glasses === "heart"
        ? 21
        : glasses === "none"
          ? 15
          : 20;
  if (eyes !== "curious" && eyes !== "fierce") {
    if (browRidgeTop !== undefined) {
      const ridgeDy = glasses === "none" ? 0 : round ? -7 : -4;
      const ridgeTop = browRidgeTop + ridgeDy;
      return {
        hatY: Math.min(hatY, eyeY - eyeClearance - depth, ridgeTop - depth - 2),
        ridgeDy,
      };
    }
    return { hatY: Math.min(hatY, eyeY - eyeClearance - depth), ridgeDy: 0 };
  }
  const browHeight = eyes === "curious" ? 7 : 4;
  if (compactBrowY !== undefined && glasses === "none") {
    return {
      top: compactBrowY,
      hatY: Math.min(hatY, compactBrowY - depth - browHeight),
      ridgeDy: 0,
    };
  }
  const lowest =
    eyeY - eyeClearance - (eyes === "curious" ? 6 : 7) + (glasses === "none" ? browDrop : 0);
  const top = Math.min(lowest, Math.max(lowest - 2, hatY + depth + browHeight));
  return { top, hatY: Math.min(hatY, top - depth - browHeight), ridgeDy: 0 };
}

// Keep the coat's hue, lifting dim highlights toward white even on custom coats.
function browHighlight(colors: SpeciesColors, surface: string, onFur: boolean): string {
  // Keep thin brows legible at icon size on very dark backgrounds.
  const minimum = Math.max(0.35, 3 * (hexLuminance(surface) + 0.05) - 0.05);
  if (onFur && hexLuminance(colors.faceShadow) >= minimum) return colors.faceShadow;
  let tint = colors.furLight;
  for (let i = 0; i < 2 && hexLuminance(tint) < minimum; i++) {
    tint = tint.replace(/[\da-f]{2}/gi, (channel) =>
      Math.round((Number.parseInt(channel, 16) + 255) / 2).toString(16),
    );
  }
  return tint;
}

export function renderBrows(
  eyes: PrimateEyeId,
  top: number | undefined,
  {
    eyeScale,
    browInset: inset = 0,
    compactBrowY,
    maskTop = 0,
    foreheadSurface = "fur",
    browOutline = true,
  }: SpeciesGeometry["anchors"],
  colors: SpeciesColors,
): string {
  if (top === undefined) return "";
  const left = leftEyeX(eyeScale);
  const right = 256 - left;
  // Frames can lift the centre of the brow above the mask hairline and onto the coat.
  const browMidY =
    top +
    (eyes === "fierce"
      ? compactBrowY !== undefined
        ? 2
        : 2.5
      : compactBrowY !== undefined
        ? 0.5
        : 1.5);
  const onFur = maskTop > 0 && browMidY < maskTop;
  const nearHairline = maskTop > 0 && top <= maskTop + 2;
  const furSurface = foreheadSurface === "accent" ? colors.accent : colors.fur;
  const surface = onFur ? furSurface : colors.face;
  const useLight = needsBrowHighlight(surface);
  const stroke = useLight ? browHighlight(colors, surface, onFur) : INK;
  const underStroke = useLight ? INK : onFur ? colors.furLight : colors.faceShadow;
  // Shorten the outer tips where the forehead curves away above large eyes.
  let path: string;
  if (compactBrowY !== undefined) {
    path =
      eyes === "fierce"
        ? `M96 ${top} q6 0 17 4.5 M160 ${top} q-6 0 -17 4.5`
        : `M95 ${top + 2} q9 -2 18 0 M143 ${top + 1} q9 -6 18 0`;
  } else {
    path =
      eyes === "fierce"
        ? `M${left - 11 + inset} ${top} q6 0 ${22 - inset} 6 M${right + 11 - inset} ${top} q-6 0 ${inset - 22} 6`
        : `M${left - 10 + inset} ${top + 4} q${10 - inset / 2} -2 ${20 - inset} 0 M${right - 10} ${top + 2} q${10 - inset / 2} -8 ${20 - inset} 0`;
  }
  const width = eyes === "fierce" ? 4.4 : 3.8;
  const outline =
    browOutline || nearHairline || useLight
      ? `<path d="${path}" stroke="${underStroke}" stroke-width="${width + 2}" opacity="0.65"/>`
      : "";
  return outline + `<path d="${path}" stroke="${stroke}" stroke-width="${width}"/>`;
}

export function renderEyes(
  eyes: PrimateEyeId,
  eyeY: number,
  scale: number,
  darkFace = false,
  eyelidFill = "#8c4a2f",
  animate = false,
  opaqueLenses = false,
): string {
  if (opaqueLenses && eyes !== "tears") return "";
  const lx = leftEyeX(scale);
  const rx = 256 - lx;
  const stroke = darkFace ? "#f8fafc" : INK;

  let markup: string;
  switch (eyes) {
    case "curious":
    case "bright":
      markup = `${singleEye(lx, eyeY, scale, "normal")}${singleEye(rx, eyeY, scale, "normal")}`;
      break;

    case "happy": {
      const peak = f(eyeY - 12 * scale);
      markup =
        `<path d="M${lx - 11} ${eyeY + 3} Q${lx} ${peak} ${lx + 11} ${eyeY + 3}" stroke="${stroke}" stroke-width="4.8"/>` +
        `<path d="M${rx - 11} ${eyeY + 3} Q${rx} ${peak} ${rx + 11} ${eyeY + 3}" stroke="${stroke}" stroke-width="4.8"/>`;
      break;
    }

    case "chill": {
      const rLid = f(12.2 * scale);
      const lidY = f(eyeY - 1.5);
      const lidArc = (cx: number) =>
        `<path d="M${f(cx - rLid)} ${lidY} A${rLid} ${rLid} 0 0 1 ${f(cx + rLid)} ${lidY} Z" fill="${eyelidFill}" stroke="${INK}" stroke-width="3.6"/>`;
      markup = `${singleEye(lx, eyeY + 1, scale, "normal")}${singleEye(rx, eyeY + 1, scale, "normal")}${lidArc(lx)}${lidArc(rx)}`;
      break;
    }

    case "wink":
      markup =
        singleEye(lx, eyeY, scale, "normal") +
        `<path d="M${rx - 11} ${eyeY + 2} Q${rx} ${f(eyeY - 10 * scale)} ${rx + 11} ${eyeY + 2}" stroke="${stroke}" stroke-width="4.8"/>`;
      break;

    case "fierce":
      markup =
        singleEye(lx, eyeY + 1, scale * 0.94, "normal") +
        singleEye(rx, eyeY + 1, scale * 0.94, "normal");
      break;

    case "starry": {
      const rOuter = f(12 * scale);
      const s8 = f(8 * scale);
      const s24 = f(2.4 * scale);
      const ringAttr = darkFace ? ' stroke="#f8fafc" stroke-width="2.2"' : "";
      const star = (cx: number) =>
        `<circle cx="${cx}" cy="${eyeY}" r="${rOuter}" fill="${INK}"${ringAttr}/>` +
        `<path d="M${cx} ${f(eyeY - s8)} L${f(cx + s24)} ${f(eyeY - s24)} L${f(cx + s8)} ${eyeY} L${f(cx + s24)} ${f(eyeY + s24)} L${cx} ${f(eyeY + s8)} L${f(cx - s24)} ${f(eyeY + s24)} L${f(cx - s8)} ${eyeY} L${f(cx - s24)} ${f(eyeY - s24)} Z" fill="#fde047"/>`;
      markup = `${star(lx)}${star(rx)}`;
      break;
    }

    case "sleepy": {
      const dip = f(eyeY + 10 * scale);
      markup =
        `<path d="M${lx - 11} ${eyeY - 1} Q${lx} ${dip} ${lx + 11} ${eyeY - 1}" stroke="${stroke}" stroke-width="4.6"/>` +
        `<path d="M${rx - 11} ${eyeY - 1} Q${rx} ${dip} ${rx + 11} ${eyeY - 1}" stroke="${stroke}" stroke-width="4.6"/>`;
      break;
    }

    case "wide":
      markup = `${singleEye(lx, eyeY, scale, "wide")}${singleEye(rx, eyeY, scale, "wide")}`;
      break;

    case "sparkle":
      markup = `${singleEye(lx, eyeY, scale, "sparkle")}${singleEye(rx, eyeY, scale, "sparkle")}`;
      break;

    case "heart": {
      const s = Math.min(scale, 1.15);
      const heartEye = (cx: number) =>
        `<path d="M${cx} ${f(eyeY + 11 * s)} C${f(cx - 14 * s)} ${f(eyeY + 3 * s)} ${f(cx - 15 * s)} ${f(eyeY - 11 * s)} ${f(cx - 5.5 * s)} ${f(eyeY - 11 * s)} C${f(cx - 1.5 * s)} ${f(eyeY - 11 * s)} ${cx} ${f(eyeY - 6.5 * s)} ${cx} ${f(eyeY - 5 * s)} C${cx} ${f(eyeY - 6.5 * s)} ${f(cx + 1.5 * s)} ${f(eyeY - 11 * s)} ${f(cx + 5.5 * s)} ${f(eyeY - 11 * s)} C${f(cx + 15 * s)} ${f(eyeY - 11 * s)} ${f(cx + 14 * s)} ${f(eyeY + 3 * s)} ${cx} ${f(eyeY + 11 * s)} Z" fill="#f43f5e" stroke="${INK}" stroke-width="2.8"/>` +
        `<circle cx="${f(cx - 4.5 * s)}" cy="${f(eyeY - 4.5 * s)}" r="${f(2.2 * s)}" fill="#fff" opacity="0.85"/>`;
      markup = `${heartEye(lx)}${heartEye(rx)}`;
      break;
    }

    case "dizzy": {
      const rWhite = f(11.8 * scale);
      const s = scale;
      const spiral = (cx: number) =>
        `<circle cx="${cx}" cy="${eyeY}" r="${rWhite}" fill="#fff" stroke="${INK}" stroke-width="3.2"/>` +
        `<path d="M${cx} ${eyeY} C${f(cx + 3 * s)} ${f(eyeY - 3 * s)} ${f(cx + 5.5 * s)} ${f(eyeY + 2 * s)} ${f(cx + 1 * s)} ${f(eyeY + 5 * s)} C${f(cx - 5 * s)} ${f(eyeY + 7 * s)} ${f(cx - 8 * s)} ${f(eyeY - 2 * s)} ${f(cx - 2 * s)} ${f(eyeY - 7 * s)} C${f(cx + 5 * s)} ${f(eyeY - 9 * s)} ${f(cx + 8.5 * s)} ${f(eyeY - 2 * s)} ${f(cx + 7.5 * s)} ${f(eyeY + 3 * s)}" stroke="${INK}" stroke-width="2.4"/>`;
      markup = `${spiral(lx)}${spiral(rx)}`;
      break;
    }

    case "side-eye": {
      const rWhite = f(11.2 * scale);
      const rPupil = f(5.6 * scale);
      const dx = f(4.2 * scale);
      const glance = (cx: number) =>
        `<circle cx="${cx}" cy="${eyeY}" r="${rWhite}" fill="#fff" stroke="${INK}" stroke-width="3.2"/>` +
        `<circle cx="${f(cx + dx)}" cy="${eyeY}" r="${rPupil}" fill="${INK}"/>` +
        `<circle cx="${f(cx + dx - 1.8 * scale)}" cy="${eyeY}" r="${f(2.1 * scale)}" fill="#fff"/>` +
        `<path d="M${f(cx - rWhite)} ${eyeY} a${rWhite} ${rWhite} 0 0 1 ${2 * rWhite} 0 q${-rWhite} ${f(-12 * scale)} ${-2 * rWhite} 0Z" fill="${eyelidFill}" stroke="${INK}" stroke-width="3.2"/>`;
      markup = `${glance(lx)}${glance(rx)}`;
      break;
    }

    case "tears": {
      const peak = f(eyeY - 10 * scale);
      markup =
        `<path d="M${lx - 11} ${eyeY + 2} Q${lx} ${peak} ${lx + 11} ${eyeY + 2}" stroke="${stroke}" stroke-width="4.6"/>` +
        `<path d="M${rx - 11} ${eyeY + 2} Q${rx} ${peak} ${rx + 11} ${eyeY + 2}" stroke="${stroke}" stroke-width="4.6"/>` +
        `<path d="M${lx - 12} ${eyeY + 4} C${lx - 18} ${eyeY + 8} ${lx - 20} ${eyeY + 15} ${lx - 14} ${eyeY + 16} C${lx - 10} ${eyeY + 17} ${lx - 8} ${eyeY + 12} ${lx - 12} ${eyeY + 4} Z" fill="#38bdf8" stroke="${INK}" stroke-width="2.4"/>` +
        `<path d="M${rx + 12} ${eyeY + 4} C${rx + 18} ${eyeY + 8} ${rx + 20} ${eyeY + 15} ${rx + 14} ${eyeY + 16} C${rx + 10} ${eyeY + 17} ${rx + 8} ${eyeY + 12} ${rx + 12} ${eyeY + 4} Z" fill="#38bdf8" stroke="${INK}" stroke-width="2.4"/>` +
        `<circle cx="${lx - 14}" cy="${eyeY + 11}" r="2" fill="#fff" opacity="0.85"/>` +
        `<circle cx="${rx + 14}" cy="${eyeY + 11}" r="2" fill="#fff" opacity="0.85"/>`;
      break;
    }
  }

  return animate && !opaqueLenses && eyes !== "happy" && eyes !== "sleepy" && eyes !== "tears"
    ? `<g class="pg-eyes" style="transform-origin:128px ${eyeY}px">${markup}</g>`
    : markup;
}

export function renderMouth(mouth: PrimateMouthId, y: number, darkFace = false): string {
  const stroke = darkFace ? "#f8fafc" : INK;

  switch (mouth) {
    case "smile":
      return `<path d="M111 ${y - 2} Q128 ${y + 13} 145 ${y - 2}" stroke="${stroke}" stroke-width="4.2"/>`;

    case "grin":
      return (
        `<path d="M108 ${y - 4} Q128 ${y + 18} 148 ${y - 4} Z" fill="#fff" stroke="${INK}" stroke-width="3.6"/>` +
        `<path d="M119 ${y + 1} L137 ${y + 1}" stroke="#cbd5e1" stroke-width="1.6"/>`
      );

    case "open":
      return (
        `<path d="M112 ${y - 5} C114 ${y + 15} 142 ${y + 15} 144 ${y - 5} Z" fill="#7f1d1d" stroke="${stroke}" stroke-width="3.6"/>` +
        `<path d="M120 ${y + 5} Q128 ${y - 1} 136 ${y + 5} Q128 ${y + 11} 120 ${y + 5}Z" fill="#fb7185"/>`
      );

    case "smirk":
      return `<path d="M114 ${y + 3} Q132 ${y + 6} 146 ${y - 6}" stroke="${stroke}" stroke-width="4.2"/>`;

    case "surprised":
      return `<ellipse cx="128" cy="${y + 2}" rx="7.5" ry="8.5" fill="#7f1d1d" stroke="${stroke}" stroke-width="3.6"/>`;

    case "whistle":
      return (
        `<circle cx="128" cy="${y + 2}" r="6" fill="#7f1d1d" stroke="${stroke}" stroke-width="3.4"/>` +
        `<path d="M142 ${y - 4} L150 ${y - 8} M144 ${y + 2} L152 ${y}" stroke="${stroke}" stroke-width="2.6"/>`
      );

    case "cheeky":
      return (
        `<path d="M112 ${y - 2} Q128 ${y + 11} 144 ${y - 2}" stroke="${stroke}" stroke-width="4.2"/>` +
        `<path d="M126 ${y + 5} C126 ${y + 14} 139 ${y + 14} 139 ${y + 2}" fill="#fb7185" stroke="${INK}" stroke-width="3"/>`
      );

    case "calm":
      return `<path d="M116 ${y + 2} Q128 ${y + 6} 140 ${y + 2}" stroke="${stroke}" stroke-width="4"/>`;

    case "fang":
      return (
        `<g transform="translate(128 ${y - 1})" stroke="${INK}">` +
        `<path d="M-19 -3 Q0 5 19 -3 Q14 9 0 9 Q-14 9 -19 -3Z" fill="#54202b" stroke-width="3"/>` +
        `<path d="M-6 7 Q0 3 6 7 Q0 9 -6 7Z" fill="#e58387" stroke="none"/>` +
        `<path d="M-15 -2 Q-14 6 -11 10 Q-7 7 -6 0 M15 -2 Q14 6 11 10 Q7 7 6 0" fill="#fff9ed" stroke-width="2"/>` +
        `<path d="M-19 -3 Q0 5 19 -3" stroke-width="3"/></g>`
      );

    case "kiss":
      return `<path d="M119 ${y + 1} Q124 ${y - 6} 128 ${y - 2} Q132 ${y - 6} 137 ${y + 1} Q128 ${y + 11} 119 ${y + 1}Z" stroke="${stroke}" stroke-width="3.6"/>`;

    case "bubblegum":
      return (
        `<g transform="translate(128 ${y})">` +
        `<path d="M-13 0 Q-6 5 2 1" stroke="${stroke}" stroke-width="4"/>` +
        `<circle cx="17" cy="6" r="16" fill="#f9a8d4" stroke="${INK}" stroke-width="3.2"/>` +
        `<path d="M4 10 Q20 18 31 3 A14 14 0 0 1 4 10" fill="#f472b6"/>` +
        `<path d="M8 2 Q10 -3 16 -4" stroke="#fff" stroke-width="3.6"/>` +
        `<circle cx="22" cy="-3" r="1.8" fill="#fff"/></g>`
      );

    case "cat-smile":
      return `<path d="M111 ${y} Q119 ${y + 10} 128 ${y + 1} Q137 ${y + 10} 145 ${y}" stroke="${stroke}" stroke-width="4.2"/>`;

    case "banana-bite":
      return (
        `<g transform="translate(128 ${y})">` +
        `<path d="M-16 -3 Q-3 13 10 -2 Z" fill="#541e26" stroke="${stroke}" stroke-width="3.5"/>` +
        `<g stroke="${INK}" stroke-width="3">` +
        `<path d="M-3 4 Q-1 -4 7 0 Q14 7 25 8 L19 20 Q5 16 -3 4Z" fill="#fff3c4"/>` +
        `<path d="M15 7 Q30 13 47 0 L51 4 Q39 27 15 19Z" fill="#fbbf24"/>` +
        `<path d="M16 8 Q6 10 8 26 Q14 19 20 18 Q24 29 37 25 Q25 18 26 9 Q21 6 16 8Z" fill="#fde047"/>` +
        `<path d="M46 1 L50 -5 L55 -1 L51 5Z" fill="#995226"/></g></g>`
      );

    case "yawn":
      return (
        `<ellipse cx="128" cy="${y + 2}" rx="10.5" ry="9" fill="#7f1d1d" stroke="${stroke}" stroke-width="3.4"/>` +
        `<path d="M123 ${y - 1} Q128 ${y + 1} 133 ${y - 1}" stroke="#fff" stroke-width="3"/>` +
        `<ellipse cx="128" cy="${y + 6}" rx="6" ry="2.8" fill="#fb7185"/>`
      );
  }
}

function contrastRatio(firstHex: string, secondHex: string): number {
  const l1 = hexLuminance(firstHex);
  const l2 = hexLuminance(secondHex);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function renderFaceDetail(
  detail: PrimateFaceDetailId | undefined,
  eyeY: number,
  cheekY: number,
  headRx = 58,
  faceRx = 45,
  darkFace = false,
  accentColor?: string,
  hasBandage = false,
  mouthProp = false,
  eyeScale = 1,
  cheekSurfaceHex?: string,
): string {
  if (!detail || detail === "none") return "";

  const cheekDx = Math.round(faceRx * 0.78) - Math.min(3, Math.max(0, cheekY - eyeY - 25) / 2);
  const lx = 128 - cheekDx;
  const rx = 128 + cheekDx;
  const narrow = faceRx < 40;
  const crowdedRight = hasBandage && mouthProp;

  switch (detail) {
    case "blush": {
      const blush = darkFace ? "#fda4af" : "#f43f5e";
      const hatch = darkFace ? "#fff1f2" : "#9f1239";
      const brx = narrow ? 8.5 : 11;
      const bry = narrow ? 5.2 : 6.5;
      return (
        `<ellipse cx="${lx}" cy="${cheekY}" rx="${brx}" ry="${bry}" fill="${blush}" opacity="0.55"/>` +
        `<ellipse cx="${rx}" cy="${cheekY}" rx="${brx}" ry="${bry}" fill="${blush}" opacity="0.55"/>` +
        `<path d="M${lx - 3} ${cheekY + 2} L${lx - 1} ${cheekY - 2} M${lx + 1} ${cheekY + 2} L${lx + 3} ${cheekY - 2} M${rx - 3} ${cheekY + 2} L${rx - 1} ${cheekY - 2} M${rx + 1} ${cheekY + 2} L${rx + 3} ${cheekY - 2}" stroke="${hatch}" stroke-width="2" opacity="0.85"/>`
      );
    }

    case "freckles": {
      const dotFill = darkFace ? "#fef3c7" : "#4c210e";
      return (
        `<g fill="${dotFill}" opacity="0.9">` +
        `<circle cx="${lx}" cy="${cheekY - 2}" r="1.7"/><circle cx="${lx + 6}" cy="${cheekY + 2}" r="1.6"/><circle cx="${lx - 4}" cy="${cheekY + 4}" r="1.5"/>` +
        `<circle cx="${rx}" cy="${cheekY - 2}" r="1.7"/><circle cx="${rx - 6}" cy="${cheekY + 2}" r="1.6"/><circle cx="${rx + 4}" cy="${cheekY + 4}" r="1.5"/>` +
        `</g>`
      );
    }

    case "scar": {
      const scarColor = darkFace ? "#ffe4e6" : "#881337";
      const start = lx + 9;
      const sy = crowdedRight ? Math.min(cheekY, eyeY + 22) : cheekY;
      const mirror = crowdedRight ? ' transform="translate(256 0) scale(-1 1)"' : "";
      return `<path d="M${start} ${sy - 7} l-12 15 m1 -8 l6 5 m-2 -10 l6 5" stroke="${scarColor}" stroke-width="2.8"${mirror}/>`;
    }

    case "star-sticker": {
      const fill = accentColor ?? "#fde047";
      const inset = narrow ? 2 : 4;
      const cx = hasBandage !== mouthProp ? lx + inset : rx - inset;
      const cy = crowdedRight ? Math.min(cheekY, eyeY + 24) : cheekY;
      return `<path d="M${cx} ${cy - 8.5} L${cx + 2.5} ${cy - 2.5} L${cx + 8.5} ${cy - 2} L${cx + 3.8} ${cy + 1.9} L${cx + 5.2} ${cy + 8} L${cx} ${cy + 4.7} L${cx - 5.2} ${cy + 8} L${cx - 3.8} ${cy + 1.9} L${cx - 8.5} ${cy - 2} L${cx - 2.5} ${cy - 2.5} Z" fill="${fill}" stroke="${INK}" stroke-width="2.2"/>`;
    }

    case "sweat-drop": {
      const minSx = eyeScale > 1.1 ? 186 : 176;
      const sx = Math.max(minSx, Math.min(188, 128 + headRx - 10));
      const sy = eyeScale > 1.1 ? eyeY - 26 : eyeY - 22;
      return (
        `<path d="M${sx} ${sy - 11} C${sx + 9} ${sy + 1} ${sx + 9} ${sy + 11} ${sx} ${sy + 11} C${sx - 9} ${sy + 11} ${sx - 9} ${sy + 1} ${sx} ${sy - 11} Z" fill="#38bdf8" stroke="${INK}" stroke-width="2.6"/>` +
        `<circle cx="${sx - 2.5}" cy="${sy + 3}" r="2" fill="#fff" opacity="0.85"/>`
      );
    }

    case "war-paint": {
      let defaultPaint = darkFace ? "#38bdf8" : "#ef4444";
      if (!accentColor && cheekSurfaceHex && contrastRatio(defaultPaint, cheekSurfaceHex) < 3) {
        defaultPaint = darkFace
          ? "#f8fafc"
          : contrastRatio("#1e293b", cheekSurfaceHex) >= 3
            ? "#1e293b"
            : "#f8fafc";
      }
      const paint = accentColor ?? defaultPaint;
      const half = narrow ? 6 : 8;
      return (
        `<path d="M${lx - half} ${cheekY - 2} L${lx + half} ${cheekY - 1} M${lx - half + 2} ${cheekY + 5} L${lx + half - 1} ${cheekY + 6}" stroke="${paint}" stroke-width="3.8"/>` +
        `<path d="M${rx + half} ${cheekY - 2} L${rx - half} ${cheekY - 1} M${rx + half - 2} ${cheekY + 5} L${rx - half + 1} ${cheekY + 6}" stroke="${paint}" stroke-width="3.8"/>`
      );
    }
  }
}

export function renderEarrings(
  earring: PrimateEarringId | undefined,
  earLobe: readonly [number, number] | undefined,
  accentColor?: string,
): string {
  if (!earring || earring === "none" || !earLobe) return "";

  const [dx, y] = earLobe;
  const lx = 128 - dx;
  const rx = 128 + dx;

  switch (earring) {
    case "gold-hoop": {
      const gold = accentColor ?? "#fbbf24";
      const hoop = (cx: number) =>
        `<circle cx="${cx}" cy="${y + 5}" r="7.5" stroke="${INK}" stroke-width="6.4"/>` +
        `<circle cx="${cx}" cy="${y + 5}" r="7.5" stroke="${gold}" stroke-width="3.2"/>`;
      return `${hoop(lx)}${hoop(rx)}`;
    }

    case "double-hoop": {
      const gold = accentColor ?? "#fbbf24";
      const pair = (cx: number, dir: number) =>
        `<circle cx="${cx}" cy="${y + 5}" r="7" stroke="${INK}" stroke-width="5.8"/>` +
        `<circle cx="${cx}" cy="${y + 5}" r="7" stroke="${gold}" stroke-width="2.8"/>` +
        `<circle cx="${cx + dir * 4}" cy="${y - 4}" r="4.5" stroke="${INK}" stroke-width="4.6"/>` +
        `<circle cx="${cx + dir * 4}" cy="${y - 4}" r="4.5" stroke="#fde047" stroke-width="2.2"/>`;
      return `${pair(lx, -1)}${pair(rx, 1)}`;
    }

    case "star-drop": {
      const fill = accentColor ?? "#fde047";
      const drop = (cx: number) =>
        `<circle cx="${cx}" cy="${y}" r="3" fill="#fbbf24" stroke="${INK}" stroke-width="2"/>` +
        `<path d="M${cx} ${y + 3} L${cx + 2.5} ${y + 9.5} L${cx + 8.5} ${y + 11.5} L${cx + 2.5} ${y + 13.5} L${cx} ${y + 20} L${cx - 2.5} ${y + 13.5} L${cx - 8.5} ${y + 11.5} L${cx - 2.5} ${y + 9.5} Z" fill="${fill}" stroke="${INK}" stroke-width="2.2"/>`;
      return `${drop(lx)}${drop(rx)}`;
    }

    case "pearl": {
      const pearl = (cx: number) =>
        `<circle cx="${cx}" cy="${y + 4}" r="6.2" fill="#f8fafc" stroke="${INK}" stroke-width="2.6"/>` +
        `<circle cx="${cx - 1.8}" cy="${y + 2}" r="2" fill="#fff"/>` +
        `<circle cx="${cx}" cy="${y - 1.5}" r="2.2" fill="#fbbf24" stroke="${INK}" stroke-width="1.4"/>`;
      return `${pearl(lx)}${pearl(rx)}`;
    }

    case "lightning": {
      const boltFill = accentColor ?? "#facc15";
      const bolt = (cx: number) =>
        `<path d="M${cx + 2} ${y - 2} L${cx - 7} ${y + 10} H${cx} L${cx - 4} ${y + 23} L${cx + 8} ${y + 8} H${cx + 1} Z" fill="${boltFill}" stroke="${INK}" stroke-width="2.6"/>`;
      return `${bolt(lx)}${bolt(rx)}`;
    }
  }
}

export function renderOutfit(
  outfit: PrimateOutfitId | undefined,
  wideShoulders = false,
  accentColor?: string,
  withMedal = false,
): string {
  if (!outfit || outfit === "none") return "";

  const torsoPath = wideShoulders
    ? "M36 260 C40 202 78 186 128 186 C178 186 216 202 220 260 Z"
    : "M48 260 C52 210 86 194 128 194 C170 194 204 210 208 260 Z";
  const neckY = wideShoulders ? 188 : 196;

  switch (outfit) {
    case "hoodie": {
      const body = accentColor ?? "#6366f1";
      return (
        `<path d="${torsoPath}" fill="${body}" stroke="${INK}" stroke-width="4.5"/>` +
        `<path d="M84 ${neckY + 4} Q128 ${neckY + 26} 172 ${neckY + 4} Q162 ${neckY + 34} 128 ${neckY + 34} Q94 ${neckY + 34} 84 ${neckY + 4} Z" fill="#000" opacity="0.18"/>` +
        `<path d="M128 ${neckY + 26} V260" stroke="${INK}" stroke-width="2.6" opacity="0.45"/>` +
        `<path d="M114 ${neckY + 24} V244 M142 ${neckY + 24} V244" stroke="#f8fafc" stroke-width="3.6"/>` +
        `<circle cx="114" cy="245" r="2.8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>` +
        `<circle cx="142" cy="245" r="2.8" fill="#f8fafc" stroke="${INK}" stroke-width="1.6"/>`
      );
    }

    case "tuxedo":
      return (
        `<path d="${torsoPath}" fill="#1e293b" stroke="${INK}" stroke-width="4.5"/>` +
        `<path d="M104 ${neckY + 2} L128 248 L152 ${neckY + 2} Z" fill="#fff" stroke="${INK}" stroke-width="3"/>` +
        `<path d="M100 ${neckY + 2} L92 226 L128 248 L108 ${neckY + 2} Z" fill="#334155" stroke="${INK}" stroke-width="3"/>` +
        `<path d="M156 ${neckY + 2} L164 226 L128 248 L148 ${neckY + 2} Z" fill="#334155" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="128" cy="226" r="2.6" fill="${INK}"/>` +
        `<circle cx="128" cy="240" r="2.6" fill="${INK}"/>`
      );

    case "hawaiian": {
      const shirt = accentColor ?? "#0ea5e9";
      return (
        `<path d="${torsoPath}" fill="${shirt}" stroke="${INK}" stroke-width="4.5"/>` +
        `<path d="M104 ${neckY + 2} L128 228 L152 ${neckY + 2}" stroke="${INK}" stroke-width="3.4"/>` +
        `<path d="M128 228 V260" stroke="${INK}" stroke-width="2.8"/>` +
        `<circle cx="88" cy="232" r="7" fill="#fde047" opacity="0.9"/><circle cx="88" cy="232" r="2.5" fill="#f97316"/>` +
        `<circle cx="166" cy="226" r="7" fill="#f472b6" opacity="0.9"/><circle cx="166" cy="226" r="2.5" fill="#fde047"/>` +
        `<circle cx="106" cy="248" r="5.5" fill="#4ade80" opacity="0.88"/>` +
        `<circle cx="152" cy="248" r="5.5" fill="#fde047" opacity="0.88"/>`
      );
    }

    case "sweater": {
      const knit = accentColor ?? "#d97706";
      const collar = `M95 ${neckY + 9} Q128 ${neckY + 24} 161 ${neckY + 9}`;
      return (
        `<path d="${torsoPath}" fill="${knit}" stroke="${INK}" stroke-width="4.5"/>` +
        `<path d="${collar}" stroke="#fef3c7" stroke-width="7"/>` +
        `<path d="${collar}" stroke="${INK}" stroke-width="2.6"/>` +
        `<path d="M62 232 L78 222 L94 232 L110 222 L128 232 L146 222 L162 232 L178 222 L194 232" stroke="#fef3c7" stroke-width="5.5"/>` +
        `<path d="M56 246 H200" stroke="#fff" stroke-width="3" opacity="0.38"/>`
      );
    }

    case "space-suit": {
      const stripe = accentColor ?? "#f97316";
      return (
        `<path d="${torsoPath}" fill="#f8fafc" stroke="${INK}" stroke-width="4.5"/>` +
        `<path d="M77 217 L91 260 M179 217 L165 260" stroke="${stripe}" stroke-width="9"/>` +
        `<ellipse cx="128" cy="${neckY + 8}" rx="42" ry="12" fill="#94a3b8" stroke="${INK}" stroke-width="3.6"/>` +
        `<rect x="104" y="226" width="48" height="24" rx="6" fill="#cbd5e1" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="116" cy="238" r="4" fill="#ef4444"/><circle cx="128" cy="238" r="4" fill="#38bdf8"/><circle cx="140" cy="238" r="4" fill="#22c55e"/>`
      );
    }

    case "jersey": {
      const team = accentColor ?? "#dc2626";
      const collar = `M101 ${neckY + 7} L128 ${neckY + 27} L155 ${neckY + 7}`;
      return (
        `<path d="${torsoPath}" fill="${team}" stroke="${INK}" stroke-width="4.5"/>` +
        (withMedal
          ? ""
          : `<path d="${collar}" stroke="#fff" stroke-width="6.5"/>` +
            `<path d="${collar}" stroke="${INK}" stroke-width="2.4"/>`) +
        `<path d="M70 225 L86 260 M186 225 L170 260" stroke="#fff" stroke-width="7" opacity="0.88"/>` +
        `<path d="M96 238 H160" stroke="#fff" stroke-width="5" opacity="0.85"/>`
      );
    }
  }
}

export function renderGlasses(
  glasses: PrimateGlassesId,
  eyeY: number,
  headRx = 58,
  eyeScale = 1,
  accentColor?: string,
  { darkSurface = false, tintOpacity = 0.35 } = {},
): string {
  if (glasses === "none") return "";

  const lx = 103;
  const rx = 256 - lx;
  // Gently expand frames for large-eyed species like Tarsier (eyeScale 1.32)
  const frameScale = eyeScale > 1.1 ? f(Math.min(1.22, 1 + (eyeScale - 1) * 0.65)) : 1;
  const templeSpan = frameScale > 1 ? Math.round(headRx / frameScale) : headRx;
  const templeLeft = Math.max(66, 128 - templeSpan);
  const templeRight = Math.min(190, 128 + templeSpan);

  let inner: string;
  switch (glasses) {
    case "round": {
      const frame = accentColor ?? (eyeScale > 1.1 ? "#0f766e" : "#f59e0b");
      const radius = eyeScale > 1.1 ? 23 : 18;
      const left = leftEyeX(eyeScale);
      const right = 256 - left;
      const rims = `<circle cx="${left}" cy="${eyeY}" r="${radius}"/><circle cx="${right}" cy="${eyeY}" r="${radius}"/>`;
      const edge = darkSurface ? "#f8fafc" : INK;
      const outline =
        isDarkColor(frame) === darkSurface
          ? `<g stroke="${edge}" stroke-width="6.8">${rims}</g>`
          : "";
      return (
        outline +
        `<g fill="#fff" fill-opacity="0.16" stroke="${frame}" stroke-width="4">${rims}</g>` +
        `<path d="M${left + radius} ${eyeY} Q128 ${eyeY - 4} ${right - radius} ${eyeY}" stroke="${frame}" stroke-width="4"/>` +
        `<path d="M${left - radius} ${eyeY} L${templeLeft} ${eyeY - 3} M${right + radius} ${eyeY} L${templeRight} ${eyeY - 3}" stroke="${frame}" stroke-width="3.6"/>`
      );
    }

    case "shades": {
      const rim = darkSurface ? "#cbd5e1" : INK;
      inner =
        `<rect x="82" y="${eyeY - 14}" width="40" height="27" rx="8" fill="#111827" stroke="${rim}" stroke-width="3.6"/>` +
        `<rect x="134" y="${eyeY - 14}" width="40" height="27" rx="8" fill="#111827" stroke="${rim}" stroke-width="3.6"/>` +
        `<path d="M122 ${eyeY - 3} L134 ${eyeY - 3} M82 ${eyeY - 5} L${templeLeft} ${eyeY - 7} M174 ${eyeY - 5} L${templeRight} ${eyeY - 7}" stroke="${rim}" stroke-width="4"/>` +
        `<path d="M90 ${eyeY - 8} L100 ${eyeY + 6} M142 ${eyeY - 8} L152 ${eyeY + 6}" stroke="#fff" stroke-width="3" opacity="0.35"/>`;
      break;
    }

    case "aviator": {
      const leftLens = `M82 ${eyeY - 11} H122 C122 ${eyeY + 12} 110 ${eyeY + 18} 98 ${eyeY + 16} C86 ${eyeY + 14} 82 ${eyeY + 4} 82 ${eyeY - 11} Z`;
      const rightLens = `M134 ${eyeY - 11} H174 C174 ${eyeY + 4} 170 ${eyeY + 14} 158 ${eyeY + 16} C146 ${eyeY + 18} 134 ${eyeY + 12} 134 ${eyeY - 11} Z`;
      const bridge = `M84 ${eyeY - 11} H172 M122 ${eyeY - 4} Q128 ${eyeY - 7} 134 ${eyeY - 4}`;
      const outline = darkSurface
        ? ""
        : `<path d="${leftLens}" stroke="${INK}" stroke-width="5.6"/><path d="${rightLens}" stroke="${INK}" stroke-width="5.6"/><path d="${bridge}" stroke="${INK}" stroke-width="5.6"/>`;
      inner =
        outline +
        `<path d="${leftLens}" fill="#0f766e" fill-opacity="${tintOpacity}" stroke="#eab308" stroke-width="3.6"/>` +
        `<path d="${rightLens}" fill="#0f766e" fill-opacity="${tintOpacity}" stroke="#eab308" stroke-width="3.6"/>` +
        `<path d="${bridge}" stroke="#eab308" stroke-width="3.6"/>`;
      break;
    }

    case "monocle": {
      const radius = eyeScale > 1.1 ? 23 : 19;
      const center = 256 - leftEyeX(eyeScale);
      const frame = accentColor ?? (eyeScale > 1.1 ? "#0f766e" : "#f59e0b");
      const anchor = 128 + Math.round(headRx * 0.7);
      const chain = `M${center + radius - 1} ${eyeY + 6} Q${center + radius + 12} ${eyeY + 30} ${anchor} ${eyeY + 44}`;
      const edge = darkSurface ? "#f8fafc" : INK;
      const outline =
        isDarkColor(frame) === darkSurface
          ? `<circle cx="${center}" cy="${eyeY}" r="${radius}" stroke="${edge}" stroke-width="6.4"/>`
          : "";
      return (
        outline +
        `<circle cx="${center}" cy="${eyeY}" r="${radius}" fill="#fef9c3" fill-opacity="0.22" stroke="${frame}" stroke-width="4"/>` +
        `<path d="${chain}" stroke="${INK}" stroke-width="4"/>` +
        `<path d="${chain}" stroke="${frame}" stroke-width="2.5" stroke-dasharray="3 3"/>` +
        `<circle cx="${anchor}" cy="${eyeY + 44}" r="3.2" fill="${frame}" stroke="${INK}" stroke-width="1.6"/>`
      );
    }

    case "visor": {
      const tint = accentColor ?? "#0284c7";
      inner =
        `<path d="M78 ${eyeY - 13} H178 C180 ${eyeY + 8} 166 ${eyeY + 15} 148 ${eyeY + 13} L128 ${eyeY + 7} L108 ${eyeY + 13} C90 ${eyeY + 15} 76 ${eyeY + 8} 78 ${eyeY - 13} Z" fill="${tint}" fill-opacity="${tintOpacity}" stroke="${INK}" stroke-width="3.6"/>` +
        `<path d="M90 ${eyeY - 9} H112 M144 ${eyeY - 9} H166" stroke="#fff" stroke-width="2.4" opacity="0.65"/>`;
      break;
    }

    case "heart": {
      const frame = accentColor ?? "#ec4899";
      const heartD = (cx: number) =>
        `M${cx} ${eyeY + 16} C${cx - 20} ${eyeY + 4} ${cx - 22} ${eyeY - 16} ${cx - 8} ${eyeY - 16} C${cx - 2} ${eyeY - 16} ${cx} ${eyeY - 10} ${cx} ${eyeY - 8} C${cx} ${eyeY - 10} ${cx + 2} ${eyeY - 16} ${cx + 8} ${eyeY - 16} C${cx + 22} ${eyeY - 16} ${cx + 20} ${eyeY + 4} ${cx} ${eyeY + 16} Z`;
      const edge = darkSurface ? "#f8fafc" : INK;
      const outline =
        isDarkColor(frame) === darkSurface
          ? `<path d="${heartD(lx)}" stroke="${edge}" stroke-width="6"/><path d="${heartD(rx)}" stroke="${edge}" stroke-width="6"/>`
          : "";
      inner =
        outline +
        `<path d="${heartD(lx)}" fill="${frame}" fill-opacity="0.34" stroke="${frame}" stroke-width="3.6"/>` +
        `<path d="${heartD(rx)}" fill="${frame}" fill-opacity="0.34" stroke="${frame}" stroke-width="3.6"/>` +
        `<path d="M${lx + 16} ${eyeY - 4} Q128 ${eyeY - 8} ${rx - 16} ${eyeY - 4} M${lx - 17} ${eyeY - 6} L${templeLeft} ${eyeY - 8} M${rx + 17} ${eyeY - 6} L${templeRight} ${eyeY - 8}" stroke="${frame}" stroke-width="3.4"/>`;
      break;
    }

    case "pixel": {
      const y0 = eyeY - 11;
      const rim = darkSurface ? "#cbd5e1" : INK;
      inner =
        `<path d="M76 ${y0} H180 V${y0 + 7} H172 V${y0 + 14} H165 V${y0 + 21} H141 V${y0 + 14} H134 V${y0 + 7} H122 V${y0 + 14} H115 V${y0 + 21} H91 V${y0 + 14} H84 V${y0 + 7} H76 Z" fill="#111827" stroke="${rim}" stroke-width="2.4" stroke-linejoin="miter"/>` +
        `<rect x="92" y="${y0 + 5}" width="7" height="5" fill="#fff" opacity="0.88"/>` +
        `<rect x="100" y="${y0 + 10}" width="7" height="5" fill="#fff" opacity="0.88"/>` +
        `<rect x="142" y="${y0 + 5}" width="7" height="5" fill="#fff" opacity="0.88"/>` +
        `<rect x="150" y="${y0 + 10}" width="7" height="5" fill="#fff" opacity="0.88"/>`;
      break;
    }
  }

  return frameScale === 1
    ? inner
    : `<g transform="translate(128 ${eyeY}) scale(${frameScale}) translate(-128 ${-eyeY})">${inner}</g>`;
}

function hatTransform(hatY: number, headRx: number, minDy = -12): string {
  const sx = f(Math.min(1.08, Math.max(0.86, headRx / 58)));
  const dy = Math.max(minDy, hatY - 60);
  if (sx === 1) {
    return dy === 0 ? "" : ` transform="translate(0 ${dy})"`;
  }
  return ` transform="translate(128 ${dy}) scale(${sx} 1) translate(-128 0)"`;
}

export function renderHeadwear(
  headwear: PrimateHeadwearId,
  hatY: number,
  headRx = 58,
  earX = 72,
  accentColor?: string,
  { animate = false, darkBackground = false, headphoneY = 128 } = {},
): string {
  switch (headwear) {
    case "none":
      return "";

    case "crown":
      return (
        `<g${hatTransform(hatY, headRx)}>` +
        `<path d="M88 68 L94 34 L112 52 L128 28 L144 52 L162 34 L168 68 Z" fill="#fbbf24" stroke="${INK}" stroke-width="4"/>` +
        `<rect x="88" y="64" width="80" height="12" rx="5" fill="#f59e0b" stroke="${INK}" stroke-width="3.6"/>` +
        `<circle cx="128" cy="52" r="5" fill="${accentColor ?? "#ef4444"}" stroke="${INK}" stroke-width="2"/>` +
        `<circle cx="105" cy="56" r="3.6" fill="#38bdf8"/>` +
        `<circle cx="151" cy="56" r="3.6" fill="#34d399"/>` +
        `</g>`
      );

    case "leaf":
      return (
        `<g transform="translate(0 ${hatY - 55})">` +
        `<path d="M128 66 C128 46 138 30 162 28 C160 52 146 66 128 66 Z" fill="#22c55e" stroke="${INK}" stroke-width="3.8"/>` +
        `<path d="M128 66 C122 50 110 38 94 40 C98 56 112 66 128 66 Z" fill="#4ade80" stroke="${INK}" stroke-width="3.8"/>` +
        `<path d="M128 66 L150 40" stroke="#15803d" stroke-width="2.6"/>` +
        `</g>`
      );

    case "explorer":
      return (
        `<g${hatTransform(hatY, headRx)}>` +
        `<ellipse cx="128" cy="70" rx="68" ry="15" fill="#d6b47c" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M84 68 C86 38 104 28 128 28 C152 28 170 38 172 68 Z" fill="#e5c896" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M84 60 Q128 70 172 60 L172 68 Q128 78 84 68 Z" fill="${accentColor ?? "#92400e"}" stroke="${INK}" stroke-width="3"/>` +
        `</g>`
      );

    case "beanie": {
      const main = accentColor ?? "#e11d48";
      const cuff = accentColor ?? "#fb7185";
      const pom = accentColor ?? "#f43f5e";
      return (
        `<g${hatTransform(hatY, headRx, -6)}>` +
        `<circle cx="128" cy="27" r="9.5" fill="${pom}" stroke="${INK}" stroke-width="3.6"/>` +
        `<path d="M76 74 C78 39 100 30 128 30 C156 30 178 39 180 74 Z" fill="${main}" stroke="${INK}" stroke-width="4"/>` +
        `<rect x="72" y="64" width="112" height="18" rx="8" fill="${cuff}" stroke="${INK}" stroke-width="3.8"/>` +
        `<path d="M92 66 V80 M110 66 V80 M128 66 V80 M146 66 V80 M164 66 V80" stroke="${INK}" stroke-width="2.2" opacity="0.32"/>` +
        `</g>`
      );
    }

    case "headphones": {
      const bandColor = accentColor ?? "#38bdf8";
      const cupColor = accentColor ?? "#0ea5e9";
      const bandLeft = 128 - earX + 4;
      const bandRight = 128 + earX - 4;
      const cupLeft = 128 - earX - 10;
      const cupRight = 128 + earX - 12;
      const archTop = Math.min(42, hatY - 14);
      const arch = `M${bandLeft} ${headphoneY} C${bandLeft - 2} ${archTop + 20} 88 ${archTop} 128 ${archTop} C168 ${archTop} ${bandRight + 2} ${archTop + 20} ${bandRight} ${headphoneY}`;
      return (
        `<path d="${arch}" stroke="${INK}" stroke-width="12"/>` +
        `<path d="${arch}" stroke="${bandColor}" stroke-width="6"/>` +
        `<rect x="${cupLeft}" y="${headphoneY - 22}" width="22" height="44" rx="10" fill="${cupColor}" stroke="${INK}" stroke-width="4"/>` +
        `<rect x="${cupRight}" y="${headphoneY - 22}" width="22" height="44" rx="10" fill="${cupColor}" stroke="${INK}" stroke-width="4"/>`
      );
    }

    case "bandana": {
      const band = accentColor ?? "#0d9488";
      const tail = accentColor ?? "#0f766e";
      const left = 128 - Math.max(44, headRx - 2);
      const right = 128 + Math.max(44, headRx - 2);
      return (
        `<g transform="translate(0 ${Math.min(0, hatY - 60)})">` +
        `<path d="M${left} 86 Q128 72 ${right} 86 L${right - 2} 100 Q128 86 ${left + 2} 100 Z" fill="${band}" stroke="${INK}" stroke-width="3.8"/>` +
        `<path d="M${right - 2} 88 L${right + 22} 82 L${right + 16} 98 L${right - 2} 96 Z" fill="${tail}" stroke="${INK}" stroke-width="3.2"/>` +
        `<circle cx="128" cy="86" r="6" fill="#fde047" stroke="${INK}" stroke-width="2.4"/>` +
        `</g>`
      );
    }

    case "gradcap":
      return (
        `<g${hatTransform(hatY, headRx)}>` +
        `<path d="M90 54 H166 V72 Q128 82 90 72 Z" fill="#1e293b" stroke="${INK}" stroke-width="3.8"/>` +
        `<polygon points="128,24 192,48 128,68 64,48" fill="#334155" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M128 48 L178 60 L182 86" stroke="${accentColor ?? "#fbbf24"}" stroke-width="3.6"/>` +
        `<circle cx="182" cy="88" r="5" fill="${accentColor ?? "#fbbf24"}" stroke="${INK}" stroke-width="2"/>` +
        `</g>`
      );

    case "flower": {
      const petal = accentColor ?? "#f472b6";
      const fx = Math.round(128 + headRx * 0.6 - Math.max(0, 60 - hatY) * 0.8);
      return (
        `<g transform="translate(${fx} ${hatY + 14})">` +
        `<circle cx="0" cy="-12" r="10" fill="${petal}" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="11" cy="-4" r="10" fill="${petal}" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="7" cy="10" r="10" fill="${petal}" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="-7" cy="10" r="10" fill="${petal}" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="-11" cy="-4" r="10" fill="${petal}" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="0" cy="0" r="7" fill="#fde047" stroke="${INK}" stroke-width="2.6"/>` +
        `</g>`
      );
    }

    case "halo": {
      const ring = hatY <= 56 ? 'cy="34" ry="9"' : 'cy="36" ry="11"';
      const haloInner =
        `<ellipse cx="128" rx="46" ${ring} stroke="${darkBackground ? "#92400e" : "#713f12"}" stroke-width="${darkBackground ? 9 : 11}"/>` +
        `<ellipse cx="128" rx="46" ${ring} stroke="#facc15" stroke-width="7.5"/>` +
        `<ellipse cx="128" rx="46" ${ring} stroke="#fef08a" stroke-width="2.5"/>`;
      return (
        `<g${hatTransform(hatY, headRx)}>` +
        (animate ? `<g class="pg-halo">${haloInner}</g>` : haloInner) +
        `</g>`
      );
    }

    case "cap": {
      const crown = accentColor ?? "#2563eb";
      return (
        `<g${hatTransform(hatY, headRx, -6)}>` +
        `<path d="M74 72 C76 38 100 28 128 28 C156 28 180 38 182 72 Z" fill="${crown}" stroke="${INK}" stroke-width="4"/>` +
        `<circle cx="128" cy="27" r="4.5" fill="${crown}" stroke="${INK}" stroke-width="2.6"/>` +
        `<path d="M72 70 Q128 60 198 76 Q170 86 118 80 Q86 78 72 70 Z" fill="${crown}" stroke="${INK}" stroke-width="3.8"/>` +
        `<path d="M128 28 Q112 46 108 66 M128 28 Q144 46 148 66" stroke="#fff" stroke-width="2" opacity="0.28"/>` +
        `</g>`
      );
    }

    case "beret": {
      const fill = accentColor ?? "#be123c";
      return (
        `<g${hatTransform(hatY, headRx, -6)}>` +
        `<path d="M126 30 Q130 20 138 22" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M68 68 C64 42 96 28 134 30 C172 32 192 50 184 70 Q128 80 68 68 Z" fill="${fill}" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M80 68 Q128 78 176 68" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M90 48 Q128 38 164 48" stroke="#fff" stroke-width="3.5" opacity="0.22"/>` +
        `</g>`
      );
    }

    case "wizard": {
      const robe = accentColor ?? "#4f46e5";
      return (
        `<g${hatTransform(hatY, headRx, -7)}>` +
        `<ellipse cx="128" cy="70" rx="68" ry="13" fill="${robe}" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M86 68 L122 18 C126 14 132 15 134 20 L170 68 Z" fill="${robe}" stroke="${INK}" stroke-width="4"/>` +
        `<path d="M88 60 Q128 70 168 60 L170 68 Q128 78 86 68 Z" fill="#fbbf24" stroke="${INK}" stroke-width="3"/>` +
        `<circle cx="128" cy="44" r="5" fill="#fde047"/>` +
        `<circle cx="114" cy="54" r="2.6" fill="#fef08a"/>` +
        `<circle cx="144" cy="52" r="2.6" fill="#fef08a"/>` +
        `</g>`
      );
    }

    case "party-hat": {
      const cone = accentColor ?? "#ec4899";
      const outline = "M90 70 L128 18 L166 70 Q128 78 90 70 Z";
      return (
        `<g${hatTransform(hatY, headRx, -4)}>` +
        `<path d="${outline}" fill="${cone}"/>` +
        `<path d="M104 52 Q128 58 152 52" stroke="#fde047" stroke-width="5"/>` +
        `<path d="M114 38 Q128 42 142 38" stroke="#38bdf8" stroke-width="4.5"/>` +
        `<path d="${outline}" stroke="${INK}" stroke-width="4"/>` +
        `<circle cx="128" cy="18" r="7" fill="#fde047" stroke="${INK}" stroke-width="3.2"/>` +
        `</g>`
      );
    }
  }
}

export function renderMedalRibbon(accentColor: string | undefined, longRuff: boolean): string {
  const ribbon = accentColor ?? "#2563eb";
  const path = longRuff
    ? "M90 195 Q94 214 128 237 Q162 214 166 195"
    : "M120 165 C115 190 88 204 128 237 C168 204 141 190 136 165";
  return (
    `<path d="${path}" stroke="${isDarkColor(ribbon) ? "#f8fafc" : INK}" stroke-width="10"/>` +
    `<path d="${path}" stroke="${ribbon}" stroke-width="6"/>`
  );
}

export function renderAccessory(
  accessory: PrimateAccessoryId,
  accentColor?: string,
  cheekY = 148,
  left = false,
  faceRx = 45,
): string {
  switch (accessory) {
    case "none":
      return "";

    case "bowtie": {
      const bow = accentColor ?? "#ef4444";
      return (
        `<path d="M128 212 L100 198 V226 Z" fill="${bow}" stroke="${INK}" stroke-width="3.6"/>` +
        `<path d="M128 212 L156 198 V226 Z" fill="${bow}" stroke="${INK}" stroke-width="3.6"/>` +
        `<circle cx="128" cy="212" r="8" fill="${accentColor ? "#fff" : "#fca5a5"}" stroke="${INK}" stroke-width="3.4"/>`
      );
    }

    case "scarf": {
      const main = accentColor ?? "#0d9488";
      const tail = accentColor ?? "#14b8a6";
      return (
        `<path d="M84 198 Q128 216 172 198 L178 218 Q128 236 78 218 Z" fill="${main}" stroke="${INK}" stroke-width="3.8"/>` +
        `<path d="M144 214 L164 210 L170 248 L148 248 Z" fill="${tail}" stroke="${INK}" stroke-width="3.6"/>` +
        `<path d="M98 208 Q128 220 158 208" stroke="#fff" stroke-width="3" opacity="0.55"/>`
      );
    }

    case "banana-pin":
      return (
        `<g transform="translate(164 220) rotate(-16)">` +
        `<path d="M-15 3 C-7 16 15 11 16 -9 L11 -10 Q4 2 -15 3 Z" fill="#fde047" stroke="${INK}" stroke-width="3.4"/>` +
        `<path d="M13 -9 L15 -14" stroke="#78350f" stroke-width="3.2"/>` +
        `</g>`
      );

    case "collar":
      return (
        `<g transform="translate(0 5)"><circle cx="128" cy="232" r="13" fill="#fbbf24" stroke="${INK}" stroke-width="3.6"/>` +
        `<path d="M128 224 L130.5 229.5 L136 230.2 L132 234 L133 239.5 L128 236.8 L123 239.5 L124 234 L120 230.2 L125.5 229.5 Z" fill="#fef08a"/></g>`
      );

    case "bandaid": {
      const dx = Math.min(36, Math.round(faceRx * 0.8));
      return (
        `<g transform="translate(${left ? 128 - dx : 128 + dx} ${cheekY}) rotate(${left ? 16 : -16})">` +
        `<rect x="-13" y="-6" width="26" height="12" rx="5" fill="#fde68a" stroke="${INK}" stroke-width="2.6"/>` +
        `<rect x="-4" y="-5" width="8" height="10" fill="#f59e0b" opacity="0.45"/>` +
        `<circle cx="-8" cy="-1.5" r="1" fill="#92400e"/>` +
        `<circle cx="-8" cy="1.5" r="1" fill="#92400e"/>` +
        `<circle cx="8" cy="-1.5" r="1" fill="#92400e"/>` +
        `<circle cx="8" cy="1.5" r="1" fill="#92400e"/>` +
        `</g>`
      );
    }

    case "gold-chain":
      return (
        `<path d="M88 200 Q128 242 168 200" stroke="${INK}" stroke-width="11"/>` +
        `<path d="M88 200 Q128 242 168 200" stroke="#f59e0b" stroke-width="6.5" stroke-dasharray="7 5"/>` +
        `<path d="M88 200 Q128 242 168 200" stroke="#fde047" stroke-width="3" stroke-dasharray="3 9"/>` +
        `<circle cx="128" cy="226" r="9" fill="#fbbf24" stroke="${INK}" stroke-width="3"/>`
      );

    case "lei": {
      const pink = accentColor ?? "#f472b6";
      const flower = (cx: number, cy: number, fill: string) =>
        `<g transform="translate(${cx} ${cy})"><path d="M-4 -5 C-4 -12 4 -12 4 -5 C11 -7 13 2 6 3 C11 9 3 13 0 7 C-3 13 -11 9 -6 3 C-13 2 -11 -7 -4 -5Z" fill="${fill}" stroke="${INK}" stroke-width="2.3"/><circle r="2.8" fill="#fff7ed" stroke="${INK}" stroke-width="1.4"/></g>`;
      return (
        `<path d="M92 206 Q128 230 164 206" stroke="${INK}" stroke-width="9"/>` +
        `<path d="M92 206 Q128 230 164 206" stroke="#16a34a" stroke-width="5"/>` +
        flower(92, 206, pink) +
        flower(109, 215, "#fde047") +
        flower(128, 218, pink) +
        flower(147, 215, "#34d399") +
        flower(164, 206, "#fde047")
      );
    }
  }
}
