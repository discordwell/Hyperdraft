// A page's DOM, as little of it as the site's script (site/assets.ts JS) touches, so a test can run that script in a vm and
// drive it: elements with attributes, classes and children, the simple selectors the script asks for, events that bubble
// to the document, and timers the test runs by hand. An `innerHTML` keeps its text and makes a child of each link in it,
// which is all a tooltip's words need (W1 r1, looker-screen 4 and 7: the tooltip and the gallery filter had no test).
//
// An element stands in the window at its `rect`, which a test sets to put a word somewhere; a box the script places by
// its style stands where that style puts it in the page, less the page's scroll (`FakePage.scroll`), so a test can read
// where an explanation lands against the one it came from (W1 r2, looker-screen 4 and 7).

import { runInNewContext } from "node:vm";

type Listener = (ev: FakeEvent) => void;

export type FakeEvent = { readonly type: string; readonly target: FakeEl; key?: string; defaultPrevented: boolean; preventDefault: () => void };

/** Where an element stands in the window, as `getBoundingClientRect` says it. */
export type Rect = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number; readonly width: number; readonly height: number };

export const rectAt = (left: number, top: number, width: number, height: number): Rect => ({ left, top, right: left + width, bottom: top + height, width, height });

/** How far the page is scrolled, shared by a page's elements. */
type View = { x: number; y: number };

