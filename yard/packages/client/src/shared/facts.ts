/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// Frame facts (docs/yard/harness/BUILD.md S1; DESIGN.md 7.4): what a screen check needs from one recorded frame at one
// window size, stored as data so the check runs with no browser. Every control with its box, what clips it, what
// stands over it and, when it is disabled, what on the screen says why; every visible run of text with its kind, box,
// clip, what stands over it, its drawn font size and its contrast; the hand; every overlay; every intent and status as
// drawn; every number shown, beside the engine's value where the reader table knows the field.
//
// `collectFacts` is the one function that reads a page. It is self-contained (no import, no module-level name) because
// `page.evaluate` sends its source into the page: so it reads any build of the client, an old commit's too (K0 takes
// fact files of screens that no longer exist), through the DOM and, when the page has it, `__yard.observation()`.
// Everything else here is a pure function of a fact file. The verdicts below are the graphics loop's own checks
// (hooks/checks.ts) read from facts: `loops/facts.ts` holds each equal to the live page's on every frame it draws.

import type { WordKind } from "./hooks/words.ts";
import { MAX_AT_REST, RUN_TARGETS, runTarget } from "./hooks/words.ts";

/** Bumped when the shape of a fact file or what the walker reads changes; part of every cache key. */
export const FACTS_VERSION = 1;

/** A box in the window's CSS pixels. */
export type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** What stands at a point of the page, described. */
export type Hit = {
  readonly tag: string;
  /** The nearest `data-region` around it, or null. */
  readonly region: string | null;
  /** Its own words or its aria-label, cut to 30 characters. */
  readonly label: string;
  /** The control it belongs to (an index into `controls`), or null. */
  readonly control: number | null;
  /** Inside the hand's veil, which dims the hand on purpose during a choice. */
  readonly veil: boolean;
  /** The overlay it belongs to (an index into `overlays`), when it stands over something not its own. */
  readonly overlay: number | null;
};

/** One point of an element read with `elementFromPoint`. `own`: the hit is the element, inside it, or around it. */
export type Probe = { readonly at: readonly [number, number]; readonly by: Hit | null; readonly own: boolean };

/** Where a box is cut: by the window's edge, by an ancestor that clips its overflow, by both, or not at all. */
export type Clip = "none" | "window" | "ancestor" | "both";

export type ControlFact = {
  readonly i: number;
  /** Stable within a frame: `move-on:<name>`, `action:<key>`, `control:<name>`, `pile:<kind>`, a region, a label or its words. */
  readonly id: string;
  readonly tag: string;
  readonly role: string | null;
  /** `button`, `link`, `field`, or `focusable` (an element with a tooltip reached by Tab). */
  readonly kind: "button" | "link" | "field" | "focusable";
  /** Its words (`textContent`, trimmed, cut to 60) and its aria-label. */
  readonly text: string;
  readonly aria: string | null;
  /** Its data attributes, each value cut to 60 characters. */
  readonly attrs: Readonly<Record<string, string>>;
  readonly box: Box;
  /** What is left of the box after the window and every clipping ancestor, or null when nothing is. */
  readonly seen: Box | null;
  readonly clip: Clip;
  /** Visibility not hidden and `checkVisibility` with opacity (checks.ts `shown`). */
  readonly shown: boolean;
  /** `checkVisibility` with visibility only (checks.ts `moveOn`). */
  readonly rendered: boolean;
  /** Inside an element that scrolls, or inside `[data-gallery]`, `[data-scroll]`. */
  readonly scroller: boolean;
  readonly gallery: boolean;
  /** Under an `[inert]` screen. */
  readonly inert: boolean;
  /** The element's own `disabled`. */
  readonly disabled: boolean;
  /** `aria-disabled="true"`. */
  readonly ariaDisabled: boolean;
  /** Its `href`, for a link. */
  readonly href: string | null;
  /** Its `data-move-on` name, or null. */
  readonly moveOn: string | null;
  /**
   * Of the middle and four points near the corners, (50%,50%), (8%,15%), (92%,15%), (8%,85%), (92%,85%) in that order,
   * those where `elementFromPoint` finds something not its own (`own` false), or nothing (`by` null: off the window).
   * Empty when all five are its own.
   */
  readonly misses: readonly Probe[];
  /** What stands over any of its points, each once. */
  readonly coveredBy: readonly Hit[];
  /**
   * For a disabled control (either way): what says why, each line prefixed by where: `hover:` its tooltip's title (seen
   * only when pointed at), `described:` what its aria-describedby shows, `prompt:` a pending choice's prompt on the
   * screen. Null when enabled.
   */
  readonly why: readonly string[] | null;
  /** Its words' drawn size in window pixels, or null with no words. */
  readonly font: number | null;
};

export type HandFact = {
  readonly uid: number;
  /** `data-ghost-uid` rather than `data-hand-uid`. */
  readonly ghost: boolean;
  readonly box: Box;
  /** `checkVisibility` with visibility only. */
  readonly rendered: boolean;
  /** The point inside its left edge (checks.ts `choice`): `own` is the card itself. */
  readonly edge: Probe;
  /** What stands over its left edge or its middle, each once. */
  readonly coveredBy: readonly Hit[];
};

export type TextRun = {
  /** The text node's words, trimmed. */
  readonly text: string;
  /** The tokens with a letter in them (words.ts). */
  readonly tokens: readonly string[];
  readonly kind: WordKind | string;
  /** The block it counts toward (words.ts: a screen or card word outside a step's name), by first appearance; null otherwise. */
  readonly block: number | null;
  /** It reads as a turn number or Heat, outside a rule (words.ts `clock`). */
  readonly clock: boolean;
  /** The `data-region` of every ancestor, nearest first. */
  readonly regions: readonly string[];
  /** The union of its line boxes. */
  readonly box: Box;
  readonly clip: Clip;
  /** What stands over its first line's middle when that is not the text itself, or null. */
  readonly over: Hit | null;
  /** Its font size as drawn, in window pixels (the computed size times every scale around it). */
  readonly font: number;
  readonly colour: string;
  /** Against what is drawn behind it, read off the frame's photograph as checks.ts `textContrast` reads it; null where that check skips it. */
  readonly contrast: number | null;
};

