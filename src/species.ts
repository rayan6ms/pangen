import type { PrimateSpeciesId, PrimateSpeciesMeta, SpeciesColors } from "./types.js";

export const INK = "#1c171a";

export type SpeciesGeometry = {
  /** Back layer behind ears/head (manes, flanges, ruffs, collars, shoulders). */
  back: string;
  /** Ears layer. */
  ears: string;
  /** Main cranium + face mask + species-specific markings. */
  head: string;
  /** Nose / snout drawn between eyes and mouth. */
  nose: string;
  /** Foreground details drawn above face mask (bangs, mustache, brow ridge, tufts). */
  front: string;
  /** Anchor adjustments so universal eyes, mouths, headwear, glasses never collide. */
  anchors: {
    eyeY: number;
    eyeScale: number;
    mouthY: number;
    hatY: number;
    /** Approximate half-width of the upper cranium/face for glasses temples, bandana, and flower placement. */
    headRx?: number;
    /** Horizontal distance from center (128) to ear outer edge for headphones placement. */
    earX?: number;
    /** Optional species eye-patch/halo behind universal eyes (e.g. tarsier golden iris ring). */
    eyeBack?: string;
    /** Which color token sits behind the eyes (used to compute WCAG contrast + chill eyelid fill). */
    eyeSurface?: "face" | "accent";
    /** Which color token sits behind the mouth (used to compute WCAG contrast). */
    mouthSurface?: "face" | "accent";
  };
};

