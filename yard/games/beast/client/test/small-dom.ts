// As much of a browser's document as React needs to keep a page and run its effects, for a test that asks what a page leaves
// behind it: nodes, attributes and text, with no layout and no events. A page that is only read is drawn by
// `renderToStaticMarkup` instead.

type Doc = { readonly createElement: (tag: string) => El };

class Leaf {
  parentNode: El | null = null;
  readonly ownerDocument: Doc;
  readonly nodeType: number;
  nodeValue: string;
  constructor(doc: Doc, type: number, text = "") {
    this.ownerDocument = doc;
    this.nodeType = type;
    this.nodeValue = text;
  }
  get data(): string {
    return this.nodeValue;
  }
  get textContent(): string {
    return this.nodeValue;
  }
  set textContent(text: string) {
    this.nodeValue = text;
  }
  get nextSibling(): Leaf | null {
    const all = this.parentNode?.childNodes ?? [];
    return all[all.indexOf(this) + 1] ?? null;
  }
}

class El extends Leaf {
  readonly childNodes: Leaf[] = [];
  readonly attributes = new Map<string, string>();
  readonly style: Record<string, unknown> = { setProperty: (name: string, value: string) => void (this.style[name] = value), removeProperty: (name: string) => void delete this.style[name] };
  readonly nodeName: string;
  readonly tagName: string;
  readonly namespaceURI: string;
  constructor(doc: Doc, tag: string, ns = "http://www.w3.org/1999/xhtml") {
    super(doc, 1);
    this.nodeName = this.tagName = tag.toUpperCase();
    this.namespaceURI = ns;
  }
  get firstChild(): Leaf | null {
    return this.childNodes[0] ?? null;
  }
  get lastChild(): Leaf | null {
    return this.childNodes.at(-1) ?? null;
  }
  override get textContent(): string {
    return this.childNodes.map((x) => x.textContent).join("");
  }
  override set textContent(text: string) {
    this.childNodes.splice(0);
    if (text !== "") this.appendChild(new Leaf(this.ownerDocument, 3, text));
  }
  insertBefore(node: Leaf, before: Leaf | null): Leaf {
    node.parentNode?.removeChild(node);
    this.childNodes.splice(before === null ? this.childNodes.length : this.childNodes.indexOf(before), 0, node);
    node.parentNode = this;
    return node;
  }
  appendChild(node: Leaf): Leaf {
    return this.insertBefore(node, null);
  }
  removeChild(node: Leaf): Leaf {
    this.childNodes.splice(this.childNodes.indexOf(node), 1);
    node.parentNode = null;
    return node;
  }
  setAttribute(name: string, value: string): void {
    this.attributes.set(name, String(value));
  }
  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }
  toggleAttribute(name: string, on: boolean): void {
    if (on) this.setAttribute(name, "");
    else this.removeAttribute(name);
  }
  removeAttribute(name: string): void {
    this.attributes.delete(name);
  }
  hasAttribute(name: string): boolean {
    return this.attributes.has(name);
  }
  addEventListener(): void {}
  removeEventListener(): void {}
  // Chrome (161) answers each with a promise.
  scrollIntoView(): Promise<void> {
    return Promise.resolve();
  }
  scrollTo(): Promise<void> {
    return Promise.resolve();
  }
  scrollBy(): Promise<void> {
    return Promise.resolve();
  }
  /** Every element under this one that carries the attribute. */
  having(name: string): readonly El[] {
    return this.childNodes.flatMap((x) => (x instanceof El ? [...(x.attributes.has(name) ? [x] : []), ...x.having(name)] : []));
  }
}

const doc = {
  nodeType: 9,
  createElement: (tag: string) => new El(doc, tag),
  createElementNS: (ns: string, tag: string) => new El(doc, tag, ns),
  createTextNode: (text: string) => new Leaf(doc, 3, text),
  createComment: (text: string) => new Leaf(doc, 8, text),
  addEventListener: () => {},
  removeEventListener: () => {},
  activeElement: null,
  // Where the page puts its styles, which nothing here reads.
  head: { appendChild: () => {} },
  getElementById: () => null,
  createRange: () => ({}),
  // Nothing is laid out, so nothing is found by where it stands.
  querySelector: () => null,
  defaultView: null as unknown,
};

/** Puts the document up and gives an empty element of it to draw a page in. `react-dom/client` is loaded after it, since it asks as it loads whether there is one. */
export function openDocument(): El {
  Object.assign(globalThis, { document: doc, HTMLIFrameElement: class {}, IS_REACT_ACT_ENVIRONMENT: true, window: globalThis });
  doc.defaultView = globalThis;
  return new El(doc, "div");
}