export type OverlayFact = {
  readonly i: number;
  readonly tag: string;
  readonly region: string | null;
  readonly role: string | null;
  readonly box: Box;
  /** What it stands over: control ids, `hand:<uid>` and `text:<words>`, each once. */
  readonly covers: readonly string[];
};

export type IntentFact = {
  /** The enemy's uid, `room` for the room's chips, `tell`, or `arrival:<uid>`. */
  readonly of: string;
  readonly justIn: boolean;
  readonly box: Box;
  readonly chips: readonly { readonly sym: string | null; readonly hit: number | null; readonly hits: number | null; readonly text: string; readonly box: Box }[];
};

export type StatusFact = { readonly owner: string; readonly status: string; readonly shown: number | null; readonly box: Box };

export type NumberFact = {
  readonly text: string;
  /** The number the run shows (its first whole number, sign dropped). */
  readonly shown: number;
  /** The reader table's field (`enemy 3 hp`), or null for a number the table does not know. */
  readonly field: string | null;
  /** The engine's value for that field, or null when unknown. */
  readonly engine: number | null;
  readonly box: Box;
};

/** What the verdicts need from the observation. */
export type EngineFacts = {
  readonly view: string | null;
  readonly pending: string | null;
  readonly hand: readonly { readonly uid: number; readonly name: string }[];
  readonly leads: number;
};

export type PageFacts = {
  /** `body[data-screen]`. */
  readonly screen: string;
  /** `body[data-hub]`, or null. */
  readonly hub: string | null;
  /**
   * The opening, a seam's beat (rule 186: a cutscene, the heal, an act's card; `cutscene`, counted under the opening's
   * target) or a case's card drawn over the screen (`card`), or null.
   */
  readonly over: "prologue" | "cutscene" | null;
  /** A press-anywhere card covers the screen (an act's card, a beat's panel, a case's card, the opening). */
  readonly pressAnywhere: boolean;
  readonly window: { readonly w: number; readonly h: number };
  /** The design box: where it stands, its design size and its scale. */
  readonly app: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly k: number } | null;
  /** Each element with `data-turn`. */
  readonly turnMarks: readonly string[];
};

/** What the walker reads off one page. */
export type PageRead = {
  readonly page: PageFacts;
  readonly engine: EngineFacts;
  readonly controls: readonly ControlFact[];
  readonly hand: readonly HandFact[];
  readonly text: readonly TextRun[];
  readonly overlays: readonly OverlayFact[];
  readonly intents: readonly IntentFact[];
  readonly statuses: readonly StatusFact[];
  readonly numbers: readonly NumberFact[];
};

/** One fact file: one frame at one size of the grid. */
export type FrameFacts = PageRead & {
  readonly version: number;
  readonly frame: { readonly id: string; readonly tags: readonly string[]; readonly hash: string };
  readonly size: { readonly w: number; readonly h: number };
  readonly build: string;
};

// ---------------------------------------------------------------------------
// The walker. Runs in the page; reads, never changes, what is drawn.

/**
 * Reads the page as drawn. `png`, the page's photograph at its size as base64, gives each text run its contrast; without
 * it every contrast is null. Self-contained: `page.evaluate(collectFacts, { png })` sends its source into the page.
 */
