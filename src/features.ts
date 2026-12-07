import { INK } from "./species.js";
import type {
  PrimateAccessoryId,
  PrimateEyeId,
  PrimateGlassesId,
  PrimateHeadwearId,
  PrimateMouthId,
} from "./types.js";

export type FeatureMeta<T extends string> = {
  id: T;
  labelEn: string;
  labelPt: string;
};

export const PRIMATE_EYE_OPTIONS: readonly FeatureMeta<PrimateEyeId>[] = [
  { id: "bright", labelEn: "Bright", labelPt: "Curioso" },
  { id: "happy", labelEn: "Happy", labelPt: "Feliz" },
  { id: "chill", labelEn: "Chill", labelPt: "Tranquilo" },
  { id: "wink", labelEn: "Wink", labelPt: "Piscada" },
  { id: "curious", labelEn: "Raised Brow", labelPt: "Desconfiado" },
  { id: "fierce", labelEn: "Fierce", labelPt: "Feroz" },
  { id: "starry", labelEn: "Starry", labelPt: "Estrelado" },
  { id: "sleepy", labelEn: "Sleepy", labelPt: "Sonolento" },
  { id: "wide", labelEn: "Wide-Eyed", labelPt: "Arregalado" },
  { id: "sparkle", labelEn: "Sparkle", labelPt: "Brilhante" },
];

export const PRIMATE_MOUTH_OPTIONS: readonly FeatureMeta<PrimateMouthId>[] = [
  { id: "smile", labelEn: "Smile", labelPt: "Sorriso" },
  { id: "grin", labelEn: "Big Grin", labelPt: "Sorrisão" },
  { id: "open", labelEn: "Cheerful", labelPt: "Animado" },
  { id: "smirk", labelEn: "Smirk", labelPt: "Maroto" },
  { id: "surprised", labelEn: "Surprised", labelPt: "Surpreso" },
  { id: "whistle", labelEn: "Whistle", labelPt: "Assobio" },
  { id: "cheeky", labelEn: "Cheeky", labelPt: "Travesso" },
  { id: "calm", labelEn: "Calm", labelPt: "Zen" },
  { id: "fang", labelEn: "Fangs", labelPt: "Presinhas" },
  { id: "kiss", labelEn: "Playful", labelPt: "Beijinho" },
];

export const PRIMATE_HEADWEAR_OPTIONS: readonly FeatureMeta<PrimateHeadwearId>[] = [
  { id: "none", labelEn: "None", labelPt: "Nenhum" },
  { id: "crown", labelEn: "Crown", labelPt: "Coroa" },
  { id: "leaf", labelEn: "Jungle Leaf", labelPt: "Folha" },
  { id: "explorer", labelEn: "Safari Hat", labelPt: "Chapéu" },
  { id: "beanie", labelEn: "Beanie", labelPt: "Gorro" },
  { id: "headphones", labelEn: "Headphones", labelPt: "Fones" },
  { id: "bandana", labelEn: "Headband", labelPt: "Faixa" },
  { id: "gradcap", labelEn: "Scholar", labelPt: "Capelo" },
  { id: "flower", labelEn: "Hibiscus", labelPt: "Flor" },
  { id: "halo", labelEn: "Golden Halo", labelPt: "Auréola" },
];

export const PRIMATE_GLASSES_OPTIONS: readonly FeatureMeta<PrimateGlassesId>[] = [
  { id: "none", labelEn: "None", labelPt: "Nenhum" },
  { id: "round", labelEn: "Round", labelPt: "Redondo" },
  { id: "shades", labelEn: "Shades", labelPt: "Escuros" },
  { id: "aviator", labelEn: "Aviator", labelPt: "Aviador" },
  { id: "monocle", labelEn: "Monocle", labelPt: "Monóculo" },
  { id: "visor", labelEn: "Cyber Visor", labelPt: "Visor" },
];

export const PRIMATE_ACCESSORY_OPTIONS: readonly FeatureMeta<PrimateAccessoryId>[] = [
  { id: "none", labelEn: "None", labelPt: "Nenhum" },
  { id: "bowtie", labelEn: "Bowtie", labelPt: "Gravata" },
  { id: "scarf", labelEn: "Scarf", labelPt: "Cachecol" },
  { id: "banana-pin", labelEn: "Banana Pin", labelPt: "Broche Banana" },
  { id: "collar", labelEn: "Medal", labelPt: "Medalha" },
  { id: "bandaid", labelEn: "Cheek Patch", labelPt: "Curativo" },
];

