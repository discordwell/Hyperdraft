// A piece of a page mounted once with react-dom, as a browser keeps it, and what it shows then: for what a player sees
// change on a page that is not drawn anew. The page it stands on is just enough of one for react-dom: a tree of elements
// with their attributes, each as large as its own style says and no larger. What needs real sizes is a gfx spec.

import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { onTestFinished, vi } from "vitest";
import { act } from "./acted.ts";

/** What the page's elements ask of it: what was given the focus last. */
type Page = { readonly body: Knot; readonly held: { by: Knot | null } };

class Knot {
  parentNode: Knot | null = null;
  readonly childNodes: Knot[] = [];
  readonly attrs = new Map<string, string>();
  readonly dataset: Record<string, string> = {};
  readonly style: Record<string, unknown> = { setProperty: (name: string, value: string, over = "") => void this.attrs.set(`style ${name}`, over === "" ? value : `${value} !${over}`), removeProperty: (name: string) => this.attrs.delete(`style ${name}`), getPropertyValue: (name: string) => this.attrs.get(`style ${name}`) ?? "" };
  readonly namespaceURI = "http://www.w3.org/1999/xhtml";
  readonly ownerDocument: unknown;
  readonly nodeType: number;
  readonly nodeName: string;
  nodeValue = "";
  complete = false;
  clientWidth = 0; clientHeight = 0; scrollWidth = 0; scrollHeight = 0;
  constructor(doc: unknown, type: number, name: string) {
    this.ownerDocument = doc;
    this.nodeType = type;
    this.nodeName = name.toUpperCase();
  }
  get offsetWidth() { return Number.parseFloat(String(this.style["width"])) || 0; }
  get offsetHeight() { return Number.parseFloat(String(this.style["height"])) || 0; }
  get tagName() { return this.nodeName; }
  get firstChild() { return this.childNodes[0] ?? null; }
  get parentElement() { return this.parentNode; }
  get firstElementChild() { return this.childNodes.find((k) => k.nodeType === 1) ?? null; }
  get lastChild() { return this.childNodes.at(-1) ?? null; }
  get src() { return this.attrs.get("src") ?? ""; }
  set src(url: string) { this.attrs.set("src", url); }
  set textContent(words: string) {
    this.childNodes.splice(0);
    if (words !== "") this.appendChild(Object.assign(new Knot(this.ownerDocument, 3, "#text"), { nodeValue: words }));
  }
  setAttribute(name: string, value: unknown) { this.attrs.set(name, String(value)); }
  getAttribute(name: string) { return this.attrs.get(name) ?? null; }
  removeAttribute(name: string) { this.attrs.delete(name); }
  hasAttribute(name: string) { return this.attrs.has(name); }
  toggleAttribute(name: string, on: boolean) { on ? this.attrs.set(name, "") : this.attrs.delete(name); }
  appendChild(k: Knot) { return this.insertBefore(k, null); }
  append(...all: Knot[]) { for (const k of all) this.appendChild(k); }
  prepend(k: Knot) { this.insertBefore(k, this.firstChild); }
  remove() { this.parentNode?.removeChild(this); }
  insertBefore(k: Knot, before: Knot | null) {
    k.parentNode?.removeChild(k);
    k.parentNode = this;
    this.childNodes.splice(before === null ? this.childNodes.length : this.childNodes.indexOf(before), 0, k);
    return k;
  }
  removeChild(k: Knot) {
    this.childNodes.splice(this.childNodes.indexOf(k), 1);
    k.parentNode = null;
    return k;
  }
  get attributes() { return [...this.attrs].map(([name, value]) => ({ name, value })); }
  /** It and all under it, off the page. */
  cloneNode(): Knot {
    const k = Object.assign(new Knot(this.ownerDocument, this.nodeType, this.nodeName), { nodeValue: this.nodeValue });
    for (const [name, value] of this.attrs) k.attrs.set(name, value);
    Object.assign(k.style, Object.fromEntries(Object.entries(this.style).filter(([, v]) => typeof v !== "function")));
    k.append(...this.childNodes.map((c) => c.cloneNode()));
    return k;
  }
  contains(k: Knot | null): boolean { return k !== null && (k === this || this.contains(k.parentNode)); }
  /** Whether it stands on the page: no words open for one that a page took away. */
  get isConnected(): boolean { return (this.ownerDocument as Page).body.contains(this); }
  get children(): Knot[] { return this.childNodes.filter((k) => k.nodeType === 1); }
  get textContent(): string { return this.nodeType === 3 ? this.nodeValue : this.childNodes.map((k) => k.textContent).join(""); }
  /** Every element under it, itself among them. */
  all(): Knot[] { return this.nodeType === 1 ? [this, ...this.childNodes.flatMap((k) => k.all())] : []; }
  /** Of what a page asks for by a selector: a class alone (`.card-window`), or what `matches` knows. */
  querySelector(what: string): Knot | null { return this.all().slice(1).find((k) => (what.startsWith(".") ? (k.attrs.get("class") ?? "").split(" ").includes(what.slice(1)) : k.matches(what))) ?? null; }
  querySelectorAll() { return []; }
  /** Nothing inert takes the focus, and nothing that is not on the page. */
  focus() {
    const { body, held } = this.ownerDocument as Page;
    if (held.by === this || !body.contains(this) || this.closest("[inert]") !== null) return;
    held.by = this;
    for (const on of [...(body.hears.get("focusin") ?? [])]) on({ type: "focusin", target: this, relatedTarget: null, bubbles: true, preventDefault() {}, stopPropagation() {} });
  }
  /** What react-dom, loaded before there was a page, asks of a field that gets the focus. */
  attachEvent() {}
  detachEvent() {}
  /** It lets go of the focus, where it has it. */
  blur() {
    const { held } = this.ownerDocument as Page;
    if (held.by === this) held.by = null;
  }
  /** As Chrome's answer (161), a promise each: an effect that hands it to React as its clean-up stops the page as what it stood on goes (2026-12-24). */
  scrollIntoView() { return Promise.resolve(); }
  scrollTo() { return Promise.resolve(); }
  scrollBy() { return Promise.resolve(); }
  /** A canvas nothing is painted on. */
  getContext() { return null; }
  /** Of the selectors a page asks up the tree for: tags, and attributes with their values or without (`button, [data-x="1"]`). */
  closest(what: string): Knot | null { return this.matches(what) ? this : (this.parentNode?.closest(what) ?? null); }
  /** The nearest that `is` so, from itself up. */
  up(is: (k: Knot) => boolean): Knot | null { return is(this) ? this : (this.parentNode?.up(is) ?? null); }
  matches(what: string): boolean {
    // What has the focus here has it by a key.
    return what === ":focus-visible" || what.split(",").some((one) => {
      const [, tag, attr, value] = /^([a-z]*)(?:\[([\w-]+)(?:="([^"]*)")?\])?$/.exec(one.trim() || "-") ?? [];
      return tag !== undefined && (tag === "" || this.nodeName === tag.toUpperCase()) && (attr === undefined || (value === undefined ? this.attrs.has(attr) : this.attrs.get(attr) === value));
    });
  }
  /** Nothing is laid out here, so nothing stands in anything. */
  readonly offsetParent = null;
  readonly offsetLeft = 0;
  readonly offsetTop = 0;
  getClientRects() { return []; }
  getAnimations() { return []; }
  getBoundingClientRect() { return { x: 0, y: 0, left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
  /** What listens here, react-dom among them, and what hears first, on the way down (its capture). */
  readonly hears = new Map<string, Set<(e: unknown) => void>>();
  readonly first = new Map<string, Set<(e: unknown) => void>>();
  private of(how?: boolean | { capture?: boolean }) { return how === true || (typeof how === "object" && how.capture === true) ? this.first : this.hears; }
  addEventListener(type: string, on: (e: unknown) => void, how?: boolean | { capture?: boolean }) { this.of(how).set(type, (this.of(how).get(type) ?? new Set()).add(on)); }
  removeEventListener(type: string, on: (e: unknown) => void, how?: boolean | { capture?: boolean }) { this.of(how).get(type)?.delete(on); }
}

/** What React was given for an element. */
const propsOf = (k: Knot): Readonly<Record<string, unknown>> => (k as unknown as Record<string, Readonly<Record<string, unknown>>>)[Object.keys(k).find((x) => x.startsWith("__reactProps")) ?? ""] ?? {};
const PRESSES = ["onClick", "onPointerDown", "onPointerUp"] as const;
export { Knot };

/** Stands `node` on a page of its own until the test is over. `has`: what else the page's window has. */
export async function mounted(node: ReactNode, has: object = {}) {
  const doc: Knot = Object.assign(new Knot(null, 9, "#document"), {
    createElement: (name: string) => new Knot(doc, 1, name), createElementNS: (_: string, name: string) => new Knot(doc, 1, name),
    createRange: () => ({ selectNodeContents() {}, getClientRects: () => [] }),
    getElementById: () => null,
    createTextNode: (words: string) => Object.assign(new Knot(doc, 3, "#text"), { nodeValue: words }),
  });
  const hears = new Map<string, Set<(e: unknown) => void>>(), early = new Set<(e: unknown) => void>();
  const body = new Knot(doc, 1, "body"), win = {
    document: doc, HTMLIFrameElement: class {},
    addEventListener: (kind: string, on: (e: unknown) => void, how?: boolean | { readonly capture?: boolean }) => {
      hears.set(kind, (hears.get(kind) ?? new Set()).add(on));
      if (how === true || (typeof how === "object" && how.capture === true)) early.add(on);
    },
    removeEventListener: (kind: string, on: (e: unknown) => void) => void hears.get(kind)?.delete(on),
  };
  Object.assign(doc, { body, images: [], querySelector: (what: string) => body.querySelector(what), documentElement: body, head: new Knot(doc, 1, "head"), held: { by: null }, defaultView: win });
  // What is taken off the page leaves the focus to the body, and nobody is told.
  const focused = (): Knot => ((by) => (by !== null && body.contains(by) ? by : body))((doc as unknown as Page).held.by);
  Object.defineProperty(doc, "activeElement", { get: focused });
  vi.stubGlobal("window", Object.assign(win, has));
  // A test that hears the page's keys itself has put its own there.
  if (!("addEventListener" in globalThis)) {
    vi.stubGlobal("addEventListener", win.addEventListener);
    vi.stubGlobal("removeEventListener", win.removeEventListener);
  }
  vi.stubGlobal("document", doc);
  vi.stubGlobal("Element", Knot);
  vi.stubGlobal("HTMLElement", Knot);
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} unobserve() {} });
  vi.stubGlobal("getComputedStyle", () => ({ getPropertyValue: () => "" }));
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const root = createRoot(body as unknown as HTMLElement);
  if (stand.push({ root, body }) === 1) onTestFinished(takenDown);
  await act(async () => root.render(node));
  let under: Knot | null = null;
  const fire = (type: string, target: Knot | null, relatedTarget: Knot | null, how: { readonly down?: boolean } & object = {}) => act(async () => {
    if (target === null) return;
    let [stopped, prevented] = [false, false];
    const e = Object.defineProperties({ type, target, relatedTarget, bubbles: true, preventDefault() { prevented = true; }, stopPropagation() { stopped = true; }, ...how }, { cancelBubble: { get: () => stopped }, defaultPrevented: { get: () => prevented } });
    if (how.down === true) for (const on of [...(body.first.get(type) ?? [])]) on(e);
    if (!stopped) for (const on of [...(body.hears.get(type) ?? [])]) on(e);
  });
  return {
    /** The mouse goes onto the first element with this attribute, or off the page where there is none. `how`: what else the browser says of it. */
    point: async (attr: string, value = "", how: object = {}) => {
      const from = under;
      under = body.all().find((k) => k.attrs.get(attr) === value) ?? null;
      await fire("pointerout", from, under, how);
      if (from === null) await fire("pointerover", under, null, how);
    },
    /** It clicks where it is, `how`: what else the browser says of it. */
    click: (how: object = {}) => fire("click", under, null, { down: true, ...how }),
    /** The mouse's right button is pressed on the first element with this attribute. */
    rightClick: (attr: string, value: string) => fire("contextmenu", body.all().find((k) => k.attrs.get(attr) === value) ?? null, null, { button: 2, detail: 0, pointerType: "mouse" } as object),
    /** A pointer goes down on the first element with this attribute, `how`: what the browser says of it. */
    press: (attr: string, value: string, how: object) => fire("pointerdown", body.all().find((k) => k.attrs.get(attr) === value) ?? null, null, how),
    /** A key takes the focus to the first element with this attribute. */
    focus: (attr: string, value: string) => act(async () => body.all().find((k) => k.attrs.get(attr) === value)?.focus()),
    /** What has the focus loses it, and is told. */
    unfocus: async () => {
      const at = focused();
      at.blur();
      await fire("focusout", at, null);
    },
    /** The elements round what has the focus, the innermost first, by this attribute; none where nothing has it. */
    focused: (attr: string): readonly string[] => {
      const all: string[] = [];
      for (let k: Knot | null = focused(); k !== null && k !== body; k = k.parentNode) if (k.attrs.has(attr)) all.push(k.attrs.get(attr)!);
      return all;
    },
    /** It moves, over that element: whoever listens on the page's window hears it first, and the element the same move, before anything is drawn anew. */
    moves: (attr: string, value: string, how: object) => act(async () => {
      for (const on of [...(hears.get("pointermove") ?? [])]) on({ type: "pointermove", ...how });
      await fire("pointermove", body.all().find((k) => k.attrs.get(attr) === value) ?? null, null, how);
    }),
    /** It goes up again, over that element. */
    release: (attr: string, value: string, how: object) => fire("pointerup", body.all().find((k) => k.attrs.get(attr) === value) ?? null, null, how),
    /** A pointer moves on the first element with this attribute, `how`: what the browser says of it. */
    move: (attr: string, value: string, how: object) => fire("pointermove", body.all().find((k) => k.attrs.get(attr) === value) ?? null, null, how),
    /** What of the page is pressed now, by whatever of its own hears a press, and may be: no button that is shut or lies under something opened over it. */
    pressable: () => body.all().filter((k) => (k.nodeName === "BUTTON" || PRESSES.some((on) => on in propsOf(k))) && k.up((x) => propsOf(x)["disabled"] === true || propsOf(x)["inert"] === true) === null),
    /** One press on `k` as a browser tells it, the window's own listeners first: the pointer comes, goes down and up, and it clicks. */
    pressOn: async (k: Knot, pointerType: "mouse" | "touch") => {
      const how = { down: true, pointerType, pointerId: 1, isPrimary: true, button: 0, buttons: 1, detail: 1, clientX: 0, clientY: 0, timeStamp: performance.now(), currentTarget: null, nativeEvent: undefined };
      if (pointerType === "mouse") await fire("pointerover", k, null, how);
      for (const type of ["pointerdown", "pointerup", "click"]) {
        await act(async () => [...(hears.get(type) ?? [])].forEach((on) => on({ ...how, type, target: k, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} })));
        await fire(type, k, null, how);
      }
      if (pointerType === "mouse") await fire("pointerout", k, null, how);
    },
    /** The style each element with this attribute has now. */
    styles: (attr: string) => body.all().filter((k) => k.attrs.has(attr)).map((k) => ({ ...k.style }) as Readonly<Record<string, unknown>>),
    /** The attributes of every element of a kind (`img`), as they stand now, a custom property of its style as `style --name`. */
    of: (name: string) => body.all().filter((k) => k.nodeName === name.toUpperCase()).map((k) => Object.fromEntries(k.attrs)),
    /** All it says, as it stands now. */
    says: () => body.textContent,
    /** A click on the first element that carries `attr`, as React hands it to what listens there. */
    clicked: (attr: string, e: Readonly<Record<string, unknown>>) => {
      const at = body.all().find((k) => k.attrs.has(attr))!;
      const props = (at as unknown as Record<string, { readonly onClick: (e: unknown) => void }>)[Object.keys(at).find((k) => k.startsWith("__reactProps"))!]!;
      return act(async () => props.onClick(e));
    },
    /** A form sent, by Enter in one of its fields or by its button. */
    sent: (form: Knot) => act(async () => (propsOf(form)["onSubmit"] as (e: unknown) => void)({ preventDefault() {} })),
    /** The style of the first element with this attribute, as it stands now. */
    styleOf: (attr: string, value = ""): Readonly<Record<string, unknown>> => ({ ...body.all().find((k) => k.attrs.get(attr) === value)?.style }),
    /** Takes it down before the test is over, for a test that stands many: one left standing draws itself again with each tooltip of the next. */
    away: () => act(async () => root.unmount()),
    /** Draws this in its place, as React would on a page that has changed. */
    draw: (next: ReactNode) => root.render(next),
    /** Runs `does` and lets the page take in what comes of it. */
    after: (does: () => unknown) => act(async () => void (await does())),
    /** Tells whoever listens on the page's window of `kind`, and lets the page take in what comes of it; how many heard it. */
    tells: async (kind: string, e: object) => {
      const all = [...(hears.get(kind) ?? [])];
      // As in a browser, one that another took away meanwhile hears it no more.
      await act(async () => all.forEach((on) => hears.get(kind)?.has(on) === true && on(e)));
      return all.length;
    },
    /** A key pressed on the page: those who listen on its window hear it, first those who asked for it first, until one stops it; then `then`. */
    key: async (key: string, then: (e: KeyboardEvent) => void) => {
      let stopped = false;
      const e = { type: "keydown", key, target: body, repeat: false, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() { stopped = true; } };
      const all = [...(hears.get("keydown") ?? [])].sort((a, b) => Number(early.has(b)) - Number(early.has(a)));
      await act(async () => { for (const on of [...all, then as unknown as (e: unknown) => void]) if (!stopped) on(e); });
    },
  };
}

/** Every page a test has stood up: one left mounted would go on hearing its store once the test's window is gone. */
const stand: { readonly root: ReturnType<typeof createRoot>; readonly body: Knot }[] = [];
/**
 * Takes them all down, with what stands on them beside React's own (the probe of the window's insets) and the browser made up
 * for them. A page asks for it as it is stood up: files that share a worker read this one once, and a hook set here was the first
 * file's alone. Regression (2026-12-26): the second file's page stayed up, and a test of the third met it without its window.
 */
async function takenDown(): Promise<void> {
  const all = stand.splice(0);
  // React asks the window what is happening as it takes a page down, and the test may have put its own away.
  if (!("window" in globalThis)) vi.stubGlobal("window", {});
  await act(async () => all.forEach(({ root }) => root.unmount()));
  for (const { body } of all) for (const k of [...body.childNodes]) body.removeChild(k);
  vi.unstubAllGlobals();
}