export async function collectFacts(input: { readonly png: string | null }): Promise<PageRead> {
  const vw = innerWidth;
  const vh = innerHeight;
  const r2 = (n: number) => Math.round(n * 100) / 100;
  const boxOf = (r: DOMRect | { left: number; top: number; width: number; height: number }) => ({ x: r.left, y: r.top, w: r.width, h: r.height });
  const regionOf = (el: Element): string | null => el.closest("[data-region]")?.getAttribute("data-region") ?? null;
  const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s);

  /** The part of a rect left inside the window and every clipping ancestor (words.ts `clipped`), and where it was cut. */
  const clipOf = (r: { left: number; top: number; right: number; bottom: number }, el: Element): { seen: { left: number; top: number; right: number; bottom: number }; byWindow: boolean; byAncestor: boolean } => {
    let l = Math.max(0, r.left);
    let t = Math.max(0, r.top);
    let ri = Math.min(vw, r.right);
    let b = Math.min(vh, r.bottom);
    const byWindow = r.left < -0.5 || r.top < -0.5 || r.right > vw + 0.5 || r.bottom > vh + 0.5;
    let byAncestor = false;
    for (let e: Element | null = el; e !== null && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.overflowX === "visible" && s.overflowY === "visible" && s.clip === "auto") continue;
      const c = e.getBoundingClientRect();
      if (e !== el && (r.left < c.left - 0.5 || r.top < c.top - 0.5 || r.right > c.right + 0.5 || r.bottom > c.bottom + 0.5)) byAncestor = true;
      l = Math.max(l, c.left);
      t = Math.max(t, c.top);
      ri = Math.min(ri, c.right);
      b = Math.min(b, c.bottom);
    }
    return { seen: { left: l, top: t, right: ri, bottom: b }, byWindow, byAncestor };
  };
  const clipName = (w: boolean, a: boolean) => (w && a ? "both" : w ? "window" : a ? "ancestor" : "none") as Clip;
  const shownOf = (el: Element) => getComputedStyle(el).visibility !== "hidden" && (el as HTMLElement).checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) !== false;
  /** The drawn scale around an element: its box over its layout size, through every transform. */
  const scaleOf = (el: Element): number => {
    for (let e: Element | null = el; e !== null; e = e.parentElement) {
      const h = e as HTMLElement;
      if (typeof h.offsetWidth === "number" && h.offsetWidth > 0) return e.getBoundingClientRect().width / h.offsetWidth;
    }
    return 1;
  };

  // The observation, where the page has the hooks: what the verdicts need, and the engine's numbers.
  type Obs = { run?: { hp?: number }; screen?: Record<string, unknown> & { view?: string } };
  const obs = ((): Obs | null => {
    try {
      return ((window as unknown as { __yard?: { observation?: () => Obs } }).__yard?.observation?.() ?? null) as Obs | null;
    } catch {
      return null;
    }
  })();
  const screenView = (obs?.screen ?? null) as (Record<string, unknown> & { view?: string }) | null;
  const enc = screenView?.view === "encounter" ? (screenView as Record<string, unknown>) : null;
  type EnemyObs = { uid: number; hp: number; block: number; statuses: Record<string, number>; intent: { parts: { part: string; perHit?: number; hits?: number; card?: string }[] } | null };
  const enemies = ((enc?.["enemies"] as EnemyObs[] | undefined) ?? []) as EnemyObs[];
  const pendingObs = (enc?.["pending"] as { choice: string } | null | undefined) ?? null;
  const engine = {
    view: screenView?.view ?? null,
    pending: pendingObs?.choice ?? null,
    hand: ((enc?.["hand"] as { uid: number; name: string }[] | undefined) ?? []).map((h) => ({ uid: h.uid, name: h.name })),
    leads: screenView?.view === "board" ? ((screenView["leads"] as unknown[] | undefined)?.length ?? 0) : 0,
  };

  const body = document.body;
  const page = {
    screen: body.getAttribute("data-screen") ?? "",
    hub: body.getAttribute("data-hub"),
    // A seam's beats (a cutscene, the heal, an act's card), written out: this runs in the page by its source alone.
    over: (document.querySelector('[data-region="prologue"]') !== null ? "prologue" : document.querySelector('[data-region="cutscene"], [data-region="heal"], [data-region="act-card"]') !== null ? "cutscene" : null) as PageFacts["over"],
    pressAnywhere: document.querySelector('[data-region="act-card"], [data-region="beat-panel"], [data-region="prologue"], [data-region="cutscene"], [data-region="heal"]') !== null,
    window: { w: vw, h: vh },
    app: ((): { x: number; y: number; w: number; h: number; k: number } | null => {
      const el = document.querySelector<HTMLElement>("[data-region=app]");
      if (el === null) return null;
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, w: el.offsetWidth, h: el.offsetHeight, k: el.offsetWidth > 0 ? r.width / el.offsetWidth : 1 };
    })(),
    turnMarks: [...document.querySelectorAll("[data-turn]")].map((el) => `data-turn on <${el.tagName.toLowerCase()}>`),
  };

  // ---- Controls.
  const CONTROL = 'button, [data-control], a[href], [data-move-on], [role=button], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
  const controlEls = [...document.querySelectorAll(CONTROL)].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && el.closest("script, style, noscript") === null;
  });
  const controlIndex = new Map<Element, number>(controlEls.map((el, i) => [el, i]));
  const controlOf = (el: Element): number | null => {
    for (let e: Element | null = el; e !== null; e = e.parentElement) {
      const i = controlIndex.get(e);
      if (i !== undefined) return i;
    }
    return null;
  };
  // Overlays: what stands over something not its own, found by the probes, and every dialog and tooltip shown.
  const overlayEls: Element[] = [];
  const overlayCovers: Set<string>[] = [];
  type Cover = { readonly id: string; readonly el: Element };
  /** What stands over the covered element: the hit's ancestor just below the nearest one they share. */
  const overlayOf = (hit: Element, covered: Cover): number => {
    let root = hit;
    while (root.parentElement !== null && !root.parentElement.contains(covered.el)) root = root.parentElement;
    let i = overlayEls.indexOf(root);
    if (i < 0) {
      i = overlayEls.length;
      overlayEls.push(root);
      overlayCovers.push(new Set());
    }
    overlayCovers[i]!.add(covered.id);
    return i;
  };
  const hitOf = (el: Element | null, covered: Cover | null): Hit | null => {
    if (el === null) return null;
    const own = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ");
    return { tag: el.tagName.toLowerCase(), region: regionOf(el), label: cut(own, 30), control: controlOf(el), veil: el.closest("[data-hand-veil]") !== null, overlay: covered === null ? null : overlayOf(el, covered) };
  };
  const sameHit = (a: Hit, b: Hit) => a.tag === b.tag && a.region === b.region && a.label === b.label && a.control === b.control && a.overlay === b.overlay;
  const pushHit = (list: Hit[], h: Hit) => {
    if (!list.some((x) => sameHit(x, h))) list.push(h);
  };

  const POINTS = [[0.5, 0.5], [0.08, 0.15], [0.92, 0.15], [0.08, 0.85], [0.92, 0.85]] as const;
  const ids = new Map<string, number>();
  const idOf = (el: Element, tag: string, i: number): string => {
    const a = (n: string) => el.getAttribute(n);
    const base =
      a("data-move-on") !== null ? `move-on:${a("data-move-on")}`
      : a("data-action-key") !== null ? `action:${a("data-action-key")}`
      : a("data-control") !== null ? `control:${a("data-control")}`
      : a("data-pile") !== null ? `pile:${a("data-pile")}`
      : a("data-region") !== null ? `region:${a("data-region")}`
      : a("aria-label") !== null ? `label:${cut(a("aria-label")!, 40)}`
      : (el.textContent ?? "").trim() !== "" ? `text:${cut((el.textContent ?? "").trim().replace(/\s+/g, " "), 40)}`
      : `${tag}#${i}`;
    const n = ids.get(base) ?? 0;
    ids.set(base, n + 1);
    return n === 0 ? base : `${base}~${n + 1}`;
  };
  const promptShown = [...document.querySelectorAll<HTMLElement>("[data-choice-prompt], [data-region=scry-panel]")].find((p) => p.checkVisibility({ visibilityProperty: true }));
  const controls = controlEls.map((el, i) => {
    const tag = el.tagName.toLowerCase();
    const r = el.getBoundingClientRect();
    const c = clipOf(r, el);
    const id = idOf(el, tag, i);
    const probes = POINTS.map(([fx, fy]) => {
      const hit = document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy);
      const own = hit !== null && (el.contains(hit) || hit.contains(el));
      return { at: [fx, fy] as const, by: own ? null : hitOf(hit, hit === null ? null : { id, el }), own };
    }).filter((p) => !p.own);
    const coveredBy: Hit[] = [];
    for (const p of probes) if (p.by !== null) pushHit(coveredBy, p.by);
    const disabled = (el as HTMLButtonElement).disabled === true;
    const ariaDisabled = el.getAttribute("aria-disabled") === "true";
    const why: string[] = [];
    if (disabled || ariaDisabled) {
      // `hover:` is what a tooltip would say when pointed at, not on the screen at rest; `described:` and `prompt:` are.
      for (const t of [el, ...el.querySelectorAll("[data-tip]")]) if (t.getAttribute("data-tip") !== null) why.push(`hover: ${t.getAttribute("data-tip")}`);
      const tipAround = el.closest("[data-tip]");
      if (tipAround !== null && tipAround !== el) why.push(`hover: ${tipAround.getAttribute("data-tip")}`);
      const title = el.getAttribute("title");
      if (title !== null) why.push(`hover: ${title}`);
      for (const d of (el.getAttribute("aria-describedby") ?? "").split(/\s+/).filter((x) => x !== "")) {
        const t = document.getElementById(d)?.textContent?.trim();
        if (t !== undefined && t !== "") why.push(`described: ${cut(t, 80)}`);
      }
      if (promptShown !== undefined) why.push(`prompt: ${cut((promptShown.textContent ?? "").trim().replace(/\s+/g, " "), 80)}`);
    }
    const attrs: Record<string, string> = {};
    for (const at of el.attributes) if (at.name.startsWith("data-")) attrs[at.name.slice(5)] = cut(at.value, 60);
    const words = (el.textContent ?? "").trim();
    const kind = tag === "button" || el.getAttribute("role") === "button" || el.hasAttribute("data-control") || el.hasAttribute("data-move-on") ? "button" : tag === "a" ? "link" : tag === "input" || tag === "select" || tag === "textarea" ? "field" : "focusable";
    let scroller = false;
    for (let e = el.parentElement; e !== null; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (/(auto|scroll)/.test(s.overflowX + s.overflowY)) scroller = true;
    }
    const seen = c.seen.right > c.seen.left && c.seen.bottom > c.seen.top ? { x: c.seen.left, y: c.seen.top, w: c.seen.right - c.seen.left, h: c.seen.bottom - c.seen.top } : null;
    return {
      i,
      id,
      tag,
      role: el.getAttribute("role"),
      kind: kind as "button" | "link" | "field" | "focusable",
      text: cut(words, 60),
      aria: el.getAttribute("aria-label"),
      attrs,
      box: boxOf(r),
      seen,
      clip: clipName(c.byWindow, c.byAncestor),
      shown: shownOf(el),
      rendered: (el as HTMLElement).checkVisibility?.({ visibilityProperty: true }) !== false,
      scroller,
      gallery: el.closest("[data-gallery], [data-scroll]") !== null,
      inert: el.closest("[inert]") !== null,
      disabled,
      ariaDisabled,
      href: el.getAttribute("href"),
      moveOn: el.getAttribute("data-move-on"),
      misses: probes,
      coveredBy,
      why: disabled || ariaDisabled ? why : null,
      font: words === "" ? null : r2(Number.parseFloat(getComputedStyle(el).fontSize) * scaleOf(el)),
    };
  });

  // ---- The hand: every card drawn, and its left edge as the choice check reads it.
  const hand = [...document.querySelectorAll<HTMLElement>("[data-hand-uid], [data-ghost-uid]")].map((el) => {
    const ghost = !el.hasAttribute("data-hand-uid");
    const uid = Number(el.getAttribute(ghost ? "data-ghost-uid" : "data-hand-uid"));
    const r = el.getBoundingClientRect();
    const covered = `hand:${uid}`;
    const ex = r.left + Math.min(12, r.width / 4);
    const ey = r.top + r.height / 2;
    const eh = document.elementFromPoint(ex, ey);
    const eOwn = eh !== null && el.contains(eh);
    const edge = { at: [ex, ey] as const, by: hitOf(eh, eOwn || eh === null || eh.closest("[data-hand-veil]") !== null ? null : { id: covered, el }), own: eOwn };
    const mh = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    const mOwn = mh !== null && el.contains(mh);
    const coveredBy: Hit[] = [];
    if (!edge.own && edge.by !== null && !edge.by.veil) pushHit(coveredBy, edge.by);
    if (!mOwn && mh !== null && mh.closest("[data-hand-veil]") === null) pushHit(coveredBy, hitOf(mh, { id: covered, el })!);
    return { uid, ghost, box: boxOf(r), rendered: el.checkVisibility({ visibilityProperty: true }), edge, coveredBy };
  });

  // ---- Text: every visible run, counted as words.ts counts it.
  const handZ = [...document.querySelectorAll<HTMLElement>("[data-hand-uid]")].map((el) => ({ el, z: Number(getComputedStyle(el).zIndex) || 0, r: el.getBoundingClientRect() }));
  const underLaterCard = (el: Element, r: DOMRect): boolean => {
    const card = el.closest("[data-hand-uid]");
    const mine = handZ.find((h) => h.el === card);
    if (mine === undefined) return false;
    const x = (r.left + r.right) / 2;
    const y = (r.top + r.bottom) / 2;
    return handZ.some((h) => h.z > mine.z && x > h.r.left && x < h.r.right && y > h.r.top && y < h.r.bottom);
  };
  const kindOf = (el: Element): string => {
    const tagged = el.closest<HTMLElement>("[data-words]");
    if (tagged !== null) return tagged.dataset["words"]!;
    if (el.closest("[role=tooltip]") !== null) return "tooltip";
    if (el.closest("[data-card], [data-relic-face]") !== null) return "cards";
    return "screen";
  };
  const blockOf = (el: Element): Element => {
    let e: Element = el;
    while (e.parentElement !== null && getComputedStyle(e).display.startsWith("inline")) e = e.parentElement;
    return e;
  };
  const blockIds = new Map<Element, number>();

  // The photograph, for contrast (checks.ts textContrast): decoded once onto a canvas.
  let photo: { g: CanvasRenderingContext2D; w: number; h: number; k: number } | null = null;
  if (input.png !== null) {
    const img = new Image();
    img.src = `data:image/png;base64,${input.png}`;
    await img.decode();
    const cv = document.createElement("canvas");
    cv.width = img.width;
    cv.height = img.height;
    const g = cv.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(img, 0, 0);
    photo = { g, w: img.width, h: img.height, k: img.width / vw };
  }
  const lum = (r: number, g: number, b: number): number => {
    const lin = (v: number) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  };
  const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  /** The run's colour against the paint around its letters, as checks.ts textContrast measures it; null where it skips. */
  const contrastOf = (el: Element, rects: readonly DOMRect[]): number | null => {
    if (photo === null || !shownOf(el)) return null;
    const s = getComputedStyle(el);
    const svg = el instanceof SVGElement;
    const m = (svg ? s.fill : s.color).match(/[\d.]+/g)?.map(Number);
    if (m === undefined || (m[3] ?? 1) < 0.99) return null;
    const lt = lum(m[0]!, m[1]!, m[2]!);
    const outline = svg && s.paintOrder.startsWith("stroke") && parseFloat(s.strokeWidth) > 0 ? s.stroke.match(/^rgb\(([\d.]+), ([\d.]+), ([\d.]+)\)$/)?.slice(1).map(Number) : undefined;
    if (outline !== undefined) return r2(ratio(lt, lum(outline[0]!, outline[1]!, outline[2]!)));
    for (const r of rects) {
      const hit = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
      if (hit === null || !(el.contains(hit) || hit.contains(el))) continue;
      const x0 = Math.max(0, Math.floor(r.left * photo.k));
      const y0 = Math.max(0, Math.floor(r.top * photo.k));
      const w = Math.min(photo.w, Math.ceil(r.right * photo.k)) - x0;
      const h = Math.min(photo.h, Math.ceil(r.bottom * photo.k)) - y0;
      if (w < 3 || h < 3) continue;
      const d = photo.g.getImageData(x0, y0, w, h).data;
      const around: number[] = [];
      for (let i = 0; i < d.length; i += 4) {
        const l = lum(d[i]!, d[i + 1]!, d[i + 2]!);
        if (ratio(l, lt) > 1.25) around.push(l);
      }
      const bg = around.length < (w * h) / 4 ? lt : around.sort((a, b) => a - b)[Math.floor(around.length / 2)]!;
      return r2(ratio(lt, bg));
    }
    return null;
  };

  const text: TextRun[] = [];
  const textEls: Element[] = [];
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
    const node = n as Text;
    const el = node.parentElement;
    if (el === null || !/[\p{L}\d]/u.test(node.data) || el.closest("script, style, noscript") !== null) continue;
    if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const rects = [...range.getClientRects()];
    const counted = rects.filter((r) => {
      const c = clipOf(r, el).seen;
      return c.right - c.left >= 2 && c.bottom - c.top >= 2 && !underLaterCard(el, r);
    });
    if (counted.length === 0) continue;
    const tokens = node.data.split(/\s+/).filter((w) => /\p{L}/u.test(w));
    const kind = kindOf(el);
    let block: number | null = null;
    if (tokens.length > 0 && (kind === "screen" || kind === "cards") && el.closest(".enc-tile-name, .case-name") === null) {
      const b = blockOf(el);
      block = blockIds.get(b) ?? blockIds.size;
      blockIds.set(b, block);
    }
    const x0 = Math.min(...rects.map((r) => r.left));
    const y0 = Math.min(...rects.map((r) => r.top));
    const whole = { left: x0, top: y0, right: Math.max(...rects.map((r) => r.right)), bottom: Math.max(...rects.map((r) => r.bottom)) };
    const c = clipOf(whole, el);
    const first = rects[0]!;
    const mid = document.elementFromPoint((first.left + first.right) / 2, (first.top + first.bottom) / 2);
    const words = node.data.trim();
    const over = mid === null || el.contains(mid) || mid.contains(el) ? null : hitOf(mid, { id: `text:${cut(words.replace(/\s+/g, " "), 30)}`, el });
    const s = getComputedStyle(el);
    textEls.push(el);
    text.push({
      text: words,
      tokens,
      kind,
      block,
      clock: tokens.length > 0 && kind !== "rules" && (/\bturn\s*\d+\b/i.test(node.data) || /\bheat\b/i.test(node.data)),
      regions: ((): string[] => {
        const out: string[] = [];
        for (let e: Element | null = el.closest("[data-region]"); e !== null; e = e.parentElement?.closest("[data-region]") ?? null) out.push(e.getAttribute("data-region")!);
        return out;
      })(),
      box: { x: r2(whole.left), y: r2(whole.top), w: r2(whole.right - whole.left), h: r2(whole.bottom - whole.top) },
      clip: clipName(c.byWindow, c.byAncestor),
      over,
      font: r2(Number.parseFloat(s.fontSize) * scaleOf(el)),
      colour: el instanceof SVGElement ? s.fill : s.color,
      contrast: contrastOf(el, rects),
    });
  }

  // Every dialog and tooltip shown, beside what the probes found standing over something.
  for (const el of document.querySelectorAll("[role=dialog], [role=tooltip], [aria-modal=true]")) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && shownOf(el) && !overlayEls.includes(el)) {
      overlayEls.push(el);
      overlayCovers.push(new Set());
    }
  }
  const overlays = overlayEls.map((el, i) => ({ i, tag: el.tagName.toLowerCase(), region: el.getAttribute("data-region") ?? regionOf(el), role: el.getAttribute("role"), box: boxOf(el.getBoundingClientRect()), covers: [...overlayCovers[i]!] }));

  // ---- Intents and statuses as drawn.
  const numOf = (el: Element): number | null => {
    const clone = el.cloneNode(true) as Element;
    for (const x of clone.querySelectorAll(".sr-only, [data-preview]")) x.remove();
    const m = (clone.textContent ?? "").match(/\d+/);
    return m === null ? null : Number(m[0]);
  };
  const intents = [...document.querySelectorAll("[data-intent-of], [data-scene-chips], [data-tell], [data-arrival-of]")].filter(shownOf).map((el) => {
    const of = el.getAttribute("data-arrival-of") !== null ? `arrival:${el.getAttribute("data-arrival-of")}` : el.hasAttribute("data-scene-chips") ? "room" : el.hasAttribute("data-tell") ? "tell" : el.getAttribute("data-intent-of")!;
    const chips = [...el.querySelectorAll("[data-chip-sym], [data-chip-hit]")].map((c) => ({
      sym: c.getAttribute("data-chip-sym"),
      hit: c.getAttribute("data-chip-hit") === null ? null : Number(c.getAttribute("data-chip-hit")),
      hits: c.getAttribute("data-chip-hits") === null ? null : Number(c.getAttribute("data-chip-hits")),
      text: cut((c.textContent ?? "").trim(), 30),
      box: boxOf(c.getBoundingClientRect()),
    }));
    return { of, justIn: el.getAttribute("data-just-in") === "true", box: boxOf(el.getBoundingClientRect()), chips };
  });
  const ownerOf = (el: Element): string => {
    const enemy = el.closest("[data-enemy-uid]");
    if (enemy !== null) return enemy.getAttribute("data-enemy-uid")!;
    return el.closest("[data-region=player-plate]") !== null ? "player" : (regionOf(el) ?? "page");
  };
  const statuses = [...document.querySelectorAll("[data-status]")].filter(shownOf).map((el) => ({ owner: ownerOf(el), status: el.getAttribute("data-status")!, shown: numOf(el), box: boxOf(el.getBoundingClientRect()) }));

  // ---- Numbers: every visible run with a digit, beside the engine's value where the table knows the field.
  const enemyOf = (el: Element): EnemyObs | undefined => {
    const uid = Number(el.closest("[data-enemy-uid]")?.getAttribute("data-enemy-uid") ?? NaN);
    return enemies.find((x) => x.uid === uid);
  };
  const piles: Record<string, string> = { draw: "unseenCount", discard: "discard", exhausted: "exhausted" };
  const first = (t: string): number | null => {
    const m = t.match(/\d+/);
    return m === null ? null : Number(m[0]);
  };
  const num = (v: unknown): number | null => (typeof v === "number" ? v : null);
  const uidAt = (el: Element, sel: string, attr: string) => el.closest(sel)?.getAttribute(attr) ?? "?";
  type Reading = { readonly field: string; readonly shown: number | null; readonly engine: number | null };
  /** The fields the client marks, each read from what its element shows (its visible runs, previews left out). */
  type Reader = { readonly sel: string; readonly read: (el: Element, shown: string) => Reading[] };
  const READERS: readonly Reader[] = [
    { sel: "[data-region=player-plate] [data-hp]", read: (_, t) => [{ field: "player hp", shown: first(t), engine: num(obs?.run?.hp) }] },
    { sel: "[data-region=player-plate] [data-block]", read: (_, t) => [{ field: "player block", shown: first(t), engine: num(enc?.["block"]) }] },
    { sel: "[data-energy]", read: (_, t) => [{ field: "energy", shown: first(t), engine: num(enc?.["energy"]) }] },
    { sel: "[data-heart-tag]", read: (_, t) => {
      // The loss is drawn "−12"; what is unknown makes it a floor ("−12+"), which the engine's number does not equal.
      const inc = enc?.["incoming"] as { lost: number; unknown: unknown[] } | undefined;
      return [{ field: "heart tag", shown: first(t), engine: inc === undefined || pendingObs !== null || inc.unknown.length > 0 ? null : Math.max(0, inc.lost) }];
    } },
    { sel: "[data-enemy-uid] [data-enemy-hp]", read: (el, t) => [{ field: `enemy ${uidAt(el, "[data-enemy-uid]", "data-enemy-uid")} hp`, shown: first(t), engine: enemyOf(el)?.hp ?? null }] },
    { sel: "[data-enemy-uid] [data-enemy-block]", read: (el, t) => [{ field: `enemy ${uidAt(el, "[data-enemy-uid]", "data-enemy-uid")} block`, shown: first(t), engine: enemyOf(el)?.block ?? null }] },
    { sel: "[data-status]", read: (el, t) => {
      const s = el.getAttribute("data-status")!;
      const owner = ownerOf(el);
      const from = owner === "player" ? (enc?.["statuses"] as Record<string, number> | undefined) : enemyOf(el)?.statuses;
      return [{ field: `${owner} ${s}`, shown: first(t), engine: num(from?.[s]) }];
    } },
    { sel: "[data-pile]", read: (el, t) => {
      const key = piles[el.getAttribute("data-pile") ?? ""];
      const v = key === undefined ? undefined : enc?.[key];
      return [{ field: `${el.getAttribute("data-pile")} pile`, shown: first(t), engine: typeof v === "number" ? v : Array.isArray(v) ? v.length : null }];
    } },
    { sel: "[data-intent-of] [data-chip-hit]", read: (el, t) => {
      // A hit chip reads "7", or "2×7" for two hits of 7: the hit and how many times.
      const row = el.closest("[data-intent-of]")!;
      const uid = row.getAttribute("data-intent-of");
      const k = [...row.querySelectorAll("[data-chip-hit]")].indexOf(el);
      const later = row.getAttribute("data-just-in") === "true";
      const hits = later ? [] : (enemies.find((x) => x.uid === Number(uid))?.intent?.parts ?? []).filter((p) => p.part === "hit");
      // Cards of yours in his hands are one number for them all.
      const part = hits.length > 0 && hits.every((p) => p.card !== undefined) ? { perHit: hits.reduce((n, p) => n + num(p.perHit)! * num(p.hits)!, 0), hits: 1 } : hits[k];
      const times = t.match(/(\d+)\s*[×x]\s*(\d+)/);
      const field = `enemy ${uid} hit ${k + 1}`;
      if (times === null) return [{ field, shown: first(t), engine: num(part?.perHit) }];
      return [
        { field, shown: Number(times[2]), engine: num(part?.perHit) },
        { field: `${field} times`, shown: Number(times[1]), engine: num(part?.hits) },
      ];
    } },
  ];
  const claimed = new Map<Element, Reader>();
  for (const rd of READERS) for (const el of document.querySelectorAll(rd.sel)) if (!claimed.has(el)) claimed.set(el, rd);
  const ownerRun = (i: number): Element | null => {
    for (let e: Element | null = textEls[i]!; e !== null; e = e.parentElement) if (claimed.has(e)) return e;
    return null;
  };
  // What each claimed element shows: its visible runs in order, a preview's and a screen reader's left out.
  const shownIn = new Map<Element, string[]>();
  text.forEach((t, i) => {
    const owner = ownerRun(i);
    if (owner === null) return;
    const aside = textEls[i]!.closest("[data-preview], .sr-only");
    if (aside !== null && owner.contains(aside)) return;
    shownIn.set(owner, [...(shownIn.get(owner) ?? []), t.text]);
  });
  const numbers: NumberFact[] = [];
  const done = new Set<Element>();
  text.forEach((t, i) => {
    if (!/\d/.test(t.text)) return;
    const owner = ownerRun(i);
    if (owner === null) {
      numbers.push({ text: cut(t.text, 30), shown: first(t.text)!, field: null, engine: null, box: t.box });
      return;
    }
    if (done.has(owner)) return;
    done.add(owner);
    const shown = (shownIn.get(owner) ?? []).join("");
    let readings: Reading[] = [];
    try {
      readings = claimed.get(owner)!.read(owner, shown);
    } catch {
      readings = [];
    }
    const box = boxOf(owner.getBoundingClientRect());
    for (const r of readings) if (r.shown !== null) numbers.push({ text: cut(shown, 30), shown: r.shown, field: r.field, engine: r.engine, box });
  });

  return { page, engine, controls, hand, text, overlays, intents, statuses, numbers };
}