function singleEye(
  cx: number,
  cy: number,
  scale: number,
  kind: "normal" | "wide" | "sparkle",
): string {
  const rWhite = (kind === "wide" ? 13 : 11) * scale;
  const rPupil = (kind === "wide" ? 6.2 : 6.4) * scale;
  const rShine = 2.6 * scale;
  const extra =
    kind === "sparkle"
      ? `<circle cx="${(cx + 3.2 * scale).toFixed(1)}" cy="${(cy + 3 * scale).toFixed(1)}" r="${(1.5 * scale).toFixed(1)}" fill="#ffffff"/>`
      : "";
  return `
    <circle cx="${cx}" cy="${cy}" r="${rWhite.toFixed(1)}" fill="#ffffff" stroke="${INK}" stroke-width="3.2"/>
    <circle cx="${cx}" cy="${cy}" r="${rPupil.toFixed(1)}" fill="${INK}"/>
    <circle cx="${(cx - 2.6 * scale).toFixed(1)}" cy="${(cy - 2.8 * scale).toFixed(1)}" r="${rShine.toFixed(1)}" fill="#ffffff"/>
    ${extra}
  `;
}

export function renderEyes(
  eyes: PrimateEyeId,
  eyeY: number,
  scale: number,
  darkFace = false,
  eyelidFill = "#8c4a2f",
): string {
  const lx = 103;
  const rx = 153;
  const stroke = darkFace ? "#f8fafc" : INK;
  const browY = eyeY - 19 * Math.min(scale, 1.12);

  switch (eyes) {
    case "bright":
      return `${singleEye(lx, eyeY, scale, "normal")}${singleEye(rx, eyeY, scale, "normal")}`;

    case "happy":
      return `<path d="M${lx - 11} ${eyeY + 3} Q${lx} ${eyeY - 12 * scale} ${lx + 11} ${eyeY + 3}" fill="none" stroke="${stroke}" stroke-width="4.8" stroke-linecap="round"/><path d="M${rx - 11} ${eyeY + 3} Q${rx} ${eyeY - 12 * scale} ${rx + 11} ${eyeY + 3}" fill="none" stroke="${stroke}" stroke-width="4.8" stroke-linecap="round"/>`;

    case "chill": {
      const rLid = 12.2 * scale;
      const lidY = eyeY - 1.5;
      const lidArc = (cx: number) =>
        `<path d="M${(cx - rLid).toFixed(1)} ${lidY.toFixed(1)} A${rLid.toFixed(1)} ${rLid.toFixed(1)} 0 0 1 ${(cx + rLid).toFixed(1)} ${lidY.toFixed(1)} Z" fill="${eyelidFill}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
      return `${singleEye(lx, eyeY + 1, scale, "normal")}${singleEye(rx, eyeY + 1, scale, "normal")}${lidArc(lx)}${lidArc(rx)}`;
    }

    case "wink":
      return `
        ${singleEye(lx, eyeY, scale, "normal")}
        <path d="M${rx - 11} ${eyeY + 2} Q${rx} ${eyeY - 10 * scale} ${rx + 11} ${eyeY + 2}" fill="none" stroke="${stroke}" stroke-width="4.8" stroke-linecap="round"/>
      `;

    case "curious":
      return `
        ${singleEye(lx, eyeY, scale, "normal")}
        ${singleEye(rx, eyeY, scale, "normal")}
        <path d="M${lx - 10} ${browY + 4} Q${lx} ${browY + 2} ${lx + 10} ${browY + 4}" fill="none" stroke="${stroke}" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M${rx - 10} ${browY + 2} Q${rx} ${browY - 8} ${rx + 10} ${browY}" fill="none" stroke="${stroke}" stroke-width="3.8" stroke-linecap="round"/>
      `;

    case "fierce":
      return `
        ${singleEye(lx, eyeY + 1, scale * 0.94, "normal")}
        ${singleEye(rx, eyeY + 1, scale * 0.94, "normal")}
        <path d="M${lx - 12} ${browY} L${lx + 12} ${browY + 8}" fill="none" stroke="${stroke}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M${rx + 12} ${browY} L${rx - 12} ${browY + 8}" fill="none" stroke="${stroke}" stroke-width="4.4" stroke-linecap="round"/>
      `;

    case "starry":
      return `
        <circle cx="${lx}" cy="${eyeY}" r="${(12 * scale).toFixed(1)}" fill="${INK}"/>
        <path d="M${lx} ${eyeY - 8 * scale} L${lx + 2.4 * scale} ${eyeY - 2.4 * scale} L${lx + 8 * scale} ${eyeY} L${lx + 2.4 * scale} ${eyeY + 2.4 * scale} L${lx} ${eyeY + 8 * scale} L${lx - 2.4 * scale} ${eyeY + 2.4 * scale} L${lx - 8 * scale} ${eyeY} L${lx - 2.4 * scale} ${eyeY - 2.4 * scale} Z" fill="#fde047"/>
        <circle cx="${rx}" cy="${eyeY}" r="${(12 * scale).toFixed(1)}" fill="${INK}"/>
        <path d="M${rx} ${eyeY - 8 * scale} L${rx + 2.4 * scale} ${eyeY - 2.4 * scale} L${rx + 8 * scale} ${eyeY} L${rx + 2.4 * scale} ${eyeY + 2.4 * scale} L${rx} ${eyeY + 8 * scale} L${rx - 2.4 * scale} ${eyeY + 2.4 * scale} L${rx - 8 * scale} ${eyeY} L${rx - 2.4 * scale} ${eyeY - 2.4 * scale} Z" fill="#fde047"/>
      `;

    case "sleepy":
      return `
        <path d="M${lx - 11} ${eyeY - 1} Q${lx} ${eyeY + 10 * scale} ${lx + 11} ${eyeY - 1}" fill="none" stroke="${stroke}" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M${rx - 11} ${eyeY - 1} Q${rx} ${eyeY + 10 * scale} ${rx + 11} ${eyeY - 1}" fill="none" stroke="${stroke}" stroke-width="4.6" stroke-linecap="round"/>
      `;

    case "wide":
      return `
        ${singleEye(lx, eyeY, scale, "wide")}
        ${singleEye(rx, eyeY, scale, "wide")}
      `;

    case "sparkle":
      return `
        ${singleEye(lx, eyeY, scale, "sparkle")}
        ${singleEye(rx, eyeY, scale, "sparkle")}
      `;
  }
}

export function renderMouth(mouth: PrimateMouthId, y: number, darkFace = false): string {
  const stroke = darkFace ? "#f8fafc" : INK;

  switch (mouth) {
    case "smile":
      return `<path d="M111 ${y - 2} Q128 ${y + 13} 145 ${y - 2}" fill="none" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round"/>`;

    case "grin":
      return `
        <path d="M108 ${y - 4} Q128 ${y + 18} 148 ${y - 4} Z" fill="#ffffff" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M114 ${y + 2} L142 ${y + 2}" stroke="#cbd5e1" stroke-width="1.6"/>
      `;

    case "open":
      return `
        <path d="M111 ${y - 4} Q128 ${y + 18} 145 ${y - 4} Z" fill="#7f1d1d" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
        <ellipse cx="128" cy="${y + 7}" rx="9" ry="4.5" fill="#fb7185"/>
      `;

    case "smirk":
      return `<path d="M114 ${y + 3} Q132 ${y + 6} 146 ${y - 6}" fill="none" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round"/>`;

    case "surprised":
      return `<ellipse cx="128" cy="${y + 3}" rx="8.5" ry="10.5" fill="#7f1d1d" stroke="${INK}" stroke-width="3.6"/>`;

    case "whistle":
      return `
        <circle cx="128" cy="${y + 2}" r="6" fill="#7f1d1d" stroke="${INK}" stroke-width="3.4"/>
        <path d="M142 ${y - 4} L150 ${y - 8} M144 ${y + 2} L152 ${y}" stroke="${stroke}" stroke-width="2.6" stroke-linecap="round"/>
      `;

    case "cheeky":
      return `
        <path d="M112 ${y - 2} Q128 ${y + 11} 144 ${y - 2}" fill="none" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M126 ${y + 5} C126 ${y + 14} 139 ${y + 14} 139 ${y + 2}" fill="#fb7185" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      `;

    case "calm":
      return `<path d="M116 ${y + 2} Q128 ${y + 6} 140 ${y + 2}" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/>`;

    case "fang":
      return `
        <path d="M110 ${y - 2} Q128 ${y + 11} 146 ${y - 2}" fill="none" stroke="${stroke}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M115 ${y + 1} L118 ${y + 9} L122 ${y + 3} Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M141 ${y + 1} L138 ${y + 9} L134 ${y + 3} Z" fill="#ffffff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      `;

    case "kiss":
      return `<path d="M120 ${y - 2} C124 ${y - 6} 131 ${y - 4} 131 ${y + 1} C131 ${y + 6} 124 ${y + 8} 120 ${y + 4} M122 ${y + 1} L130 ${y + 1}" fill="none" stroke="${stroke}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
}

export function renderGlasses(glasses: PrimateGlassesId, eyeY: number, headRx = 58): string {
  const lx = 103;
  const rx = 153;
  const templeLeft = Math.max(66, 128 - headRx);
  const templeRight = Math.min(190, 128 + headRx);

  switch (glasses) {
    case "none":
      return "";

    case "round":
      return `
        <circle cx="${lx}" cy="${eyeY}" r="18" fill="#ffffff" fill-opacity="0.16" stroke="#f59e0b" stroke-width="4"/>
        <circle cx="${rx}" cy="${eyeY}" r="18" fill="#ffffff" fill-opacity="0.16" stroke="#f59e0b" stroke-width="4"/>
        <path d="M${lx + 18} ${eyeY} Q128 ${eyeY - 4} ${rx - 18} ${eyeY}" fill="none" stroke="#f59e0b" stroke-width="4"/>
        <path d="M${lx - 18} ${eyeY} L${templeLeft} ${eyeY - 3} M${rx + 18} ${eyeY} L${templeRight} ${eyeY - 3}" stroke="#f59e0b" stroke-width="3.6" stroke-linecap="round"/>
      `;

    case "shades":
      return `
        <rect x="82" y="${eyeY - 14}" width="40" height="27" rx="8" fill="#111827" stroke="${INK}" stroke-width="3.6"/>
        <rect x="134" y="${eyeY - 14}" width="40" height="27" rx="8" fill="#111827" stroke="${INK}" stroke-width="3.6"/>
        <path d="M122 ${eyeY - 3} L134 ${eyeY - 3} M82 ${eyeY - 5} L${templeLeft} ${eyeY - 7} M174 ${eyeY - 5} L${templeRight} ${eyeY - 7}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <path d="M90 ${eyeY - 8} L100 ${eyeY + 6} M142 ${eyeY - 8} L152 ${eyeY + 6}" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
      `;

    case "aviator":
      return `
        <path d="M82 ${eyeY - 11} H122 C122 ${eyeY + 12} 110 ${eyeY + 18} 98 ${eyeY + 16} C86 ${eyeY + 14} 82 ${eyeY + 4} 82 ${eyeY - 11} Z" fill="#0f766e" fill-opacity="0.72" stroke="#eab308" stroke-width="3.6"/>
        <path d="M134 ${eyeY - 11} H174 C174 ${eyeY + 4} 170 ${eyeY + 14} 158 ${eyeY + 16} C146 ${eyeY + 18} 134 ${eyeY + 12} 134 ${eyeY - 11} Z" fill="#0f766e" fill-opacity="0.72" stroke="#eab308" stroke-width="3.6"/>
        <path d="M84 ${eyeY - 11} H172 M122 ${eyeY - 4} Q128 ${eyeY - 7} 134 ${eyeY - 4}" fill="none" stroke="#eab308" stroke-width="3.6" stroke-linecap="round"/>
      `;

    case "monocle":
      return `
        <circle cx="${rx}" cy="${eyeY}" r="19" fill="#fef9c3" fill-opacity="0.22" stroke="#f59e0b" stroke-width="4"/>
        <path d="M${rx + 18} ${eyeY + 6} Q${rx + 28} ${eyeY + 34} ${rx + 16} ${eyeY + 64}" fill="none" stroke="#f59e0b" stroke-width="2.6" stroke-dasharray="4 3" stroke-linecap="round"/>
      `;

    case "visor":
      return `
        <path d="M78 ${eyeY - 13} H178 C180 ${eyeY + 8} 166 ${eyeY + 15} 148 ${eyeY + 13} L128 ${eyeY + 7} L108 ${eyeY + 13} C90 ${eyeY + 15} 76 ${eyeY + 8} 78 ${eyeY - 13} Z" fill="#0284c7" fill-opacity="0.82" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M88 ${eyeY - 5} L168 ${eyeY - 5}" stroke="#7dd3fc" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>
      `;
  }
}

export function renderHeadwear(
  headwear: PrimateHeadwearId,
  hatY: number,
  headRx = 58,
  earX = 72,
): string {
  switch (headwear) {
    case "none":
      return "";

    case "crown":
      return `
        <g transform="translate(0 ${hatY - 60})">
          <path d="M88 68 L94 34 L112 52 L128 28 L144 52 L162 34 L168 68 Z" fill="#fbbf24" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <rect x="88" y="64" width="80" height="12" rx="5" fill="#f59e0b" stroke="${INK}" stroke-width="3.6"/>
          <circle cx="128" cy="52" r="5" fill="#ef4444" stroke="${INK}" stroke-width="2"/>
          <circle cx="105" cy="56" r="3.6" fill="#38bdf8"/>
          <circle cx="151" cy="56" r="3.6" fill="#34d399"/>
        </g>
      `;

    case "leaf":
      return `
        <g transform="translate(0 ${hatY - 60})">
          <path d="M128 66 C128 46 138 30 162 28 C160 52 146 66 128 66 Z" fill="#22c55e" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M128 66 C122 50 110 38 94 40 C98 56 112 66 128 66 Z" fill="#4ade80" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M128 66 L150 40" stroke="#15803d" stroke-width="2.6" stroke-linecap="round"/>
        </g>
      `;

    case "explorer":
      return `
        <g transform="translate(0 ${hatY - 60})">
          <ellipse cx="128" cy="70" rx="68" ry="15" fill="#d6b47c" stroke="${INK}" stroke-width="4"/>
          <path d="M84 68 C86 38 104 28 128 28 C152 28 170 38 172 68 Z" fill="#e5c896" stroke="${INK}" stroke-width="4"/>
          <path d="M84 60 Q128 70 172 60 L172 68 Q128 78 84 68 Z" fill="#92400e" stroke="${INK}" stroke-width="3"/>
        </g>
      `;

    case "beanie":
      return `
        <g transform="translate(0 ${hatY - 60})">
          <circle cx="128" cy="24" r="11" fill="#f43f5e" stroke="${INK}" stroke-width="3.8"/>
          <path d="M76 74 C78 38 100 28 128 28 C156 28 178 38 180 74 Z" fill="#e11d48" stroke="${INK}" stroke-width="4"/>
          <rect x="72" y="64" width="112" height="18" rx="8" fill="#fb7185" stroke="${INK}" stroke-width="3.8"/>
          <path d="M92 66 V80 M110 66 V80 M128 66 V80 M146 66 V80 M164 66 V80" stroke="#9f1239" stroke-width="2.4" stroke-linecap="round"/>
        </g>
      `;

    case "headphones": {
      const bandLeft = 128 - earX + 4;
      const bandRight = 128 + earX - 4;
      const cupLeft = 128 - earX - 10;
      const cupRight = 128 + earX - 12;
      const archTop = Math.min(42, hatY - 14);
      return `
        <path d="M${bandLeft} 126 C${bandLeft - 2} ${archTop + 20} 88 ${archTop} 128 ${archTop} C168 ${archTop} ${bandRight + 2} ${archTop + 20} ${bandRight} 126" fill="none" stroke="#38bdf8" stroke-width="10" stroke-linecap="round"/>
        <path d="M${bandLeft} 126 C${bandLeft - 2} ${archTop + 20} 88 ${archTop} 128 ${archTop} C168 ${archTop} ${bandRight + 2} ${archTop + 20} ${bandRight} 126" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
        <rect x="${cupLeft}" y="106" width="22" height="44" rx="10" fill="#0ea5e9" stroke="${INK}" stroke-width="4"/>
        <rect x="${cupRight}" y="106" width="22" height="44" rx="10" fill="#0ea5e9" stroke="${INK}" stroke-width="4"/>
      `;
    }

    case "bandana": {
      const left = 128 - Math.max(44, headRx - 2);
      const right = 128 + Math.max(44, headRx - 2);
      return `
        <g transform="translate(0 ${hatY - 60})">
          <path d="M${left} 86 Q128 72 ${right} 86 L${right - 2} 100 Q128 86 ${left + 2} 100 Z" fill="#0d9488" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M${right - 2} 88 L${right + 22} 82 L${right + 16} 98 L${right - 2} 96 Z" fill="#0f766e" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <circle cx="128" cy="86" r="6" fill="#fde047" stroke="${INK}" stroke-width="2.4"/>
        </g>
      `;
    }

    case "gradcap":
      return `
        <g transform="translate(0 ${hatY - 60})">
          <path d="M90 54 H166 V72 Q128 82 90 72 Z" fill="#1e293b" stroke="${INK}" stroke-width="3.8"/>
          <polygon points="128,24 192,48 128,68 64,48" fill="#334155" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M128 48 L178 60 L182 86" fill="none" stroke="#fbbf24" stroke-width="3.6" stroke-linecap="round"/>
          <circle cx="182" cy="88" r="5" fill="#fbbf24" stroke="${INK}" stroke-width="2"/>
        </g>
      `;

    case "flower": {
      const fx = Math.round(128 + headRx * 0.6);
      return `
        <g transform="translate(${fx} ${hatY + 14})">
          <circle cx="0" cy="-12" r="10" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
          <circle cx="11" cy="-4" r="10" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
          <circle cx="7" cy="10" r="10" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
          <circle cx="-7" cy="10" r="10" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
          <circle cx="-11" cy="-4" r="10" fill="#f472b6" stroke="${INK}" stroke-width="3"/>
          <circle cx="0" cy="0" r="7" fill="#fde047" stroke="${INK}" stroke-width="2.6"/>
        </g>
      `;
    }

    case "halo":
      return `
        <g transform="translate(0 ${hatY - 60})">
          <ellipse cx="128" cy="36" rx="46" ry="11" fill="none" stroke="#facc15" stroke-width="7.5"/>
          <ellipse cx="128" cy="36" rx="46" ry="11" fill="none" stroke="#fef08a" stroke-width="2.5"/>
        </g>
      `;
  }
}

export function renderAccessory(accessory: PrimateAccessoryId): string {
  switch (accessory) {
    case "none":
      return "";

    case "bowtie":
      return `
        <path d="M128 212 L100 198 V226 Z" fill="#ef4444" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M128 212 L156 198 V226 Z" fill="#ef4444" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
        <circle cx="128" cy="212" r="8" fill="#fca5a5" stroke="${INK}" stroke-width="3.4"/>
      `;

    case "scarf":
      return `
        <path d="M84 198 Q128 216 172 198 L178 218 Q128 236 78 218 Z" fill="#0d9488" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M144 214 L164 210 L170 248 L148 248 Z" fill="#14b8a6" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M98 208 Q128 220 158 208" fill="none" stroke="#99f6e4" stroke-width="3" stroke-linecap="round"/>
      `;

    case "banana-pin":
      return `
        <g transform="translate(158 218) rotate(-18)">
          <path d="M-14 6 C-4 14 14 8 18 -10 C8 0 -4 2 -14 6 Z" fill="#fde047" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M16 -9 L20 -13" stroke="#78350f" stroke-width="3.2" stroke-linecap="round"/>
        </g>
      `;

    case "collar":
      return `
        <path d="M98 200 L128 228 L158 200" fill="none" stroke="#2563eb" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="128" cy="232" r="13" fill="#fbbf24" stroke="${INK}" stroke-width="3.6"/>
        <path d="M128 224 L130.5 229.5 L136 230.2 L132 234 L133 239.5 L128 236.8 L123 239.5 L124 234 L120 230.2 L125.5 229.5 Z" fill="#fef08a"/>
      `;

    case "bandaid":
      return `
        <g transform="translate(158 148) rotate(-16)">
          <rect x="-13" y="-6" width="26" height="12" rx="5" fill="#fde68a" stroke="${INK}" stroke-width="2.6"/>
          <rect x="-4" y="-5" width="8" height="10" fill="#f59e0b" opacity="0.45"/>
          <circle cx="-8" cy="-1.5" r="1" fill="#92400e"/>
          <circle cx="-8" cy="1.5" r="1" fill="#92400e"/>
          <circle cx="8" cy="-1.5" r="1" fill="#92400e"/>
          <circle cx="8" cy="1.5" r="1" fill="#92400e"/>
        </g>
      `;
  }
}