export const PRIMATE_SPECIES_LIST: readonly PrimateSpeciesMeta[] = [
  {
    id: "gorilla",
    labelEn: "Gorilla",
    labelPt: "Gorila",
    group: "great-ape",
    natural: {
      fur: "#2f333b",
      furDark: "#1c1f25",
      furLight: "#94a3b8",
      face: "#464c57",
      faceShadow: "#353a43",
      earInner: "#5b6270",
      accent: "#cbd5e1",
      accentAlt: "#64748b",
      nose: "#262a31",
      mane: "#475569",
    },
  },
  {
    id: "orangutan",
    labelEn: "Orangutan",
    labelPt: "Orangotango",
    group: "great-ape",
    natural: {
      fur: "#c24d1f",
      furDark: "#8f3312",
      furLight: "#ea733c",
      face: "#8c4a2f",
      faceShadow: "#6d3620",
      earInner: "#b45e3e",
      accent: "#f28b50",
      accentAlt: "#632e1a",
      nose: "#552716",
      mane: "#b04118",
    },
  },
  {
    id: "chimpanzee",
    labelEn: "Chimpanzee",
    labelPt: "Chimpanzé",
    group: "great-ape",
    natural: {
      fur: "#332a27",
      furDark: "#1f1917",
      furLight: "#574842",
      face: "#dfa97e",
      faceShadow: "#c48a5f",
      earInner: "#e7b28e",
      accent: "#f3c7a4",
      accentAlt: "#6b554b",
      nose: "#8d5b3e",
      mane: "#29211f",
    },
  },
  {
    id: "bonobo",
    labelEn: "Bonobo",
    labelPt: "Bonobo",
    group: "great-ape",
    natural: {
      fur: "#252229",
      furDark: "#16131a",
      furLight: "#4c4554",
      face: "#4b4148",
      faceShadow: "#372f35",
      earInner: "#6d5b64",
      accent: "#d97b84",
      accentAlt: "#3b3440",
      nose: "#2a2328",
      mane: "#201d24",
    },
  },
  {
    id: "mandrill",
    labelEn: "Mandrill",
    labelPt: "Mandril",
    group: "old-world",
    natural: {
      fur: "#4a4b38",
      furDark: "#2d2e22",
      furLight: "#797a5c",
      face: "#5a5c47",
      faceShadow: "#404233",
      earInner: "#7f7962",
      accent: "#2563eb",
      accentAlt: "#ef4444",
      nose: "#dc2626",
      mane: "#eab308",
    },
  },
  {
    id: "proboscis",
    labelEn: "Proboscis",
    labelPt: "Macaco-Narigudo",
    group: "old-world",
    natural: {
      fur: "#b85c2e",
      furDark: "#823c1b",
      furLight: "#dc8252",
      face: "#f0b492",
      faceShadow: "#d9926d",
      earInner: "#e7a27d",
      accent: "#f5c4a7",
      accentAlt: "#9c4a21",
      nose: "#e89f79",
      mane: "#e8dcc8",
    },
  },
  {
    id: "macaque",
    labelEn: "Snow Macaque",
    labelPt: "Macaco-Japonês",
    group: "old-world",
    natural: {
      fur: "#d6cec2",
      furDark: "#a69c8e",
      furLight: "#f4f1eb",
      face: "#e87878",
      faceShadow: "#cf5d5d",
      earInner: "#df8b8b",
      accent: "#f8fafc",
      accentAlt: "#b8aea0",
      nose: "#bd4b4b",
      mane: "#efebe4",
    },
  },
  {
    id: "baboon",
    labelEn: "Baboon",
    labelPt: "Babuíno",
    group: "old-world",
    natural: {
      fur: "#9c8b70",
      furDark: "#6e5f49",
      furLight: "#c8ba9f",
      face: "#d49b82",
      faceShadow: "#b57a62",
      earInner: "#bf8872",
      accent: "#dfd4be",
      accentAlt: "#78674f",
      nose: "#8a5646",
      mane: "#b5a68c",
    },
  },
  {
    id: "gibbon",
    labelEn: "Gibbon",
    labelPt: "Gibão",
    group: "great-ape",
    natural: {
      fur: "#2e2b29",
      furDark: "#1a1817",
      furLight: "#544f4b",
      face: "#3a3634",
      faceShadow: "#282524",
      earInner: "#4e4946",
      accent: "#f5f3ef",
      accentAlt: "#d6d3cd",
      nose: "#201d1c",
      mane: "#f5f3ef",
    },
  },
  {
    id: "colobus",
    labelEn: "Colobus",
    labelPt: "Colobo",
    group: "old-world",
    natural: {
      fur: "#23252a",
      furDark: "#131418",
      furLight: "#474b54",
      face: "#3d3f47",
      faceShadow: "#2b2d33",
      earInner: "#535661",
      accent: "#ffffff",
      accentAlt: "#e2e8f0",
      nose: "#1e2024",
      mane: "#f8fafc",
    },
  },
  {
    id: "golden-tamarin",
    labelEn: "Golden Tamarin",
    labelPt: "Mico-Leão-Dourado",
    group: "new-world",
    natural: {
      fur: "#f59e0b",
      furDark: "#b45309",
      furLight: "#fcd34d",
      face: "#574036",
      faceShadow: "#3d2c25",
      earInner: "#785749",
      accent: "#fbbf24",
      accentAlt: "#d97706",
      nose: "#36251f",
      mane: "#f59e0b",
    },
  },
  {
    id: "emperor-tamarin",
    labelEn: "Emperor Tamarin",
    labelPt: "Sagui-Imperador",
    group: "new-world",
    natural: {
      fur: "#574b45",
      furDark: "#362e2a",
      furLight: "#87766d",
      face: "#463c38",
      faceShadow: "#302825",
      earInner: "#7d685e",
      accent: "#ffffff",
      accentAlt: "#b45309",
      nose: "#2c2421",
      mane: "#78655a",
    },
  },
  {
    id: "capuchin",
    labelEn: "Capuchin",
    labelPt: "Macaco-Prego",
    group: "new-world",
    natural: {
      fur: "#5c3b28",
      furDark: "#3b2316",
      furLight: "#85583d",
      face: "#f3d6b8",
      faceShadow: "#dcba96",
      earInner: "#e6be98",
      accent: "#3f2618",
      accentAlt: "#a67554",
      nose: "#8c5f45",
      mane: "#4a2e1f",
    },
  },
  {
    id: "marmoset",
    labelEn: "Marmoset",
    labelPt: "Sagui",
    group: "new-world",
    natural: {
      fur: "#7a6d62",
      furDark: "#4f463e",
      furLight: "#a6988b",
      face: "#c9ae97",
      faceShadow: "#ad9079",
      earInner: "#d9b9a0",
      accent: "#f8fafc",
      accentAlt: "#e2e8f0",
      nose: "#735847",
      mane: "#f8fafc",
    },
  },
  {
    id: "howler",
    labelEn: "Howler",
    labelPt: "Bugio",
    group: "new-world",
    natural: {
      fur: "#9a3412",
      furDark: "#69200a",
      furLight: "#c2552d",
      face: "#43312b",
      faceShadow: "#2e201c",
      earInner: "#6e473b",
      accent: "#b45309",
      accentAlt: "#7c2d12",
      nose: "#261a16",
      mane: "#7c2d12",
    },
  },
  {
    id: "uakari",
    labelEn: "Bald Uakari",
    labelPt: "Uacari-Branco",
    group: "new-world",
    natural: {
      fur: "#e14141",
      furDark: "#b32424",
      furLight: "#f47272",
      face: "#eb4d4d",
      faceShadow: "#c93232",
      earInner: "#d63b3b",
      accent: "#f5efe2",
      accentAlt: "#e2d7c2",
      nose: "#9e1f1f",
      mane: "#f5efe2",
    },
  },
  {
    id: "squirrel-monkey",
    labelEn: "Squirrel Monkey",
    labelPt: "Macaco-de-Cheiro",
    group: "new-world",
    natural: {
      fur: "#8b7d3b",
      furDark: "#5e5425",
      furLight: "#bfb060",
      face: "#f7f5ef",
      faceShadow: "#dedad0",
      earInner: "#e6dec8",
      accent: "#292624",
      accentAlt: "#d97706",
      nose: "#1f1d1b",
      mane: "#a39349",
    },
  },
  {
    id: "spider-monkey",
    labelEn: "Spider Monkey",
    labelPt: "Macaco-Aranha",
    group: "new-world",
    natural: {
      fur: "#2e2724",
      furDark: "#1a1513",
      furLight: "#574a44",
      face: "#4c3e38",
      faceShadow: "#362b26",
      earInner: "#6b574e",
      accent: "#e2c4aa",
      accentAlt: "#3d332f",
      nose: "#261e1b",
      mane: "#26201d",
    },
  },
  {
    id: "lemur",
    labelEn: "Ring-Tailed Lemur",
    labelPt: "Lêmure",
    group: "prosimian",
    natural: {
      fur: "#8c939e",
      furDark: "#5c626d",
      furLight: "#c4cad4",
      face: "#f8fafc",
      faceShadow: "#e2e8f0",
      earInner: "#cbd5e1",
      accent: "#24272e",
      accentAlt: "#475569",
      nose: "#1c1f24",
      mane: "#cbd5e1",
    },
  },
  {
    id: "tarsier",
    labelEn: "Tarsier",
    labelPt: "Társio",
    group: "prosimian",
    natural: {
      fur: "#967b63",
      furDark: "#695340",
      furLight: "#c4aa91",
      face: "#baa088",
      faceShadow: "#997f68",
      earInner: "#dfb3a4",
      accent: "#f59e0b",
      accentAlt: "#fde68a",
      nose: "#c9857d",
      mane: "#856b54",
    },
  },
] as const;