/** A seam's beats over the screen (rule 186): a cutscene, the heal between acts, an act's card. */
export const CUTSCENE_REGIONS = ["cutscene", "heal", "act-card"] as const;

// ---------------------------------------------------------------------------
// Verdicts from facts: the graphics loop's checks (hooks/checks.ts), each reproduced to the sentence.

const round = Math.round;

/** checks.ts `words`: the words at rest against the screen's budget, read from the runs. */
export function wordsProblems(f: PageRead): string[] {
  const { page, engine } = f;
  const over = page.over;
  const runs = over === null ? f.text : f.text.filter((r) => (over === "cutscene" ? CUTSCENE_REGIONS.some((x) => r.regions.includes(x)) : r.regions.includes("prologue")));
  const of = (k: string) => runs.filter((r) => r.kind === k).flatMap((r) => r.tokens);
  const screen = of("screen");
  const cards = of("cards");
  const story = of("story");
  const runWords = screen.length + story.length;
  // A cutscene's picture with its lines is the opening's panel's kind (words.ts has no kind of its own; K1's ruling).
  const target = over === null ? 0 : runTarget(over === "cutscene" ? "prologue" : over);
  if (over !== null) return runWords > target ? [`${runWords} words on ${over} over ${target}: ${[...screen, ...story].join(" ")}`] : [];
  const clock = [...page.turnMarks, ...runs.filter((r) => r.clock).map((r) => `"${r.text}"`)];
  if (engine.view === "encounter" && page.screen === "encounter") {
    const atRest = screen.length + cards.length;
    const blocks = new Map<number, string[]>();
    for (const r of runs) if (r.block !== null) blocks.set(r.block, [...(blocks.get(r.block) ?? []), ...r.tokens]);
    const long = [...blocks.values()].filter((w) => w.length >= 5);
    return [
      ...(atRest > MAX_AT_REST ? [`${atRest} words at rest (screen ${screen.length} + cards ${cards.length}): ${[...screen, ...cards].join(" ")}`] : []),
      ...long.map((w) => `a block of ${w.length} words: ${w.join(" ")}`),
      ...clock.map((c) => `a turn number or Heat: ${c}`),
    ];
  }
  const hub = (page.hub ?? "office") as keyof typeof RUN_TARGETS;
  const s = page.screen;
  const kind = s === "board" ? hub : s === "study" || s === "fence" || s === "reward" || s === "over" || s === "title" || s === "tellers" ? s : null;
  if (kind !== null && runWords > runTarget(kind, engine.leads)) return [`${runWords} words on ${kind} over ${runTarget(kind, engine.leads)}: ${[...screen, ...story].join(" ")}`];
  return clock.map((c) => `a turn number: ${c}`);
}

