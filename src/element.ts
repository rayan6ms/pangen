import { createPrimateAvatar, stripInvalidXmlChars } from "./render.js";
import { PRIMATE_SPECIES_MAP } from "./species-meta.js";
import type { PrimateAvatarResult, PrimateCreateOptions } from "./types.js";
import { MAX_SVG_SIZE } from "./validate.js";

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

type PrimateElementBaseInstance = typeof globalThis extends {
  HTMLElement: abstract new (...args: never[]) => infer E;
}
  ? E
  : {
      readonly isConnected: boolean;
      hasAttribute(name: string): boolean;
      getAttribute(name: string): string | null;
      setAttribute(name: string, value: string): void;
      removeAttribute(name: string): void;
      attachShadow?(init: { mode: "open" | "closed" }): { append(...nodes: unknown[]): void };
    };

type PrimateElementBaseConstructor = typeof globalThis extends {
  HTMLElement: infer C extends abstract new (...args: never[]) => unknown;
}
  ? C
  : {
      new (): PrimateElementBaseInstance;
      prototype: PrimateElementBaseInstance;
    };

const BaseElement: PrimateElementBaseConstructor =
  typeof HTMLElement !== "undefined"
    ? (HTMLElement as unknown as PrimateElementBaseConstructor)
    : (class {} as unknown as PrimateElementBaseConstructor);

const REFLECTED_PROPERTIES = [
  "seed",
  "seedMode",
  "avatarId",
  "species",
  "palette",
  "eyes",
  "mouth",
  "headwear",
  "glasses",
  "accessory",
  "outfit",
  "earring",
  "faceDetail",
  "bgColor",
  "bgStyle",
  "shape",
  "clipMode",
  "size",
  "border",
  "borderWidth",
  "accentColor",
  "flip",
  "animated",
] as const;

function hasBooleanAttr(
  el: Pick<PrimateElementBaseInstance, "hasAttribute" | "getAttribute">,
  name: string,
): boolean {
  if (!el.hasAttribute(name)) return false;
  const val = el.getAttribute(name)?.trim().toLowerCase();
  return val !== "false" && val !== "0";
}

function reflectStringAttr(
  el: Pick<PrimateElementBaseInstance, "setAttribute" | "removeAttribute">,
  name: string,
  value: string | number | null | undefined,
): void {
  if (value === null || value === undefined) {
    el.removeAttribute(name);
  } else {
    el.setAttribute(name, String(value));
  }
}