export const PRIMATE_SPECIES_MAP: Record<PrimateSpeciesId, PrimateSpeciesMeta> = Object.fromEntries(
  PRIMATE_SPECIES_LIST.map((item) => [item.id, item]),
) as Record<PrimateSpeciesId, PrimateSpeciesMeta>;

function standardShoulders(fill: string, highlight: string): string {
  return `
    <path d="M50 260 C54 210 86 194 128 194 C170 194 202 210 206 260 Z" fill="${fill}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
    <path d="M96 204 Q128 220 160 204 Q152 238 128 242 Q104 238 96 204 Z" fill="${highlight}" opacity="0.42"/>
    <ellipse cx="128" cy="197" rx="44" ry="12" fill="#000000" opacity="0.16"/>
  `;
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
  return `
    <ellipse cx="${lx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${outer}" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="${lx + 2}" cy="${cy + 1}" rx="${(rx * 0.56).toFixed(1)}" ry="${(ry * 0.56).toFixed(1)}" fill="${inner}"/>
    <path d="M${(lx - rx * 0.12).toFixed(1)} ${(cy - ry * 0.24).toFixed(1)} Q${(lx + rx * 0.24).toFixed(1)} ${cy} ${(lx - rx * 0.05).toFixed(1)} ${(cy + ry * 0.26).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity="0.32"/>
    <ellipse cx="${rxPos}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${outer}" stroke="${INK}" stroke-width="4.5"/>
    <ellipse cx="${rxPos - 2}" cy="${cy + 1}" rx="${(rx * 0.56).toFixed(1)}" ry="${(ry * 0.56).toFixed(1)}" fill="${inner}"/>
    <path d="M${(rxPos + rx * 0.12).toFixed(1)} ${(cy - ry * 0.24).toFixed(1)} Q${(rxPos - rx * 0.24).toFixed(1)} ${cy} ${(rxPos + rx * 0.05).toFixed(1)} ${(cy + ry * 0.26).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" opacity="0.32"/>
  `;
}

function classicPrimateMask(face: string, shadow: string): string {
  return `
    <path d="M84 114 C84 94 102 86 116 94 C122 97 125 101 128 101 C131 101 134 97 140 94 C154 86 172 94 172 114 C172 126 168 134 171 146 C175 164 158 184 128 184 C98 184 81 164 85 146 C88 134 84 126 84 114 Z" fill="${face}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M90 152 C96 172 112 181 128 181 C144 181 160 172 166 152 C156 164 142 169 128 169 C114 169 100 164 90 152 Z" fill="${shadow}" opacity="0.36"/>
    <ellipse cx="97" cy="144" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.22"/>
    <ellipse cx="159" cy="144" rx="7.5" ry="4.5" fill="#fb7185" opacity="0.22"/>
  `;
}

function crownSheen(y = 74): string {
  return `<path d="M96 ${y + 10} Q128 ${y - 6} 160 ${y + 10}" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" opacity="0.16"/>`;
}

function standardNostrils(noseColor: string, width = 18, y = 143): string {
  return `
    <ellipse cx="128" cy="${y}" rx="${width}" ry="9" fill="${noseColor}" opacity="0.28"/>
    <ellipse cx="${128 - width * 0.42}" cy="${y}" rx="4.2" ry="3.2" fill="${INK}" transform="rotate(-14 ${128 - width * 0.42} ${y})"/>
    <ellipse cx="${128 + width * 0.42}" cy="${y}" rx="4.2" ry="3.2" fill="${INK}" transform="rotate(14 ${128 + width * 0.42} ${y})"/>
  `;
}