/** checks.ts `offScreen`: every control stands inside the window, but for those in a scroller or a gallery. */
export function offScreenProblems(f: PageRead): string[] {
  const { w, h } = f.page.window;
  const out: string[] = [];
  for (const c of f.controls) {
    if (!(c.tag === "button" || "control" in c.attrs || (c.tag === "a" && c.href !== null))) continue;
    if (!c.shown || c.box.w === 0 || c.box.h === 0 || c.gallery || c.scroller) continue;
    const r = c.box;
    if (r.x < -1 || r.y < -1 || r.x + r.w > w + 1 || r.y + r.h > h + 1) out.push(`"${c.text.slice(0, 30)}" stands off the window (${round(r.x)},${round(r.y)} to ${round(r.x + r.w)},${round(r.y + r.h)})`);
  }
  return out;
}

const hitWords = (by: Hit | null): string => (by === null ? "nothing (cut by its box)" : `<${by.tag}${by.region === null ? "" : ` in ${by.region}`}>`);

/** checks.ts `moveOn`: each enabled control that moves the game on stands whole inside the window, and nothing covers it. */
export function moveOnProblems(f: PageRead): string[] {
  if (f.page.pressAnywhere) return [];
  const { w, h } = f.page.window;
  const out: string[] = [];
  for (const c of f.controls) {
    if (c.moveOn === null || c.disabled || c.inert || !c.shown || !c.rendered) continue;
    const r = c.box;
    if (r.w < 1 || r.h < 1) continue;
    if (r.x < -0.5 || r.y < -0.5 || r.x + r.w > w + 0.5 || r.y + r.h > h + 0.5) {
      out.push(`${c.moveOn} stands outside the window (${round(r.x)},${round(r.y)} to ${round(r.x + r.w)},${round(r.y + r.h)} in ${w} by ${h})`);
      continue;
    }
    const p = c.misses[0];
    if (p !== undefined) out.push(`${c.moveOn} is covered at ${round(p.at[0] * 100)}%,${round(p.at[1] * 100)}% by ${hitWords(p.by)}`);
  }
  return out;
}