/** One simple selector: a tag, classes and attributes (`form[data-gallery-for]`, `.g-item`, `[data-f]`). */
function matchesOne(el: FakeEl, sel: string): boolean {
  const m = /^([a-z]*)((?:\.[\w-]+|\[[\w-]+(?:="[^"]*")?\])*)$/.exec(sel.trim());
  if (m === null) return false;
  if (m[1] !== "" && el.tagName !== m[1]!.toUpperCase()) return false;
  for (const part of m[2]!.match(/\.[\w-]+|\[[\w-]+(?:="[^"]*")?\]/g) ?? []) {
    if (part.startsWith(".")) {
      if (!el.classList.contains(part.slice(1))) return false;
    } else {
      const [, name, value] = /^\[([\w-]+)(?:="([^"]*)")?\]$/.exec(part)!;
      if (!el.hasAttribute(name!) || (value !== undefined && el.getAttribute(name!) !== value)) return false;
    }
  }
  return true;
}

export class FakeEl {
  readonly tagName: string;
  readonly attrs = new Map<string, string>();
  children: FakeEl[] = [];
  parentNode: FakeEl | null = null;
  hidden = false;
  value = "";
  checked = false;
  selectedIndex = 0;
  textContent = "";
  readonly style: Record<string, string> = {};
  readonly offsetWidth = 200;
  readonly offsetHeight = 80;
  /** Where it stands in the window while no style places it. */
  rect: Rect = rectAt(100, 100, 60, 20);
  private readonly view: View;
  private html = "";
  private readonly listeners = new Map<string, Listener[]>();

  constructor(tag: string, attrs: Readonly<Record<string, string>> = {}, view: View = { x: 0, y: 0 }) {
    this.tagName = tag.toUpperCase();
    this.view = view;
    for (const [k, v] of Object.entries(attrs)) this.attrs.set(k, v);
  }

  get id(): string {
    return this.attrs.get("id") ?? "";
  }
  set id(v: string) {
    this.attrs.set("id", v);
  }
  get className(): string {
    return this.attrs.get("class") ?? "";
  }
  set className(v: string) {
    this.attrs.set("class", v);
  }
  readonly classList = {
    contains: (c: string): boolean => this.className.split(/\s+/).includes(c),
    add: (c: string): void => void (this.classList.contains(c) || (this.className = `${this.className} ${c}`.trim())),
    remove: (c: string): void => void (this.className = this.className.split(/\s+/).filter((x) => x !== c).join(" ")),
    toggle: (c: string, on?: boolean): boolean => {
      const want = on ?? !this.classList.contains(c);
      if (want) this.classList.add(c);
      else this.classList.remove(c);
      return want;
    },
  };
  getAttribute(n: string): string | null {
    return this.attrs.get(n) ?? null;
  }
  setAttribute(n: string, v: string): void {
    this.attrs.set(n, String(v));
  }
  removeAttribute(n: string): void {
    this.attrs.delete(n);
  }
  hasAttribute(n: string): boolean {
    return this.attrs.has(n);
  }
  appendChild(c: FakeEl): FakeEl {
    return this.insertBefore(c, null);
  }
  insertBefore(c: FakeEl, ref: FakeEl | null): FakeEl {
    if (c.parentNode !== null) c.parentNode.children = c.parentNode.children.filter((x) => x !== c);
    const at = ref === null ? -1 : this.children.indexOf(ref);
    if (at < 0) this.children.push(c);
    else this.children.splice(at, 0, c);
    c.parentNode = this;
    return c;
  }
  get nextSibling(): FakeEl | null {
    const sibs = this.parentNode?.children ?? [];
    return sibs[sibs.indexOf(this) + 1] ?? null;
  }
  contains(n: FakeEl | null): boolean {
    for (let x = n; x !== null; x = x.parentNode) if (x === this) return true;
    return false;
  }
  matches(sel: string): boolean {
    return sel.split(",").some((s) => matchesOne(this, s));
  }
  closest(sel: string): FakeEl | null {
    for (let x: FakeEl | null = this; x !== null; x = x.parentNode) if (x.matches(sel)) return x;
    return null;
  }
  private descendants(): FakeEl[] {
    return this.children.flatMap((c) => [c, ...c.descendants()]);
  }
  querySelectorAll(sel: string): FakeEl[] {
    const scoped = /^:scope > (.+)$/.exec(sel);
    if (scoped !== null) return this.children.filter((c) => c.matches(scoped[1]!));
    const parts = sel.trim().split(/\s+/);
    const last = parts.pop()!;
    return this.descendants().filter((d) => d.matches(last) && parts.every((p) => d.parentNode?.closest(p) !== null && d.parentNode?.closest(p) !== undefined));
  }
  querySelector(sel: string): FakeEl | null {
    return this.querySelectorAll(sel)[0] ?? null;
  }
  cloneNode(): FakeEl {
    return new FakeEl(this.tagName.toLowerCase(), Object.fromEntries(this.attrs), this.view);
  }
  get innerHTML(): string {
    return this.html;
  }
  set innerHTML(h: string) {
    this.html = h;
    for (const c of this.children) c.parentNode = null;
    this.children = [];
    for (const m of h.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
      const a = new FakeEl("a", Object.fromEntries([...m[1]!.matchAll(/([\w-]+)="([^"]*)"/g)].map((x) => [x[1]!, x[2]!.replace(/&quot;/g, '"').replace(/&amp;/g, "&")])), this.view);
      a.textContent = m[2]!.replace(/<[^>]*>/g, "");
      this.appendChild(a);
    }
  }
  getBoundingClientRect(): Rect {
    const left = this.style["left"];
    const top = this.style["top"];
    if (left === undefined || top === undefined) return this.rect;
    return rectAt(parseFloat(left) - this.view.x, parseFloat(top) - this.view.y, this.offsetWidth, this.offsetHeight);
  }
  scrollIntoView(): void {}
  focus(): void {}
  addEventListener(type: string, fn: Listener): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  /** Fires `type` at this element; it bubbles up its parents. */
  fire(type: string, extra: { key?: string } = {}): FakeEvent {
    const ev: FakeEvent = { type, target: this, ...extra, defaultPrevented: false, preventDefault: () => void (ev.defaultPrevented = true) };
    for (let x: FakeEl | null = this; x !== null; x = x.parentNode) for (const fn of x.listeners.get(type) ?? []) fn(ev);
    return ev;
  }
}

/** A page to run the site's scripts on: its document, its body, its address, and the timers the scripts set. */
export type FakePage = {
  readonly document: FakeEl;
  /** A new element, in no page till it is appended. */
  make(tag: string): FakeEl;
  readonly body: FakeEl;
  readonly window: Record<string, unknown>;
  /** Runs one of the site's scripts on this page. */
  run(js: string): void;
  /** Runs every timer the scripts have set, as if their time had passed. */
  tick(): void;
  byId(id: string): FakeEl | null;
  /** Scrolls the page to a place: what stands in it by its style moves in the window. */
  scroll(x: number, y: number): void;
};

export function fakePage(search = ""): FakePage {
  const view: View = { x: 0, y: 0 };
  const el = (tag: string, attrs: Readonly<Record<string, string>> = {}): FakeEl => new FakeEl(tag, attrs, view);
  const html = el("html", { "data-root": "" });
  const body = el("body");
  html.appendChild(body);
  const byId = (id: string): FakeEl | null => (html.id === id ? html : (html.querySelectorAll(`[id="${id}"]`)[0] ?? null));
  const document = Object.assign(el("#document"), { body, documentElement: html, activeElement: body });
  document.appendChild(html);
  Object.assign(document, { getElementById: byId, createElement: (t: string) => el(t) });
  let timers: { id: number; fn: () => void }[] = [];
  let next = 1;
  const window: Record<string, unknown> = {
    location: { search, pathname: "/page.html", href: "" },
    innerWidth: 1280,
    innerHeight: 800,
    matchMedia: () => ({ matches: false }),
    addEventListener: () => {},
  };
  Object.defineProperties(window, { scrollX: { get: () => view.x, enumerable: true }, scrollY: { get: () => view.y, enumerable: true } });
  const context = {
    window,
    document,
    history: { replaceState: () => {} },
    URLSearchParams,
    setTimeout: (fn: () => void) => {
      timers.push({ id: next, fn });
      return next++;
    },
    clearTimeout: (id: number) => void (timers = timers.filter((t) => t.id !== id)),
    console,
  };
  return {
    document,
    make: (tag) => el(tag),
    body,
    window,
    run: (js) => void runInNewContext(js, context),
    tick: () => {
      const due = timers;
      timers = [];
      for (const t of due) t.fn();
    },
    byId,
    scroll: (x, y) => {
      view.x = x;
      view.y = y;
    },
  };
}