export function buildSpeciesGeometry(species: PrimateSpeciesId, c: SpeciesColors): SpeciesGeometry {
  switch (species) {
    case "gorilla":
      return {
        back: `
          <path d="M36 260 C40 202 78 186 128 186 C178 186 216 202 220 260 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M62 214 Q128 198 194 214 Q182 238 128 238 Q74 238 62 214 Z" fill="${c.furLight}" opacity="0.45"/>
          <ellipse cx="128" cy="194" rx="48" ry="12" fill="#000000" opacity="0.22"/>
        `,
        ears: roundEars(c.fur, c.earInner, 13, 15, 62, 128),
        head: `
          <path d="M66 134 C66 90 88 54 128 52 C168 54 190 90 190 134 C190 172 166 196 128 196 C90 196 66 172 66 134 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          <path d="M96 62 C110 54 146 54 160 62 C150 76 106 76 96 62 Z" fill="${c.furLight}" opacity="0.55"/>
          <path d="M84 120 C84 102 100 96 128 96 C156 96 172 102 172 120 C176 152 162 184 128 184 C94 184 80 152 84 120 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
          <path d="M88 156 C96 176 112 182 128 182 C144 182 160 176 168 156 C156 168 142 172 128 172 C114 172 100 168 88 156 Z" fill="${c.faceShadow}" opacity="0.45"/>
        `,
        nose: `
          <path d="M106 144 C106 134 116 130 128 130 C140 130 150 134 150 144 C150 152 140 155 128 155 C116 155 106 152 106 144 Z" fill="${c.faceShadow}" stroke="${INK}" stroke-width="3.2"/>
          <ellipse cx="118" cy="144" rx="5.2" ry="3.8" fill="${INK}" transform="rotate(-12 118 144)"/>
          <ellipse cx="138" cy="144" rx="5.2" ry="3.8" fill="${INK}" transform="rotate(12 138 144)"/>
        `,
        front: `
          <path d="M82 104 Q104 94 128 100 Q152 94 174 104" fill="none" stroke="${c.furDark}" stroke-width="7.5" stroke-linecap="round"/>
          <path d="M84 103 Q104 94 128 100 Q152 94 172 103" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
        `,
        anchors: { eyeY: 120, eyeScale: 0.96, mouthY: 168, hatY: 56, headRx: 62, earX: 72 },
      };

    case "orangutan":
      return {
        back: `
          ${standardShoulders(c.fur, c.furLight)}
          <!-- Wide shaggy orangutan cheek flanges & long side fur -->
          <path d="M44 134 C42 94 70 68 128 66 C186 68 214 94 212 134 C214 166 196 196 168 198 L128 202 L88 198 C60 196 42 166 44 134 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M52 134 C52 104 68 90 84 92 L84 174 C66 172 52 158 52 134 Z" fill="${c.furDark}" opacity="0.5"/>
          <path d="M204 134 C204 104 188 90 172 92 L172 174 C190 172 204 158 204 134 Z" fill="${c.furDark}" opacity="0.5"/>
          <path d="M54 114 Q42 132 50 156 M202 114 Q214 132 206 156" fill="none" stroke="${c.furLight}" stroke-width="4.5" stroke-linecap="round"/>
        `,
        ears: "",
        head: `
          <ellipse cx="128" cy="128" rx="56" ry="59" fill="${c.fur}" stroke="${INK}" stroke-width="4.2"/>
          <path d="M84 114 C84 96 104 90 128 90 C152 90 172 96 172 114 C174 152 162 184 128 184 C94 184 82 152 84 114 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
        `,
        nose: `
          <ellipse cx="128" cy="143" rx="16" ry="9" fill="${c.faceShadow}"/>
          <ellipse cx="120" cy="143" rx="4.3" ry="3.2" fill="${INK}"/>
          <ellipse cx="136" cy="143" rx="4.3" ry="3.2" fill="${INK}"/>
        `,
        front: `
          <!-- Wild shaggy ginger crown tufts -->
          <path d="M86 80 Q96 50 112 68 Q124 44 136 66 Q150 48 164 76 Q146 82 128 76 Q106 82 86 80 Z" fill="${c.furLight}" stroke="${INK}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M62 162 Q56 180 68 194 M194 162 Q200 180 188 194" fill="none" stroke="${c.furLight}" stroke-width="4.2" stroke-linecap="round"/>
        `,
        anchors: { eyeY: 118, eyeScale: 0.96, mouthY: 166, hatY: 54, headRx: 58, earX: 78 },
      };

    case "chimpanzee":
      return {
        back: standardShoulders(c.fur, c.furLight),
        ears: roundEars(c.face, c.earInner, 23, 21, 66, 122),
        head: `
          <ellipse cx="128" cy="126" rx="60" ry="62" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          ${crownSheen(72)}
          ${classicPrimateMask(c.face, c.faceShadow)}
        `,
        nose: standardNostrils(c.nose, 17, 142),
        front: `
          <path d="M112 66 Q124 52 134 64 Q142 54 148 68" fill="${c.fur}" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        `,
        anchors: { eyeY: 118, eyeScale: 1, mouthY: 164, hatY: 60, headRx: 58, earX: 74 },
      };

    case "bonobo":
      return {
        back: standardShoulders(c.fur, c.furLight),
        ears: roundEars(c.fur, c.earInner, 17, 18, 63, 126),
        head: `
          <ellipse cx="128" cy="128" rx="58" ry="60" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          <path d="M86 116 C86 98 104 92 128 92 C152 92 170 98 170 116 C170 156 156 184 128 184 C100 184 86 156 86 116 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
          <ellipse cx="98" cy="144" rx="8" ry="5" fill="${c.accent}" opacity="0.35"/>
          <ellipse cx="158" cy="144" rx="8" ry="5" fill="${c.accent}" opacity="0.35"/>
        `,
        nose: standardNostrils(c.nose, 14, 142),
        front: `
          <!-- Signature center-parted sleek bonobo bangs -->
          <path d="M72 110 C74 72 104 62 128 74 C112 82 94 94 78 114 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M184 110 C182 72 152 62 128 74 C144 82 162 94 178 114 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        `,
        anchors: { eyeY: 120, eyeScale: 1, mouthY: 164, hatY: 64, headRx: 58, earX: 72 },
      };

    case "mandrill":
      return {
        back: `
          ${standardShoulders(c.fur, c.mane)}
          <!-- Golden beard & cheek ruff -->
          <path d="M62 146 Q52 176 74 190 Q100 206 128 206 Q156 206 182 190 Q204 176 194 146 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
        `,
        ears: roundEars(c.furDark, c.earInner, 14, 15, 62, 122),
        head: `
          <path d="M68 128 C68 82 94 56 128 56 C162 56 188 82 188 128 C188 168 162 192 128 192 C94 192 68 168 68 128 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          <path d="M84 114 C84 96 102 90 128 90 C154 90 172 96 172 114 C172 154 156 184 128 184 C100 184 84 154 84 114 Z" fill="${c.face}" stroke="${INK}" stroke-width="3"/>
        `,
        nose: `
          <!-- Iconic vibrant blue ribbed cheek flutes + scarlet bridge -->
          <path d="M90 132 C86 144 96 156 114 156 L116 128 C102 126 94 128 90 132 Z" fill="${c.accent}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M166 132 C170 144 160 156 142 156 L140 128 C154 126 162 128 166 132 Z" fill="${c.accent}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M96 138 L112 138 M96 146 L112 146 M144 138 L160 138 M144 146 L160 146" stroke="#93c5fd" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M118 122 C118 117 138 117 138 122 L142 146 C142 154 136 158 128 158 C120 158 114 154 114 146 Z" fill="${c.accentAlt}" stroke="${INK}" stroke-width="3.2"/>
          <circle cx="122" cy="149" r="3" fill="${INK}"/>
          <circle cx="134" cy="149" r="3" fill="${INK}"/>
        `,
        front: `
          <!-- Crown crest -->
          <path d="M110 64 L120 44 L128 58 L136 44 L146 64 Z" fill="${c.furDark}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
        `,
        anchors: { eyeY: 115, eyeScale: 0.94, mouthY: 170, hatY: 50, headRx: 58, earX: 72 },
      };

    case "proboscis":
      return {
        back: `
          ${standardShoulders(c.mane, c.furLight)}
          <path d="M68 176 Q128 214 188 176 Q178 214 128 218 Q78 214 68 176 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        `,
        ears: roundEars(c.face, c.earInner, 16, 17, 62, 126),
        head: `
          <ellipse cx="128" cy="126" rx="59" ry="60" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          <path d="M84 112 C84 94 102 90 128 90 C154 90 172 94 172 112 C174 154 158 186 128 186 C98 186 82 154 84 112 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
        `,
        nose: `
          <!-- Iconic big bulbous pear-shaped nose -->
          <path d="M118 124 C114 136 108 148 111 158 C114 166 122 169 128 169 C134 169 142 166 145 158 C148 148 142 136 138 124 Z" fill="${c.nose}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
          <ellipse cx="123" cy="148" rx="4" ry="8" fill="#ffffff" opacity="0.22" transform="rotate(-10 123 148)"/>
          <circle cx="121" cy="160" r="2.6" fill="${INK}"/>
          <circle cx="135" cy="160" r="2.6" fill="${INK}"/>
        `,
        front: `
          <path d="M82 94 Q128 74 174 94 Q162 72 128 68 Q94 72 82 94 Z" fill="${c.furDark}" opacity="0.4"/>
        `,
        anchors: { eyeY: 114, eyeScale: 0.96, mouthY: 176, hatY: 60, headRx: 58, earX: 72 },
      };

    case "macaque":
      return {
        back: `
          ${standardShoulders(c.fur, c.furLight)}
          <!-- Fluffy winter snow cheek mane -->
          <path d="M52 134 C46 104 68 72 128 66 C188 72 210 104 204 134 C210 162 186 196 128 196 C70 196 46 162 52 134 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        `,
        ears: roundEars(c.face, c.faceShadow, 14, 15, 65, 122),
        head: `
          <ellipse cx="128" cy="126" rx="56" ry="58" fill="${c.fur}" stroke="${INK}" stroke-width="3.6"/>
          ${classicPrimateMask(c.face, c.faceShadow)}
        `,
        nose: standardNostrils(c.nose, 15, 143),
        front: `
          <path d="M98 76 Q112 62 128 70 Q144 62 158 76" fill="${c.furLight}" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
        `,
        anchors: { eyeY: 118, eyeScale: 1, mouthY: 165, hatY: 60, headRx: 56, earX: 74 },
      };

    case "baboon":
      return {
        back: `
          ${standardShoulders(c.mane, c.accent)}
          <!-- Noble shaggy cape mane -->
          <path d="M44 156 C44 92 78 62 128 62 C178 62 212 92 212 156 C206 184 188 206 166 204 L128 214 L90 204 C68 206 50 184 44 156 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        `,
        ears: roundEars(c.furDark, c.earInner, 13, 14, 60, 118),
        head: `
          <ellipse cx="128" cy="124" rx="54" ry="56" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>
          <path d="M88 112 C88 94 106 88 128 88 C150 88 168 94 168 112 C168 152 154 186 128 186 C102 186 88 152 88 112 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
        `,
        nose: `
          <path d="M110 132 L146 132 L142 152 C138 157 118 157 114 152 Z" fill="${c.faceShadow}" stroke="${INK}" stroke-width="3"/>
          <circle cx="121" cy="145" r="3.4" fill="${INK}"/>
          <circle cx="135" cy="145" r="3.4" fill="${INK}"/>
        `,
        front: `
          <path d="M88 104 Q128 96 168 104" fill="none" stroke="${c.furDark}" stroke-width="5.5" stroke-linecap="round"/>
        `,
        anchors: { eyeY: 116, eyeScale: 0.96, mouthY: 169, hatY: 58, headRx: 56, earX: 76 },
      };

    case "gibbon":
      return {
        back: standardShoulders(c.fur, c.furLight),
        ears: roundEars(c.fur, c.earInner, 11, 13, 60, 126),
        head: `
          <ellipse cx="128" cy="126" rx="60" ry="60" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          ${crownSheen(72)}
          <!-- Iconic bright white ring around round dark face -->
          <ellipse cx="128" cy="130" rx="48" ry="49" fill="${c.accent}" stroke="${INK}" stroke-width="3.6"/>
          <ellipse cx="128" cy="131" rx="39" ry="40" fill="${c.face}" stroke="${INK}" stroke-width="3"/>
        `,
        nose: standardNostrils(c.nose, 13, 141),
        front: "",
        anchors: { eyeY: 120, eyeScale: 1, mouthY: 160, hatY: 62, headRx: 58, earX: 70 },
      };

    case "colobus":
      return {
        back: `
          ${standardShoulders(c.fur, c.mane)}
          <!-- Dramatic white flowing side whiskers & chin fringe -->
          <path d="M46 146 C44 108 66 78 128 74 C190 78 212 108 210 146 C206 182 184 204 156 198 Q128 212 100 198 C72 204 50 182 46 146 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        `,
        ears: roundEars(c.fur, c.earInner, 12, 14, 62, 124),
        head: `
          <path d="M76 116 C76 78 98 62 128 62 C158 62 180 78 180 116 C180 156 158 184 128 184 C98 184 76 156 76 116 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.2"/>
          <path d="M88 118 C88 98 106 90 128 90 C150 90 168 98 168 118 C168 154 152 180 128 180 C104 180 88 154 88 118 Z" fill="${c.face}" stroke="${INK}" stroke-width="3"/>
        `,
        nose: standardNostrils(c.nose, 14, 142),
        front: `
          <!-- Crisp white brow band -->
          <path d="M82 96 Q128 82 174 96 Q168 106 128 100 Q88 106 82 96 Z" fill="${c.accent}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        `,
        anchors: { eyeY: 120, eyeScale: 0.98, mouthY: 164, hatY: 58, headRx: 56, earX: 76 },
      };

    case "golden-tamarin":
      return {
        back: `
          ${standardShoulders(c.furDark, c.furLight)}
          <!-- Glorious radiating golden lion mane -->
          <path d="M128 42 L144 62 L168 48 L174 72 L202 70 L194 96 L218 110 L202 132 L218 156 L194 168 L196 194 L170 192 L156 212 L128 202 L100 212 L86 192 L60 194 L62 168 L38 156 L54 132 L38 110 L62 96 L54 70 L82 72 L88 48 L112 62 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.2" stroke-linejoin="round"/>
          <circle cx="128" cy="128" r="62" fill="${c.furLight}" opacity="0.35"/>
        `,
        ears: "",
        head: `
          <ellipse cx="128" cy="130" rx="46" ry="50" fill="${c.face}" stroke="${INK}" stroke-width="3.8"/>
          <ellipse cx="128" cy="140" rx="34" ry="32" fill="${c.faceShadow}" opacity="0.35"/>
        `,
        nose: standardNostrils(c.nose, 13, 142),
        front: `
          <path d="M98 86 Q128 74 158 86 Q146 98 128 94 Q110 98 98 86 Z" fill="${c.furLight}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        `,
        anchors: { eyeY: 120, eyeScale: 0.98, mouthY: 162, hatY: 48, headRx: 46, earX: 72 },
      };

    case "emperor-tamarin":
      return {
        back: standardShoulders(c.fur, c.furLight),
        ears: roundEars(c.furDark, c.earInner, 16, 17, 60, 122),
        head: `
          <ellipse cx="128" cy="126" rx="56" ry="58" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          <ellipse cx="128" cy="132" rx="44" ry="48" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
          <!-- Warm russet goatee -->
          <path d="M108 174 Q128 196 148 174 Q138 184 128 184 Q118 184 108 174 Z" fill="${c.accentAlt}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        `,
        nose: standardNostrils(c.nose, 12, 139),
        front: `
          <!-- Epic sweeping snowy-white emperor mustache! -->
          <path d="M128 150 C112 142 84 148 64 166 C52 176 42 164 52 152 C60 144 68 150 64 156 C82 142 108 134 128 144 Z" fill="${c.accent}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M128 150 C144 142 172 148 192 166 C204 176 214 164 204 152 C196 144 188 150 192 156 C174 142 148 134 128 144 Z" fill="${c.accent}" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M114 150 Q128 143 142 150 Q128 157 114 150 Z" fill="${c.accent}" stroke="${INK}" stroke-width="2.6"/>
        `,
        anchors: { eyeY: 116, eyeScale: 0.98, mouthY: 168, hatY: 62, headRx: 54, earX: 70 },
      };

    case "capuchin":
      return {
        back: standardShoulders(c.fur, c.face),
        ears: roundEars(c.face, c.earInner, 17, 17, 62, 126),
        head: `
          <ellipse cx="128" cy="126" rx="58" ry="60" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>
          <!-- Iconic dark brown friar cap & sideburns -->
          <path d="M72 126 C70 84 96 64 128 64 C160 64 186 84 184 126 C178 146 172 152 166 142 C164 114 156 96 144 96 C136 96 132 106 128 110 C124 106 120 96 112 96 C100 96 92 114 90 142 C84 152 78 146 72 126 Z" fill="${c.fur}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
        `,
        nose: standardNostrils(c.nose, 15, 142),
        front: "",
        anchors: { eyeY: 120, eyeScale: 1, mouthY: 165, hatY: 60, headRx: 56, earX: 72 },
      };

    case "marmoset":
      return {
        back: `
          ${standardShoulders(c.fur, c.furLight)}
          <!-- Iconic fluffy pure-white ear tufts fanning out -->
          <path d="M76 112 Q42 94 34 114 Q46 122 34 134 Q48 142 44 154 Q66 152 78 138 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M180 112 Q214 94 222 114 Q210 122 222 134 Q208 142 212 154 Q190 152 178 138 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        `,
        ears: "",
        head: `
          <ellipse cx="128" cy="128" rx="54" ry="56" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          ${classicPrimateMask(c.face, c.faceShadow)}
        `,
        nose: standardNostrils(c.nose, 12, 142),
        front: `
          <!-- White forehead diamond blaze -->
          <path d="M128 78 L136 98 L128 108 L120 98 Z" fill="${c.accent}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
        `,
        anchors: { eyeY: 120, eyeScale: 1.02, mouthY: 164, hatY: 64, headRx: 52, earX: 74 },
      };

    case "howler":
      return {
        back: `
          ${standardShoulders(c.fur, c.furLight)}
          <!-- Thick voluminous chestnut throat beard & hood -->
          <path d="M56 124 C56 78 86 58 128 58 C170 58 200 78 200 124 C202 172 176 212 128 214 C80 212 54 172 56 124 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        `,
        ears: roundEars(c.furDark, c.earInner, 13, 14, 62, 122),
        head: `
          <ellipse cx="128" cy="124" rx="54" ry="56" fill="${c.fur}" stroke="${INK}" stroke-width="4"/>
          <path d="M88 112 C88 94 106 88 128 88 C150 88 168 94 168 112 C168 150 154 180 128 180 C102 180 88 150 88 112 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
        `,
        nose: standardNostrils(c.nose, 16, 141),
        front: `
          <path d="M90 184 Q128 204 166 184" fill="none" stroke="${c.furLight}" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
        `,
        anchors: { eyeY: 118, eyeScale: 0.98, mouthY: 162, hatY: 54, headRx: 54, earX: 74 },
      };

    case "uakari":
      return {
        back: `
          ${standardShoulders(c.mane, c.accentAlt)}
          <!-- Fluffy shaggy pale ivory neck ruff contrasting scarlet head -->
          <path d="M54 166 Q66 146 86 160 Q128 182 170 160 Q190 146 202 166 Q198 206 166 214 Q128 224 90 214 Q58 206 54 166 Z" fill="${c.mane}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        `,
        ears: roundEars(c.fur, c.furDark, 15, 16, 58, 124),
        head: `
          <!-- Iconic bald bright crimson-scarlet head -->
          <ellipse cx="128" cy="124" rx="56" ry="60" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>
          <path d="M94 82 Q128 68 162 82" fill="none" stroke="${c.furLight}" stroke-width="6" stroke-linecap="round" opacity="0.55"/>
          <path d="M86 154 C96 174 112 182 128 182 C144 182 160 174 170 154" fill="none" stroke="${c.faceShadow}" stroke-width="4" opacity="0.45"/>
        `,
        nose: standardNostrils(c.nose, 15, 142),
        front: "",
        anchors: { eyeY: 118, eyeScale: 1, mouthY: 164, hatY: 60, headRx: 55, earX: 70 },
      };

    case "squirrel-monkey":
      return {
        back: standardShoulders(c.fur, c.accentAlt),
        ears: roundEars(c.face, c.earInner, 16, 17, 60, 122),
        head: `
          <ellipse cx="128" cy="126" rx="57" ry="59" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          <!-- White goggle-like facial mask -->
          <path d="M82 122 C82 96 100 88 116 96 C122 99 125 104 128 104 C131 104 134 99 140 96 C156 88 174 96 174 122 C174 156 156 184 128 184 C100 184 82 156 82 122 Z" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
          <!-- Iconic black muzzle mask -->
          <ellipse cx="128" cy="158" rx="28" ry="23" fill="${c.accent}" stroke="${INK}" stroke-width="3"/>
        `,
        nose: `
          <circle cx="122" cy="145" r="3" fill="#e2e8f0" opacity="0.45"/>
          <circle cx="134" cy="145" r="3" fill="#e2e8f0" opacity="0.45"/>
        `,
        front: "",
        anchors: {
          eyeY: 118,
          eyeScale: 1.02,
          mouthY: 164,
          hatY: 62,
          headRx: 56,
          earX: 70,
          eyeSurface: "face",
          mouthSurface: "accent",
        },
      };

    case "spider-monkey":
      return {
        back: standardShoulders(c.fur, c.furLight),
        ears: roundEars(c.fur, c.earInner, 14, 15, 59, 126),
        head: `
          <ellipse cx="128" cy="128" rx="55" ry="58" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          <ellipse cx="128" cy="134" rx="44" ry="46" fill="${c.face}" stroke="${INK}" stroke-width="3.2"/>
          <!-- Pale spectacle eye rings -->
          <circle cx="103" cy="120" r="17" fill="${c.accent}" opacity="0.88"/>
          <circle cx="153" cy="120" r="17" fill="${c.accent}" opacity="0.88"/>
        `,
        nose: standardNostrils(c.nose, 14, 142),
        front: `
          <!-- Playful spiky tuft crest -->
          <path d="M104 76 L112 52 L124 68 L132 46 L142 68 L154 56 L154 78 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        `,
        anchors: {
          eyeY: 120,
          eyeScale: 1,
          mouthY: 164,
          hatY: 50,
          headRx: 54,
          earX: 69,
          eyeSurface: "accent",
          mouthSurface: "face",
        },
      };

    case "lemur":
      return {
        back: `
          <!-- Subtle ring-tailed curve peeking in lower right -->
          <path d="M178 250 C222 232 232 178 214 148" fill="none" stroke="${c.face}" stroke-width="20" stroke-linecap="round"/>
          <path d="M178 250 C222 232 232 178 214 148" fill="none" stroke="${c.accent}" stroke-width="20" stroke-dasharray="12 12" stroke-linecap="butt"/>
          <path d="M178 250 C222 232 232 178 214 148" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" opacity="0.35"/>
          ${standardShoulders(c.fur, c.face)}
        `,
        ears: `
          <!-- Pointed fox-like lemur ears -->
          <path d="M74 118 L52 72 L102 88 Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M76 110 L62 84 L94 94 Z" fill="${c.fur}"/>
          <path d="M182 118 L204 72 L154 88 Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M180 110 L194 84 L162 94 Z" fill="${c.fur}"/>
        `,
        head: `
          <path d="M72 122 C72 86 96 70 128 70 C160 70 184 86 184 122 C184 158 156 188 128 188 C100 188 72 158 72 122 Z" fill="${c.face}" stroke="${INK}" stroke-width="4.5"/>
          <path d="M88 78 Q128 66 168 78 Q154 96 128 92 Q102 96 88 78 Z" fill="${c.fur}" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
          <!-- Iconic dark eye patches -->
          <ellipse cx="102" cy="120" rx="20" ry="16" fill="${c.accent}" transform="rotate(-10 102 120)"/>
          <ellipse cx="154" cy="120" rx="20" ry="16" fill="${c.accent}" transform="rotate(10 154 120)"/>
        `,
        nose: `
          <path d="M116 142 C116 136 140 136 140 142 C140 150 133 156 128 156 C123 156 116 150 116 142 Z" fill="${c.nose}" stroke="${INK}" stroke-width="3"/>
          <ellipse cx="128" cy="142" rx="5" ry="2.2" fill="#ffffff" opacity="0.35"/>
        `,
        front: "",
        anchors: {
          eyeY: 120,
          eyeScale: 0.96,
          mouthY: 169,
          hatY: 64,
          headRx: 55,
          earX: 72,
          eyeSurface: "accent",
          mouthSurface: "face",
        },
      };

    case "tarsier":
      return {
        back: standardShoulders(c.fur, c.furLight),
        ears: `
          <!-- Big delicate bat-like translucent tarsier ears -->
          <path d="M78 118 C44 88 30 114 42 142 C50 158 70 158 82 142 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M74 124 C54 106 44 120 52 138 C58 148 68 148 76 138 Z" fill="${c.earInner}"/>
          <path d="M178 118 C212 88 226 114 214 142 C206 158 186 158 174 142 Z" fill="${c.fur}" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M182 124 C202 106 212 120 204 138 C198 148 188 148 180 138 Z" fill="${c.earInner}"/>
        `,
        head: `
          <ellipse cx="128" cy="128" rx="56" ry="54" fill="${c.fur}" stroke="${INK}" stroke-width="4.5"/>
          <ellipse cx="128" cy="134" rx="48" ry="44" fill="${c.face}" opacity="0.8"/>
        `,
        nose: `
          <ellipse cx="128" cy="146" rx="7" ry="5" fill="${c.nose}" stroke="${INK}" stroke-width="2.6"/>
        `,
        front: "",
        anchors: {
          eyeY: 120,
          eyeScale: 1.32,
          mouthY: 164,
          hatY: 62,
          headRx: 55,
          earX: 74,
          eyeBack: `
            <circle cx="101" cy="120" r="22" fill="${c.accent}" stroke="${INK}" stroke-width="3.6"/>
            <circle cx="155" cy="120" r="22" fill="${c.accent}" stroke="${INK}" stroke-width="3.6"/>
          `,
        },
      };
  }
}