/** The hand's part of checks.ts `choice`: during a pending choice every hand card is drawn and no overlay stands over its edge. */
export function handProblems(f: PageRead): string[] {
  const choice = f.engine.pending;
  if (choice === null || f.engine.view !== "encounter" || f.page.screen !== "encounter" || f.page.over !== null) return [];
  const out: string[] = [];
  for (const card of f.engine.hand) {
    const fact = f.hand.find((x) => x.uid === card.uid);
    if (fact === undefined || !fact.rendered) {
      out.push(`hand card ${card.name} is not drawn during the ${choice} choice`);
      continue;
    }
    const by = fact.edge.by;
    if (by === null || (!by.veil && !fact.edge.own)) out.push(`hand card ${card.name} is covered during the ${choice} choice${by === null ? "" : ` (by ${hitWords(by)})`}`);
  }
  return out;
}

/** The live check each verdict above reproduces, and how to pick its sentences out of a live report. */
export const MATCHED = {
  words: { check: "words", fromFacts: wordsProblems, pick: (p: string) => true },
  "off-screen": { check: "off-screen", fromFacts: offScreenProblems, pick: (p: string) => true },
  "move-on": { check: "move-on", fromFacts: moveOnProblems, pick: (p: string) => true },
  hand: { check: "choice", fromFacts: handProblems, pick: (p: string) => p.startsWith("hand card ") },
} as const satisfies Record<string, { readonly check: string; readonly fromFacts: (f: PageRead) => string[]; readonly pick: (p: string) => boolean }>;

