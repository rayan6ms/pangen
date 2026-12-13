import { createPrimateAvatar } from "./render.js";
import { PRIMATE_SPECIES_MAP } from "./species-meta.js";
import type { PrimateAvatarResult, PrimateCreateOptions } from "./types.js";

const OBSERVED_ATTRIBUTES = [
  "seed",
  "seed-mode",
  "avatar-id",
  "species",
  "palette",
  "eyes",
  "mouth",
  "headwear",
  "glasses",
  "accessory",
  "outfit",
  "earring",
  "face-detail",
  "bg-color",
  "bg-style",
  "shape",
  "clip-mode",
  "size",
  "title",
  "flip",
  "border",
  "border-width",
  "accent-color",
  "animate",
] as const;

const BaseElement: typeof HTMLElement =
  typeof HTMLElement !== "undefined" ? HTMLElement : (class {} as unknown as typeof HTMLElement);

function hasBooleanAttr(el: HTMLElement, name: string): boolean {
  if (!el.hasAttribute(name)) return false;
  const val = el.getAttribute(name);
  return val !== "false" && val !== "0";
}

/**
 * Zero-dependency `<pangen-avatar>` Custom Element.
 * Works natively in plain HTML, React 19, Vue, Svelte, Astro, HTMX, and SSR-safe bundles.
 */
export class PangenAvatarElement extends BaseElement {
  static get observedAttributes(): readonly string[] {
    return OBSERVED_ATTRIBUTES;
  }

  #img: HTMLImageElement | null = null;
  #style: HTMLStyleElement | null = null;
  #latest: PrimateAvatarResult | null = null;
  #lastStyle = "";
  #lastSvg = "";
  #lastAlt = "";

  constructor() {
    super();
    if (typeof this.attachShadow === "function") {
      const shadow = this.attachShadow({ mode: "open" });
      this.#style = document.createElement("style");
      const img = document.createElement("img");
      img.setAttribute("part", "img");
      shadow.append(this.#style, img);
      this.#img = img;
    }
  }

  /** Latest generated `PrimateAvatarResult`, or `null` before first render. */
  get avatar(): PrimateAvatarResult | null {
    return this.#latest;
  }

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue || !this.isConnected) return;
    this.render();
  }

  render(): void {
    if (!this.#img || !this.#style) return;
    const opts: PrimateCreateOptions = {};
    const attr = (name: string) => this.getAttribute(name) ?? undefined;

    const id = attr("avatar-id");
    const seed = attr("seed");
    const species = attr("species");
    const palette = attr("palette");
    const eyes = attr("eyes");
    const mouth = attr("mouth");
    const headwear = attr("headwear");
    const glasses = attr("glasses");
    const accessory = attr("accessory");
    const outfit = attr("outfit");
    const earring = attr("earring");
    const faceDetail = attr("face-detail");
    const bgColor = attr("bg-color");
    const bgStyle = attr("bg-style");
    const shape = attr("shape");
    const clipMode = attr("clip-mode");
    const sizeRaw = attr("size");
    const title = attr("title");
    const borderColor = attr("border");
    const borderWidthRaw = attr("border-width");
    const accentColor = attr("accent-color");

    if (id) opts.id = id;
    if (seed !== undefined) opts.seed = seed;
    if (attr("seed-mode") === "unrestricted") opts.seedOptions = { mode: "unrestricted" };
    if (species) opts.species = species as PrimateCreateOptions["species"];
    if (palette) opts.palette = palette as PrimateCreateOptions["palette"];
    if (eyes) opts.eyes = eyes as PrimateCreateOptions["eyes"];
    if (mouth) opts.mouth = mouth as PrimateCreateOptions["mouth"];
    if (headwear) opts.headwear = headwear as PrimateCreateOptions["headwear"];
    if (glasses) opts.glasses = glasses as PrimateCreateOptions["glasses"];
    if (accessory) opts.accessory = accessory as PrimateCreateOptions["accessory"];
    if (outfit) opts.outfit = outfit as PrimateCreateOptions["outfit"];
    if (earring) opts.earring = earring as PrimateCreateOptions["earring"];
    if (faceDetail) opts.faceDetail = faceDetail as PrimateCreateOptions["faceDetail"];
    if (bgColor) opts.bgColor = bgColor;
    if (bgStyle) opts.bgStyle = bgStyle as PrimateCreateOptions["bgStyle"];
    if (shape) opts.shape = shape as PrimateCreateOptions["shape"];
    if (clipMode) opts.clipMode = clipMode as PrimateCreateOptions["clipMode"];
    if (title) opts.title = title;
    if (accentColor) opts.accentColor = accentColor;
    if (hasBooleanAttr(this, "flip")) opts.flip = true;
    if (hasBooleanAttr(this, "animate")) opts.animate = true;

    if (borderColor) {
      const width = borderWidthRaw ? Number(borderWidthRaw) : undefined;
      opts.border =
        width !== undefined && Number.isFinite(width) ? { color: borderColor, width } : borderColor;
    }

    const size = sizeRaw ? Number(sizeRaw) : undefined;
    if (size !== undefined && Number.isFinite(size) && size > 0) {
      opts.size = Math.max(1, Math.round(size));
    }
    const dimensions = opts.size ? `width:${opts.size}px;height:${opts.size}px` : "";
    const styleText = `:host{display:inline-block;line-height:0;${dimensions}}img{display:block;width:100%;height:100%}`;
    if (styleText !== this.#lastStyle) {
      this.#lastStyle = styleText;
      this.#style.textContent = styleText;
    }

    const result = createPrimateAvatar(opts);
    this.#latest = result;
    if (result.svg !== this.#lastSvg) {
      this.#lastSvg = result.svg;
      this.#img.src = result.toDataUri();
    }
    const alt = title ?? `${PRIMATE_SPECIES_MAP[result.config.species].labelEn} avatar`;
    if (alt !== this.#lastAlt) {
      this.#lastAlt = alt;
      this.#img.alt = alt;
    }
  }
}

/** Registers `<pangen-avatar>` (or a custom tag name) in the browser's `customElements` registry. */
export function definePangenElement(tagName = "pangen-avatar"): void {
  if (typeof customElements !== "undefined" && !customElements.get(tagName)) {
    const element =
      tagName === "pangen-avatar" ? PangenAvatarElement : class extends PangenAvatarElement {};
    customElements.define(tagName, element);
  }
}

definePangenElement();