function reflectBoolAttr(
  el: Pick<PrimateElementBaseInstance, "setAttribute" | "removeAttribute">,
  name: string,
  value: boolean,
): void {
  if (value) {
    el.setAttribute(name, "");
  } else {
    el.removeAttribute(name);
  }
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
  #lastAlt: string | null = null;
  #upgrading = false;

  constructor() {
    super();
    if (typeof document !== "undefined" && typeof this.attachShadow === "function") {
      const existing = (
        this as {
          shadowRoot?: {
            append(...nodes: unknown[]): void;
            replaceChildren?(...nodes: unknown[]): void;
            querySelector?(selector: string): unknown;
          } | null;
        }
      ).shadowRoot;
      const shadow = existing ?? this.attachShadow({ mode: "open" });
      const existingStyle =
        typeof existing?.querySelector === "function"
          ? (existing.querySelector("style") as HTMLStyleElement | null)
          : null;
      const existingImg =
        typeof existing?.querySelector === "function"
          ? (existing.querySelector('img[part="img"]') as HTMLImageElement | null)
          : null;
      if (existingStyle && existingImg) {
        this.#style = existingStyle;
        this.#img = existingImg;
      } else {
        this.#style = document.createElement("style");
        const img = document.createElement("img");
        img.setAttribute("part", "img");
        img.setAttribute("width", "256");
        img.setAttribute("height", "256");
        if (existing && typeof shadow.replaceChildren === "function") {
          shadow.replaceChildren(this.#style, img);
        } else {
          shadow.append(this.#style, img);
        }
        this.#img = img;
      }
    }
  }

  /** Latest generated `PrimateAvatarResult`, or `null` before first render. */
  get avatar(): PrimateAvatarResult | null {
    return this.#latest;
  }

  get seed(): string | null {
    return this.getAttribute("seed");
  }
  set seed(value: string | null | undefined) {
    reflectStringAttr(this, "seed", value);
  }

  get seedMode(): string | null {
    return this.getAttribute("seed-mode");
  }
  set seedMode(value: string | null | undefined) {
    reflectStringAttr(this, "seed-mode", value);
  }

  get avatarId(): string | null {
    return this.getAttribute("avatar-id");
  }
  set avatarId(value: string | null | undefined) {
    reflectStringAttr(this, "avatar-id", value);
  }

  get species(): string | null {
    return this.getAttribute("species");
  }
  set species(value: string | null | undefined) {
    reflectStringAttr(this, "species", value);
  }

  get palette(): string | null {
    return this.getAttribute("palette");
  }
  set palette(value: string | null | undefined) {
    reflectStringAttr(this, "palette", value);
  }

  get eyes(): string | null {
    return this.getAttribute("eyes");
  }
  set eyes(value: string | null | undefined) {
    reflectStringAttr(this, "eyes", value);
  }

  get mouth(): string | null {
    return this.getAttribute("mouth");
  }
  set mouth(value: string | null | undefined) {
    reflectStringAttr(this, "mouth", value);
  }

  get headwear(): string | null {
    return this.getAttribute("headwear");
  }
  set headwear(value: string | null | undefined) {
    reflectStringAttr(this, "headwear", value);
  }

  get glasses(): string | null {
    return this.getAttribute("glasses");
  }
  set glasses(value: string | null | undefined) {
    reflectStringAttr(this, "glasses", value);
  }

  get accessory(): string | null {
    return this.getAttribute("accessory");
  }
  set accessory(value: string | null | undefined) {
    reflectStringAttr(this, "accessory", value);
  }

  get outfit(): string | null {
    return this.getAttribute("outfit");
  }
  set outfit(value: string | null | undefined) {
    reflectStringAttr(this, "outfit", value);
  }

  get earring(): string | null {
    return this.getAttribute("earring");
  }
  set earring(value: string | null | undefined) {
    reflectStringAttr(this, "earring", value);
  }

  get faceDetail(): string | null {
    return this.getAttribute("face-detail");
  }
  set faceDetail(value: string | null | undefined) {
    reflectStringAttr(this, "face-detail", value);
  }

  get bgColor(): string | null {
    return this.getAttribute("bg-color");
  }
  set bgColor(value: string | null | undefined) {
    reflectStringAttr(this, "bg-color", value);
  }

  get bgStyle(): string | null {
    return this.getAttribute("bg-style");
  }
  set bgStyle(value: string | null | undefined) {
    reflectStringAttr(this, "bg-style", value);
  }

  get shape(): string | null {
    return this.getAttribute("shape");
  }
  set shape(value: string | null | undefined) {
    reflectStringAttr(this, "shape", value);
  }

  get clipMode(): string | null {
    return this.getAttribute("clip-mode");
  }
  set clipMode(value: string | null | undefined) {
    reflectStringAttr(this, "clip-mode", value);
  }

  get size(): string | null {
    return this.getAttribute("size");
  }
  set size(value: string | number | null | undefined) {
    reflectStringAttr(this, "size", value);
  }

  get border(): string | null {
    return this.getAttribute("border");
  }
  set border(value: string | null | undefined) {
    reflectStringAttr(this, "border", value);
  }

  get borderWidth(): string | null {
    return this.getAttribute("border-width");
  }
  set borderWidth(value: string | number | null | undefined) {
    reflectStringAttr(this, "border-width", value);
  }

  get accentColor(): string | null {
    return this.getAttribute("accent-color");
  }
  set accentColor(value: string | null | undefined) {
    reflectStringAttr(this, "accent-color", value);
  }

  get flip(): boolean {
    return hasBooleanAttr(this, "flip");
  }
  set flip(value: boolean) {
    reflectBoolAttr(this, "flip", Boolean(value));
  }

  /** Reflects the `animate` boolean attribute without shadowing `Element.prototype.animate()`. */
  get animated(): boolean {
    return hasBooleanAttr(this, "animate");
  }
  set animated(value: boolean) {
    reflectBoolAttr(this, "animate", Boolean(value));
  }

  #upgradeOwnProperties(): void {
    const self = this as Record<string, unknown>;
    this.#upgrading = true;
    try {
      for (const prop of REFLECTED_PROPERTIES) {
        if (Object.hasOwn(self, prop)) {
          const value = self[prop];
          delete self[prop];
          self[prop] = value;
        }
      }
    } finally {
      this.#upgrading = false;
    }
  }

  connectedCallback(): void {
    this.#upgradeOwnProperties();
    this.render();
  }

  attributeChangedCallback(_name: string, oldValue: string | null, newValue: string | null): void {
    if (this.#upgrading || oldValue === newValue || !this.isConnected) return;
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
    const sizeRaw = attr("size")?.trim();
    const title = attr("title");
    const borderColor = attr("border");
    const borderWidthRaw = attr("border-width")?.trim();
    const accentColor = attr("accent-color");

    if (id) opts.id = id;
    if (seed !== undefined) opts.seed = seed;
    if (attr("seed-mode")?.trim().toLowerCase() === "unrestricted")
      opts.seedOptions = { mode: "unrestricted" };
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
        width !== undefined && Number.isFinite(width) && width > 0
          ? { color: borderColor, width }
          : borderColor;
    }

    const size = sizeRaw ? Number(sizeRaw) : undefined;
    if (size !== undefined && Number.isFinite(size) && size > 0) {
      opts.size = Math.min(MAX_SVG_SIZE, Math.max(1, Math.round(size)));
    }
    const extraHostRules = [
      opts.size ? `width:${opts.size}px;height:${opts.size}px` : "",
      shape === "circle"
        ? "border-radius:50%;overflow:hidden"
        : shape === "rounded"
          ? "border-radius:18.75%;overflow:hidden"
          : "",
    ]
      .filter(Boolean)
      .join(";");
    const styleText = `:host{display:inline-block;line-height:0;aspect-ratio:1${extraHostRules ? `;${extraHostRules}` : ""}}img{display:block;width:100%;height:100%}`;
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
    const cleanTitle = title !== undefined ? stripInvalidXmlChars(title) : undefined;
    const alt =
      cleanTitle !== undefined
        ? cleanTitle
        : `${PRIMATE_SPECIES_MAP[result.config.species].labelEn} avatar`;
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