export type MatchedId = keyof typeof MATCHED;

/** Where a fact verdict and the live page's differ: each sentence one side has and the other lacks. */
export function compareVerdict(fromFacts: readonly string[], live: readonly string[]): { readonly onlyFacts: readonly string[]; readonly onlyLive: readonly string[] } {
  const rest = [...live];
  const onlyFacts: string[] = [];
  for (const p of fromFacts) {
    const i = rest.indexOf(p);
    if (i < 0) onlyFacts.push(p);
    else rest.splice(i, 1);
  }
  return { onlyFacts, onlyLive: rest };
}

// ---------------------------------------------------------------------------
// Readings a screen check makes of a fact file.

/** Controls whose box stands outside the window, by more than `slack` pixels. */
export function outsideWindow(f: PageRead, slack = 0.5): readonly ControlFact[] {
  const { w, h } = f.page.window;
  return f.controls.filter((c) => c.box.x < -slack || c.box.y < -slack || c.box.x + c.box.w > w + slack || c.box.y + c.box.h > h + slack);
}

/** Every element a hand card has over it, by uid. */
export function handCovers(f: PageRead): ReadonlyMap<number, readonly Hit[]> {
  return new Map(f.hand.filter((x) => x.coveredBy.length > 0).map((x) => [x.uid, x.coveredBy]));
}

/** Numbers the table knows whose shown value is not the engine's. */
export function untrueNumbers(f: PageRead): readonly NumberFact[] {
  return f.numbers.filter((n) => n.field !== null && n.engine !== null && n.shown !== n.engine);
}
