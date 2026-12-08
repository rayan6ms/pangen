import type {
  PrimateAccessoryId,
  PrimateEarringId,
  PrimateEyeId,
  PrimateFaceDetailId,
  PrimateGlassesId,
  PrimateHeadwearId,
  PrimateMouthId,
  PrimateOutfitId,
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
  { id: "heart", labelEn: "Heart Eyes", labelPt: "Apaixonado" },
  { id: "dizzy", labelEn: "Dizzy", labelPt: "Tonto" },
  { id: "side-eye", labelEn: "Side-Eye", labelPt: "De Olho" },
  { id: "tears", labelEn: "Joy Tears", labelPt: "Rindo Muito" },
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
  { id: "bubblegum", labelEn: "Bubblegum", labelPt: "Chiclete" },
  { id: "cat-smile", labelEn: "Playful :3", labelPt: "Gatinho" },
  { id: "banana-bite", labelEn: "Banana Bite", labelPt: "Mordendo Banana" },
  { id: "yawn", labelEn: "Big Yawn", labelPt: "Bocejo" },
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

export const PRIMATE_OUTFIT_OPTIONS: readonly FeatureMeta<PrimateOutfitId>[] = [
  { id: "none", labelEn: "None", labelPt: "Nenhum" },
  { id: "hoodie", labelEn: "Hoodie", labelPt: "Moletom" },
  { id: "tuxedo", labelEn: "Tuxedo", labelPt: "Smoking" },
  { id: "hawaiian", labelEn: "Tropical Shirt", labelPt: "Camisa Tropical" },
  { id: "sweater", labelEn: "Knit Sweater", labelPt: "Suéter" },
  { id: "space-suit", labelEn: "Space Suit", labelPt: "Traje Espacial" },
  { id: "jersey", labelEn: "Team Jersey", labelPt: "Camisa Esportiva" },
];

export const PRIMATE_EARRING_OPTIONS: readonly FeatureMeta<PrimateEarringId>[] = [
  { id: "none", labelEn: "None", labelPt: "Nenhum" },
  { id: "gold-hoop", labelEn: "Gold Hoop", labelPt: "Argola Dourada" },
  { id: "double-hoop", labelEn: "Double Hoops", labelPt: "Argolas Duplas" },
  { id: "star-drop", labelEn: "Star Drop", labelPt: "Estrela" },
  { id: "pearl", labelEn: "Pearl Stud", labelPt: "Pérola" },
  { id: "lightning", labelEn: "Lightning Bolt", labelPt: "Raio" },
];

export const PRIMATE_FACE_DETAIL_OPTIONS: readonly FeatureMeta<PrimateFaceDetailId>[] = [
  { id: "none", labelEn: "None", labelPt: "Nenhum" },
  { id: "blush", labelEn: "Rosy Blush", labelPt: "Bochechas" },
  { id: "freckles", labelEn: "Freckles", labelPt: "Sardas" },
  { id: "scar", labelEn: "Hero Scar", labelPt: "Cicatriz" },
  { id: "star-sticker", labelEn: "Star Sticker", labelPt: "Adesivo Estrela" },
  { id: "sweat-drop", labelEn: "Sweat Drop", labelPt: "Gotinha" },
  { id: "war-paint", labelEn: "Tribal Stripes", labelPt: "Pintura Facial" },
];
