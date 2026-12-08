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
  { id: "cap", labelEn: "Baseball Cap", labelPt: "Boné" },
  { id: "beret", labelEn: "Beret", labelPt: "Boina" },
  { id: "wizard", labelEn: "Wizard Hat", labelPt: "Chapéu Mago" },
  { id: "party-hat", labelEn: "Party Hat", labelPt: "Chapéu Festa" },
];

export const PRIMATE_GLASSES_OPTIONS: readonly FeatureMeta<PrimateGlassesId>[] = [
  { id: "none", labelEn: "None", labelPt: "Nenhum" },
  { id: "round", labelEn: "Round", labelPt: "Redondo" },
  { id: "shades", labelEn: "Shades", labelPt: "Escuros" },
  { id: "aviator", labelEn: "Aviator", labelPt: "Aviador" },
  { id: "monocle", labelEn: "Monocle", labelPt: "Monóculo" },
  { id: "visor", labelEn: "Cyber Visor", labelPt: "Visor" },
  { id: "heart", labelEn: "Heart Frames", labelPt: "Coração" },
  { id: "pixel", labelEn: "8-Bit Shades", labelPt: "Pixel" },
];

export const PRIMATE_ACCESSORY_OPTIONS: readonly FeatureMeta<PrimateAccessoryId>[] = [
  { id: "none", labelEn: "None", labelPt: "Nenhum" },
  { id: "bowtie", labelEn: "Bowtie", labelPt: "Gravata" },
  { id: "scarf", labelEn: "Scarf", labelPt: "Cachecol" },
  { id: "banana-pin", labelEn: "Banana Pin", labelPt: "Broche Banana" },
  { id: "collar", labelEn: "Medal", labelPt: "Medalha" },
  { id: "bandaid", labelEn: "Cheek Patch", labelPt: "Curativo" },
  { id: "gold-chain", labelEn: "Gold Chain", labelPt: "Corrente" },
  { id: "lei", labelEn: "Tropical Lei", labelPt: "Colar Floral" },
];
