/// <reference lib="dom" />
/// <reference lib="dom.iterable" />
// Frame facts, version 2 (docs/yard/harness/X5-shell.md; DESIGN.md 7.4): what a screen check needs from one frame of a
// page drawn on the shell, at one window size, stored as data so the check runs with no browser. Copied from the first
// game's client (packages/client/src/shared/facts.ts, version 1, which stays that game's) and cut to the page contract
// (src/page.ts): the walker reads the attributes a shell page writes and `window.__yard.facts()`, never a game's
// observation, so it reads any game's page the same way.
//
// `collectFacts` is the one function that reads a page. It is self-contained (no import, no module-level name) because
// `page.evaluate` sends its source into the page. Everything else here is a pure function of a fact file: the verdicts
// the frames pass prints.

import type { GamePageFacts, PageKind, StageProbe, WordKind } from "../src/page.ts";

/** Bumped when the shape of a fact file or what the walker reads changes; part of every cache key. */
export const FACTS_VERSION = 2;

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
  /** Inside a veil (`data-veil`), which dims cards on purpose during a choice. */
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
  /** Stable within a frame: `move-on:<name>`, `action:<key>`, `control:<name>`, a region, a label or its words. */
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
  /** Visibility not hidden and `checkVisibility` with opacity. */
  readonly shown: boolean;
  /** `checkVisibility` with visibility only. */
  readonly rendered: boolean;
  /** Inside an element that scrolls. */
  readonly scroller: boolean;
  /** Always false on a shell page: the page contract has no gallery mark (the first game's client's facts do). */
  readonly gallery: boolean;
  /** Under an `[inert]` part of the page. */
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
   * Its words are cut by a box inside it, or by its own: an element of it that clips its overflow holds text wider or
   * taller than it shows ("END T" for END TURN). Measured with scrollWidth and scrollHeight, so a box merely touching
   * the frame's edge is not counted (the X5 check, 2026-12-08: a label cut inside its button passed every check).
   */
  readonly labelCut: boolean;
  /**
   * Of the middle and four points near the corners, (50%,50%), (8%,15%), (92%,15%), (8%,85%), (92%,85%) in that order,
   * those where `elementFromPoint` finds something not its own (`own` false), or nothing (`by` null: off the window).
   */
  readonly misses: readonly Probe[];
  /** What stands over any of its points, each once. */
  readonly coveredBy: readonly Hit[];
  /**
   * For a disabled control (either way): what says why, each line prefixed by where: `hover:` its tooltip (seen only
   * when pointed at), `described:` what its aria-describedby shows, `prompt:` the pending choice's prompt drawn on the
   * page (`[data-words=prompt]`). Null when enabled.
   */
  readonly why: readonly string[] | null;
  /** Its words' drawn size in window pixels, or null with no words. */
  readonly font: number | null;
  /**
   * The words a player reads on it: its own visible text runs, a screen reader's left out (a label clipped to a pixel is
   * not seen). Absent in a file read before the walker read it.
   */
  readonly said?: string;
  /**
   * The tooltip a hover on it opens (page.ts ATTR.tip), by where its anchor stands: on it (`own`), round it (`around`),
   * or inside it over its middle (`inside`: a card's face filling the button that plays it), with the tooltip's title and
   * line; null when none does. Absent in a file read before the walker read it (ask T7-tip-every-control).
   */
  readonly tip?: TipFact | null;
};

/** A control's tooltip, as `ControlFact.tip` reads it. */
export type TipFact = { readonly at: "own" | "around" | "inside"; readonly title: string; readonly line: string };

/** A card drawn: `[data-card-uid]` in the zone `[data-card-zone]` names. */
export type CardFact = {
  readonly uid: number;
  /** The game's word for where it is drawn (`hand`, `bench:2`, `reward`). */
  readonly zone: string;
  /** The copy under the pointer while a card is dragged (`data-drag-ghost`). */
  readonly ghost: boolean;
  /** Its aria-label, or its words, cut to 30 characters. */
  readonly name: string;
  readonly box: Box;
  /** `checkVisibility` with visibility only. */
  readonly rendered: boolean;
  /** The point inside its left edge: `own` is the card itself. */
  readonly edge: Probe;
  /** What stands over its left edge or its middle, each once; never a veil. */
  readonly coveredBy: readonly Hit[];
  /**
   * Its title as drawn (`[data-card-name]`), where it is in sight: its words, each word a line breaks inside other than
   * at a hyphen (`broken`), and whether its box cuts its words (`cut`). Absent with no title in sight, and in a file read
   * before the walker read it (ask T7-name-break).
   */
  readonly title?: { readonly words: string; readonly broken: readonly string[]; readonly cut: boolean };
  /**
   * How far its rules text's words, glyphs among them, stand past their box at most, in window px (0: inside it), where
   * the text is in sight. Absent with no text in sight, and in a file read before the walker read it (ask
   * T7-names-width: a run no line breaks inside ran 4 to 12 px past a face's edge, and the fit read height alone).
   */
  readonly wordsPast?: number;
};

export type TextRun = {
  /** The text node's words, trimmed. */
  readonly text: string;
  /** The tokens with a letter in them. */
  readonly tokens: readonly string[];
  readonly kind: WordKind | string;
  /** The block it counts toward (a screen or card word's nearest ancestor that is not inline), by first appearance; null otherwise. */
  readonly block: number | null;
  /** It reads as a turn number or Heat, outside a rule. */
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
  /** Against what is drawn behind it, read off the frame's photograph; null where that is not measured. */
  readonly contrast: number | null;
  /**
   * It stands in a control that is disabled, or under a panel that makes the page inert: drawn faded to read as not live
   * (asks T7-undo-look, T7-scene-click), the words of an inactive control, which WCAG 2.2 (1.4.3) holds to no contrast.
   * Absent: in no such control.
   */
  readonly off?: true;
  /**
   * Its letters' ink stands past a box that clips it (overflow hidden or clip, not a scroller), above its first line or
   * below a line, by more than a tenth of a pixel. Measured from the font's own outlines (canvas `measureText`'s
   * actualBoundingBox) against each line's place, so a line box that cuts the tops of capitals is seen where
   * scrollHeight sees nothing (ask T7-card-name-ink: a slab face's capitals stand above its own ascent). Absent: not cut,
   * or a fact file from before it was read.
   */
  readonly inkCut?: true;
};

export type OverlayFact = {
  readonly i: number;
  readonly tag: string;
  readonly region: string | null;
  readonly role: string | null;
  readonly box: Box;
  /** What it stands over: control ids, `card:<uid>` and `text:<words>`, each once. */
  readonly covers: readonly string[];
};

/** A figure's intent as drawn (`data-intent-of`): each chip a glyph, with the engine's number and how many times. */
export type IntentFact = {
  readonly of: string;
  readonly box: Box;
  readonly chips: readonly { readonly glyph: string | null; readonly n: number | null; readonly times: number | null; readonly text: string; readonly box: Box }[];
};

/**
 * A status chip (`data-status-of`, `data-status`): its count is its text's first number. `count`: how the chip says its
 * count is drawn (`data-status-count`), "none" for a state on or off drawn by its glyph alone, "adds" for a hit's bonus;
 * absent, its count.
 */
export type StatusFact = { readonly owner: string; readonly status: string; readonly shown: number | null; readonly count?: "none" | "adds"; readonly box: Box };

/** The plate under a figure (`data-plate-of`): its statuses are drawn under it. */
export type PlateFact = { readonly of: string; readonly box: Box };

export type NumberFact = {
  readonly text: string;
  /** The number the run shows (its first whole number, sign dropped). */
  readonly shown: number;
  /** The field its `data-value-of` names, or null for a number the page does not mark. */
  readonly field: string | null;
  /** The engine's value for that field (`__yard.facts().truth`), or null when the game gives none. */
  readonly engine: number | null;
  readonly box: Box;
};

export type PageFacts = {
  /** `body[data-page-kind]`, or null when the page does not say. */
  readonly kind: PageKind | null;
  /** `body[data-page-over]`: what is drawn over the page (a panel pressed anywhere to go on, or `drawer:<name>`), or null. */
  readonly over: string | null;
  /** `body[data-pending]`: the pending choice, or null. */
  readonly pending: string | null;
  readonly busy: boolean;
  readonly inert: boolean;
  readonly window: { readonly w: number; readonly h: number };
  /** The design box: where it stands, its design size and its scale. */
  readonly app: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly k: number } | null;
  /** Each element with `data-turn`, which no page may have (page.ts ATTR.turn). */
  readonly turnMarks: readonly string[];
};

/**
 * A stop or a path of the run's map as drawn (page.ts `ATTR.stop`, `ATTR.path`): what it is, the words a player reads
 * on it (its text, its label, its tooltip's key and its title), where it is drawn and whether it is seen: shown, and
 * inside the window and every box that clips it, or inside a box that scrolls to it.
 */
export type MapPartFact = {
  /** A stop's id, or a path's "<from>><to>". */
  readonly id: string;
  /** A stop's kind as it draws it (`ATTR.stopKind`); null for a path, or a stop that draws none. */
  readonly kind: string | null;
  readonly words: string;
  readonly box: Box;
  readonly clip: Clip;
  readonly shown: boolean;
  /** A box that clips it scrolls: the player can move the map to it. */
  readonly scrolls: boolean;
  /**
   * A stop's marks as drawn (page.ts `ATTR.stopMark`, by `ATTR.markOf`): what each marks (`left`, `waits`), the count it
   * shows, whether it is seen (shown and inside the window), and its words. Absent on a path, and in a file read before
   * the walker read them.
   */
  readonly marks?: readonly { readonly mark: string; readonly n: number | null; readonly seen: boolean; readonly words: string }[];
};

/**
 * A part of the frame's dress as drawn (page.ts `ATTR.dress`): which part, where, the words a player reads on it and the
 * kinds the word counter files them under, and each way it would pass for something to press: it is a control or holds
 * one, the pointer turns to a hand over it, or it is drawn in a control's own fill and frame.
 */
export type DressFact = {
  readonly part: string;
  readonly box: Box;
  readonly shown: boolean;
  readonly words: string;
  readonly kinds: readonly string[];
  readonly pressable: readonly string[];
};

/**
 * A line said over the stage (page.ts `ATTR.caption`): its words, how many, its box, and what of the fight it stands
 * over: `intent:<figure>`, `status:<figure>`, `plate:<figure>`, `card:<uid>`, `control:<id>`.
 */
export type CaptionFact = { readonly words: string; readonly tokens: number; readonly box: Box; readonly over: readonly string[] };

/** What the walker reads off one page. */
export type PageRead = {
  readonly page: PageFacts;
  /** What the game says of the page (`__yard.facts()`), or null when the page has no hooks. */
  readonly game: GamePageFacts | null;
  readonly controls: readonly ControlFact[];
  readonly cards: readonly CardFact[];
  readonly text: readonly TextRun[];
  readonly overlays: readonly OverlayFact[];
  readonly intents: readonly IntentFact[];
  readonly statuses: readonly StatusFact[];
  readonly plates: readonly PlateFact[];
  readonly numbers: readonly NumberFact[];
  /** The run's map as drawn: every element that draws a stop or a path. Absent in a file read before the walker read it. */
  readonly map?: { readonly stops: readonly MapPartFact[]; readonly paths: readonly MapPartFact[] };
  /** The frame's dress and the lines said over the stage, as drawn. Absent in a file read before the walker read them. */
  readonly dress?: readonly DressFact[];
  readonly captions?: readonly CaptionFact[];
  /**
   * The figures the stage draws now (`__yard.stage()`): each by its id and pose, its drawn height in window pixels (its
   * picture's own outline, the breath it is drawn at included, times every scale round the page) and how opaque it is.
   * Absent on a page with no stage, and in a file read before the walker read them.
   */
  readonly stage?: { readonly figures: readonly StageFigureFact[] };
};

/** A figure the stage draws, as `PageRead.stage` holds it. */
export type StageFigureFact = { readonly id: string; readonly pose: string; readonly h: number; readonly alpha: number };

/** One fact file: one frame at one size of the grid. */
export type FrameFacts = PageRead & {
  readonly version: typeof FACTS_VERSION;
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
  const squash = (s: string) => s.trim().replace(/\s+/g, " ");

  /** The part of a rect left inside the window and every clipping ancestor, and where it was cut. */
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
  /**
   * The drawn scale around an element: its box over its layout size, through every transform. Read on the widest box that
   * shares its scale (it and the boxes round it, up to the first one transformed or zoomed itself), since a layout size is
   * a whole number. Regression (shell-mend, 2026-12-20): read on the word's own box, the rounding alone moved a 32 px
   * word's size by 1.5%: the bench's 11 px card names read as 10.88 px and its 12 px rules as 11.97 on every phone page;
   * and stopped at a card's kind word, centred by a translate, its "skill" read as 10.91 px.
   */
  const scaleOf = (el: Element): number => {
    let widest: { readonly w: number; readonly k: number } | null = null;
    for (let e: Element | null = el; e !== null; e = e.parentElement) {
      const h = e as HTMLElement;
      if (typeof h.offsetWidth === "number" && h.offsetWidth > (widest?.w ?? 0)) widest = { w: h.offsetWidth, k: e.getBoundingClientRect().width / h.offsetWidth };
      const s = getComputedStyle(e);
      // A transform that only moves the box (a centring translate) leaves the scale it shares with the boxes round it.
      const m = /^matrix(3d)?\(([^)]*)\)$/.exec(s.transform)?.[2]?.split(",").map(Number) ?? null;
      const moves = m !== null && (m.length === 6 ? m[0] === 1 && m[1] === 0 && m[2] === 0 && m[3] === 1 : m[0] === 1 && m[1] === 0 && m[4] === 0 && m[5] === 1 && m[10] === 1);
      if ((s.transform !== "none" && !moves) || (s.scale !== "" && s.scale !== "none") || (s.zoom !== "" && s.zoom !== "1" && s.zoom !== "normal")) break;
    }
    return widest?.k ?? 1;
  };

  // What the game says of the page, where the page has the hooks.
  const game = ((): GamePageFacts | null => {
    try {
      return ((window as unknown as { __yard?: { facts?: () => GamePageFacts } }).__yard?.facts?.() ?? null) as GamePageFacts | null;
    } catch {
      return null;
    }
  })();

  const body = document.body;
  const KINDS = ["title", "newRun", "run", "fight", "reward", "service", "rest", "ending"];
  const kind = body.getAttribute("data-page-kind");
  const page = {
    kind: (kind !== null && KINDS.includes(kind) ? kind : null) as PageKind | null,
    over: body.getAttribute("data-page-over"),
    pending: body.getAttribute("data-pending"),
    busy: body.getAttribute("data-busy") === "true",
    inert: body.getAttribute("data-inert") === "true",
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
    const own = squash(el.getAttribute("aria-label") ?? el.textContent ?? "");
    return { tag: el.tagName.toLowerCase(), region: regionOf(el), label: cut(own, 30), control: controlOf(el), veil: el.closest("[data-veil]") !== null, overlay: covered === null ? null : overlayOf(el, covered) };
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
      : a("data-region") !== null ? `region:${a("data-region")}`
      : a("aria-label") !== null ? `label:${cut(a("aria-label")!, 40)}`
      : (el.textContent ?? "").trim() !== "" ? `text:${cut(squash(el.textContent ?? ""), 40)}`
      : `${tag}#${i}`;
    const n = ids.get(base) ?? 0;
    ids.set(base, n + 1);
    return n === 0 ? base : `${base}~${n + 1}`;
  };
  /**
   * How far the words in `e` stand past its box at either side, in window px, read by their line boxes: a centred line
   * wider than its box overruns both sides, which `scrollWidth` does not count at the left (ask T7-narrow-fit: "I BET I
   * CAN+" drawn as "| BET I CAN+" on a narrow face, its scroll width equal to its width).
   */
  const sidesPast = (e: Element): number => {
    const b = e.getBoundingClientRect();
    let past = 0;
    // Its words alone, by their text: a picture or a mark placed past the box on purpose is no word cut, and nor are
    // words kept for a screen reader in a box a pixel square, clipped to nothing (ui/Offer.tsx `UNSEEN`), whose line
    // boxes still run on past it (the HV check, 2026-12-12: such words in a box that clips read as cut at its side).
    const unseen = (t: Node): boolean => {
      for (let p = t.parentElement; p !== null && p !== e.parentElement; p = p.parentElement) {
        const r = p.getBoundingClientRect();
        if (r.width <= 1 && r.height <= 1) return true;
      }
      return false;
    };
    const texts = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = texts.nextNode(); n !== null; n = texts.nextNode()) {
      if ((n.textContent ?? "").trim() === "" || unseen(n)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const x of range.getClientRects()) if (x.width > 0.5 && x.height > 0.5) past = Math.max(past, x.right - b.right, b.left - x.left);
    }
    return past;
  };
  /** Whether a part of `el` that clips its overflow holds words that overflow it by more than a pixel. */
  const labelCutOf = (el: Element): boolean => {
    for (const e of [el, ...el.querySelectorAll("*")]) {
      if (e.closest("[data-card]") !== null && e !== el) continue;
      const s = getComputedStyle(e);
      if (s.overflowX === "visible" && s.overflowY === "visible") continue;
      const h = e as HTMLElement;
      if ((h.textContent ?? "").trim() === "") continue;
      // Words kept for a screen reader and never drawn (a box of a pixel, clipped to nothing: ui/Offer.tsx `UNSEEN`)
      // are not words cut: every trophy offer read as cut on its unseen separator (ask T7-unseen-cut, 2026-12-12).
      if (h.clientWidth <= 1 && h.clientHeight <= 1) continue;
      if (h.scrollWidth > h.clientWidth + 1 || h.scrollHeight > h.clientHeight + 1 || sidesPast(h) > 1) return true;
    }
    return false;
  };
  /**
   * Where a control is asked what answers there: five points of its box, and of one cut to a shape (`clip-path`) every
   * point of a grid that lies in its shape, for beside it its box is its neighbour's to answer. One that answers at none
   * is asked at the five. Regression (a lever's three wedges, 2026-12-23): they lie side by side, their boxes over each
   * other, and each was told as covered by the next at points neither of them has.
   */
  const pointsOf = (el: Element, r: DOMRect): readonly (readonly [number, number])[] => {
    if (getComputedStyle(el).clipPath === "none") return POINTS;
    const grid = Array.from({ length: 81 }, (_, i) => [0.05 + 0.1125 * (i % 9), 0.05 + 0.1125 * Math.floor(i / 9)] as const);
    const own = grid.filter(([fx, fy]) => document.elementsFromPoint(r.left + r.width * fx, r.top + r.height * fy).some((e) => el.contains(e)));
    return own.length > 0 ? own : POINTS;
  };
  const promptShown = [...document.querySelectorAll<HTMLElement>("[data-words=prompt]")].find((p) => p.checkVisibility({ visibilityProperty: true }));
  const controls = controlEls.map((el, i) => {
    const tag = el.tagName.toLowerCase();
    const r = el.getBoundingClientRect();
    const c = clipOf(r, el);
    const id = idOf(el, tag, i);
    const probes = pointsOf(el, r).map(([fx, fy]) => {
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
      if (promptShown !== undefined) why.push(`prompt: ${cut(squash(promptShown.textContent ?? ""), 80)}`);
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
      gallery: false,
      inert: el.closest("[inert]") !== null,
      disabled,
      ariaDisabled,
      href: el.getAttribute("href"),
      moveOn: el.getAttribute("data-move-on"),
      labelCut: labelCutOf(el),
      misses: probes,
      coveredBy,
      why: disabled || ariaDisabled ? why : null,
      font: words === "" ? null : r2(Number.parseFloat(getComputedStyle(el).fontSize) * scaleOf(el)),
      tip: ((): { at: "own" | "around" | "inside"; title: string; line: string } | null => {
        const said = (t: Element, at: "own" | "around" | "inside") => ({ at, title: t.getAttribute("data-tip") ?? "", line: t.getAttribute("data-tip-line") ?? "" });
        if (el.hasAttribute("data-tip")) return said(el, "own");
        const around = el.parentElement?.closest("[data-tip]") ?? null;
        if (around !== null) return said(around, "around");
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        for (const t of el.querySelectorAll("[data-tip]")) {
          const b = t.getBoundingClientRect();
          if (cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom) return said(t, "inside");
        }
        return null;
      })(),
    };
  });

  // ---- Cards: every card drawn, its zone, and its left edge as a pending choice's check reads it; none that is only set in its size for the next page (ui/card/FacesAhead.tsx).
  const cards = [...document.querySelectorAll<HTMLElement>("[data-card-uid]:not([data-faces-ahead] *)")].map((el) => {
    const uid = Number(el.getAttribute("data-card-uid"));
    const r = el.getBoundingClientRect();
    const covered = `card:${uid}`;
    const ex = r.left + Math.min(12, r.width / 4);
    const ey = r.top + r.height / 2;
    const eh = document.elementFromPoint(ex, ey);
    const eOwn = eh !== null && el.contains(eh);
    const edge = { at: [ex, ey] as const, by: hitOf(eh, eOwn || eh === null || eh.closest("[data-veil]") !== null ? null : { id: covered, el }), own: eOwn };
    const mh = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    // A card of its own row laid over its middle is a fan, not a cover: the row leaves each card's edge in sight.
    const mine = el.getAttribute("data-card-zone");
    const ofRow = (h: Element | null) => {
      const c = h?.closest("[data-card-uid]") ?? null;
      return c !== null && c !== el && c.getAttribute("data-card-zone") === mine;
    };
    const mOwn = mh !== null && (el.contains(mh) || (edge.own && ofRow(mh)));
    const coveredBy: Hit[] = [];
    if (!edge.own && edge.by !== null && !edge.by.veil) pushHit(coveredBy, edge.by);
    if (!mOwn && mh !== null && mh.closest("[data-veil]") === null) pushHit(coveredBy, hitOf(mh, { id: covered, el })!);
    // The title: each word a line breaks inside, but at a hyphen it draws or a soft hyphen's break; and whether it is cut.
    const nameEl = el.querySelector<HTMLElement>("[data-card-name]");
    const title = ((): { words: string; broken: string[]; cut: boolean } | null => {
      if (nameEl === null || !nameEl.checkVisibility({ visibilityProperty: true }) || nameEl.getClientRects().length === 0) return null;
      const broken: string[] = [];
      const walker = document.createTreeWalker(nameEl, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
        const t = n.textContent ?? "";
        // Units a line may not break inside: runs of letters between spaces, hyphens and soft hyphens.
        // Each letter's line is its own box's: a hyphen a soft hyphen draws at a line's end is reported with the letter
        // after it, before that letter's own box.
        for (const m of t.matchAll(/[^\s\-\u00ad]+/g)) {
          const tops = new Set<number>();
          for (let i = m.index; i < m.index + m[0].length; i++) {
            const range = document.createRange();
            range.setStart(n, i);
            range.setEnd(n, i + 1);
            const own = [...range.getClientRects()].filter((x) => x.width > 0.5).at(-1);
            if (own !== undefined) tops.add(Math.round(own.top + own.height / 2));
          }
          if (tops.size > 1 && Math.max(...tops) - Math.min(...tops) > 2) broken.push(m[0]);
        }
      }
      return { words: squash((nameEl.textContent ?? "").replace(/\u00ad/g, "")), broken, cut: nameEl.scrollWidth > nameEl.clientWidth + 1 || nameEl.scrollHeight > nameEl.clientHeight + 1 || sidesPast(nameEl) > 1 };
    })();
    // The rules text: how far its words stand past their box, in window px.
    const textEl = el.querySelector<HTMLElement>(".card-text");
    const wordsPast = ((): number | null => {
      if (textEl === null || !textEl.checkVisibility({ visibilityProperty: true }) || (textEl.textContent ?? "").trim() === "") return null;
      const b = textEl.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(textEl);
      let past = 0;
      for (const x of range.getClientRects()) if (x.width > 0.5 && x.height > 0.5) past = Math.max(past, x.right - b.right, b.left - x.left, x.bottom - b.bottom, b.top - x.top);
      return r2(past);
    })();
    return {
      uid,
      zone: el.getAttribute("data-card-zone") ?? "",
      ghost: el.closest("[data-drag-ghost]") !== null,
      name: cut(squash(el.getAttribute("aria-label") ?? el.textContent ?? ""), 30),
      box: boxOf(r),
      rendered: el.checkVisibility({ visibilityProperty: true }),
      edge,
      coveredBy,
      ...(title === null ? {} : { title }),
      ...(wordsPast === null ? {} : { wordsPast }),
    };
  });

  // ---- Text: every visible run, counted by where it stands.
  const cardZ = [...document.querySelectorAll<HTMLElement>("[data-card-uid]:not([data-faces-ahead] *)")].map((el) => ({ el, z: Number(getComputedStyle(el).zIndex) || 0, r: el.getBoundingClientRect() }));
  /** A word under a card drawn over its own card is not seen (a fanned hand). */
  const underLaterCard = (el: Element, r: DOMRect): boolean => {
    const card = el.closest("[data-card-uid]");
    const mine = cardZ.find((h) => h.el === card);
    if (mine === undefined) return false;
    const x = (r.left + r.right) / 2;
    const y = (r.top + r.bottom) / 2;
    return cardZ.some((h) => h.z > mine.z && x > h.r.left && x < h.r.right && y > h.r.top && y < h.r.bottom);
  };
  const kindOf = (el: Element): string => {
    const tagged = el.closest<HTMLElement>("[data-words]");
    if (tagged !== null) return tagged.getAttribute("data-words")!;
    if (el.closest("[role=tooltip]") !== null) return "tooltip";
    if (el.closest("[data-card]") !== null) return "cards";
    return "screen";
  };
  const blockOf = (el: Element): Element => {
    let e: Element = el;
    while (e.parentElement !== null && getComputedStyle(e).display.startsWith("inline")) e = e.parentElement;
    return e;
  };
  const blockIds = new Map<Element, number>();

  // The photograph, for contrast: decoded once onto a canvas.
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
  /** The run's colour against the paint around its letters; null where it is not measured. */
  const contrastOf = (el: Element, rects: readonly DOMRect[]): number | null => {
    if (photo === null || !shownOf(el)) return null;
    const s = getComputedStyle(el);
    const svg = el instanceof SVGElement;
    const m = (svg ? s.fill : s.color).match(/[\d.]+/g)?.map(Number);
    if (m === undefined || (m[3] ?? 1) < 0.99) return null;
    const lt = lum(m[0]!, m[1]!, m[2]!);
    const outline = svg && s.paintOrder.startsWith("stroke") && parseFloat(s.strokeWidth) > 0 ? s.stroke.match(/^rgb\(([\d.]+), ([\d.]+), ([\d.]+)\)$/)?.slice(1).map(Number) : undefined;
    if (outline !== undefined) return r2(ratio(lt, lum(outline[0]!, outline[1]!, outline[2]!)));
    for (const whole of rects) {
      // What is seen of the line: a run a scroller or the window cuts is read on its part in view (the HH check,
      // 2026-12-09: a card's "1" half under a drawer's scrolling edge was sampled over the drawer's frame and read 1:1).
      const r = clipOf(whole, el).seen;
      if (r.right - r.left < 1 || r.bottom - r.top < 1) continue;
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

  // Ink past a clipping box (TextRun.inkCut): each line's letters measured in their own font.
  const inkPen = document.createElement("canvas").getContext("2d");
  /** The boxes that clip an element's overflow on the vertical, nearest first; a scroller's is not one (it scrolls). */
  const clipBoxes = (el: Element): DOMRect[] => {
    const out: DOMRect[] = [];
    for (let e: Element | null = el; e !== null && e !== document.documentElement; e = e.parentElement) {
      const oy = getComputedStyle(e).overflowY;
      if (oy === "hidden" || oy === "clip") out.push(e.getBoundingClientRect());
    }
    return out;
  };
  /** The vertical span of `words`' ink on a line whose content box starts at `top`, in window px. */
  const inkSpan = (words: string, top: number, k: number): { readonly top: number; readonly bottom: number } | null => {
    if (inkPen === null || words.trim() === "") return null;
    const m = inkPen.measureText(words);
    const base = top + m.fontBoundingBoxAscent * k;
    return { top: base - m.actualBoundingBoxAscent * k, bottom: base + m.actualBoundingBoxDescent * k };
  };
  const INK_SLACK = 0.1;
  const inkCutOf = (el: Element, node: Text, rects: readonly DOMRect[]): boolean => {
    if (inkPen === null || rects.length === 0) return false;
    const boxes = clipBoxes(el);
    if (boxes.length === 0) return false;
    const st = getComputedStyle(el);
    inkPen.font = st.font !== "" ? st.font : `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    const k = scaleOf(el);
    const past = (span: { readonly top: number; readonly bottom: number }) => boxes.some((b) => span.top < b.top - INK_SLACK || span.bottom > b.bottom + INK_SLACK);
    // The whole run's ink on every line first; only a run that may be cut is read line by line.
    const whole = rects.map((r) => inkSpan(node.data, r.top, k)).filter((x) => x !== null);
    if (!whole.some(past)) return false;
    const lines: string[] = rects.map(() => "");
    const range = document.createRange();
    for (let i = 0; i < node.data.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getClientRects()[0];
      if (r === undefined) continue;
      const mid = (r.top + r.bottom) / 2;
      const at = rects.findIndex((l) => mid >= l.top && mid <= l.bottom);
      if (at >= 0) lines[at] = `${lines[at] ?? ""}${node.data.charAt(i)}`;
    }
    return rects.some((r, i) => {
      const span = inkSpan(lines[i]!, r.top, k);
      return span !== null && past(span);
    });
  };

  const text: TextRun[] = [];
  const textEls: Element[] = [];
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
    const node = n as Text;
    const el = node.parentElement;
    // A card the effects overlay flies (`[data-fx]`) is not at rest and no part of the screen's words (ask beast T7-fx-words).
    if (el === null || !/[\p{L}\d]/u.test(node.data) || el.closest("script, style, noscript, [data-fx]") !== null) continue;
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
    if (tokens.length > 0 && (kind === "screen" || kind === "cards")) {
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
    const over = mid === null || el.contains(mid) || mid.contains(el) ? null : hitOf(mid, { id: `text:${cut(squash(words), 30)}`, el });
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
      ...(el.closest("button:disabled, [aria-disabled=true]") === null && (el.closest("[inert]") === null || el.closest("button, [data-control]") === null) ? {} : { off: true as const }),
      // Every line of a run in view, a line its box hides whole included: words cut away are cut.
      ...(el instanceof SVGElement || !inkCutOf(el, node, rects) ? {} : { inkCut: true as const }),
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

  // ---- Intents, statuses and plates as drawn.
  const first = (t: string): number | null => {
    const m = t.match(/\d+/);
    return m === null ? null : Number(m[0]);
  };
  const numOf = (el: Element): number | null => {
    const clone = el.cloneNode(true) as Element;
    for (const x of clone.querySelectorAll(".sr-only")) x.remove();
    return first(clone.textContent ?? "");
  };
  const intAttr = (el: Element, name: string): number | null => {
    const v = el.getAttribute(name);
    return v === null || v === "" || !Number.isFinite(Number(v)) ? null : Number(v);
  };
  const intents = [...document.querySelectorAll("[data-intent-of]")].filter(shownOf).map((el) => ({
    of: el.getAttribute("data-intent-of")!,
    box: boxOf(el.getBoundingClientRect()),
    chips: [...el.querySelectorAll("[data-chip-glyph], [data-chip-n]")].map((c) => ({
      glyph: c.getAttribute("data-chip-glyph") || null,
      n: intAttr(c, "data-chip-n"),
      times: intAttr(c, "data-chip-times"),
      text: cut((c.textContent ?? "").trim(), 30),
      box: boxOf(c.getBoundingClientRect()),
    })),
  }));
  const ownerOf = (el: Element): string => el.closest("[data-status-of]")?.getAttribute("data-status-of") ?? regionOf(el) ?? "page";
  const countOf = (el: Element): { readonly count?: "none" | "adds" } => {
    const v = el.getAttribute("data-status-count");
    return v === "none" || v === "adds" ? { count: v } : {};
  };
  const statuses = [...document.querySelectorAll("[data-status]")].filter(shownOf).map((el) => ({ owner: ownerOf(el), status: el.getAttribute("data-status")!, shown: numOf(el), ...countOf(el), box: boxOf(el.getBoundingClientRect()) }));
  const plates = [...document.querySelectorAll("[data-plate-of]")].filter(shownOf).map((el) => ({ of: el.getAttribute("data-plate-of")!, box: boxOf(el.getBoundingClientRect()) }));

  // ---- Numbers: every visible run with a digit; a marked one (`data-value-of`) beside the engine's value.
  const truth = game?.truth ?? {};
  const ownerRun = (i: number): Element | null => textEls[i]!.closest("[data-value-of]");
  // What each marked element shows: its visible runs in order, a screen reader's left out.
  const shownIn = new Map<Element, string[]>();
  text.forEach((t, i) => {
    const owner = ownerRun(i);
    if (owner === null) return;
    const aside = textEls[i]!.closest(".sr-only");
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
    const n = first(shown);
    if (n === null) return;
    const field = owner.getAttribute("data-value-of")!;
    const v = truth[field];
    numbers.push({ text: cut(shown, 30), shown: n, field, engine: typeof v === "number" ? v : null, box: boxOf(owner.getBoundingClientRect()) });
  });

  // ---- The run's map: every element that draws a stop or a path (page.ts ATTR.stop, ATTR.path).
  const mapPart = (el: Element, id: string, kind: string | null) => {
    const r = el.getBoundingClientRect();
    const c = clipOf(r, el);
    let scrolls = false;
    for (let e = el.parentElement; e !== null; e = e.parentElement) if (/(auto|scroll)/.test(getComputedStyle(e).overflowX + getComputedStyle(e).overflowY)) scrolls = true;
    const words = squash([el.textContent ?? "", el.getAttribute("aria-label") ?? "", el.getAttribute("data-tip") ?? "", el.getAttribute("title") ?? "", el.querySelector("title")?.textContent ?? ""].join(" "));
    // A straight path drawn in SVG has no width or no height: its geometry, not its stroke, is its box.
    return { id, kind, words: cut(words, 120), box: boxOf(r), clip: clipName(c.byWindow, c.byAncestor), shown: shownOf(el) && r.width + r.height > 0, scrolls };
  };
  // A stop's marks are drawn beside it (a stop walked past fades, its mark does not): read by the stop they name.
  const marksOf = (id: string) =>
    [...document.querySelectorAll("[data-stop-mark]")]
      .filter((el) => el.getAttribute("data-mark-of") === id)
      .map((el) => {
        const r = el.getBoundingClientRect();
        const c = clipOf(r, el);
        const n = el.getAttribute("data-mark-n");
        return { mark: el.getAttribute("data-stop-mark") ?? "", n: n === null ? null : Number(n), seen: shownOf(el) && r.width * r.height > 0 && clipName(c.byWindow, c.byAncestor) === "none", words: cut(squash([el.textContent ?? "", el.getAttribute("aria-label") ?? "", el.getAttribute("data-tip") ?? ""].join(" ")), 120) };
      });
  const map = {
    stops: [...document.querySelectorAll("[data-stop]")].map((el) => {
      const id = el.getAttribute("data-stop")!;
      const marks = marksOf(id);
      return { ...mapPart(el, id, el.getAttribute("data-stop-kind")), ...(marks.length === 0 ? {} : { marks }) };
    }),
    paths: [...document.querySelectorAll("[data-path]")].map((el) => mapPart(el, el.getAttribute("data-path")!, null)),
  };

  // ---- The words a player reads on each control: its own visible runs (page.ts; `screen.dress` reads a fight's). A run
  // in clear ink, or ink nearly clear, is on the page and read by no one (the HP check: END TURN's words made
  // transparent beside its picture passed as said).
  const clearInk = (c: string): boolean => {
    const m = c.match(/[\d.]+/g);
    return /^rgba/.test(c) && m !== null && m.length >= 4 && Number(m[3]) < 0.25;
  };
  const saidOf = controls.map((): string[] => []);
  text.forEach((t, j) => {
    const at = controlOf(textEls[j]!);
    if (at !== null && t.tokens.length > 0 && !clearInk(t.colour)) saidOf[at]!.push(t.text);
  });
  const controlsSaid = controls.map((c, i) => ({ ...c, said: cut(saidOf[i]!.join(" "), 60) }));

  // ---- The frame's dress and the lines said over the stage (page.ts ATTR.dress, ATTR.caption).
  const paint = (el: Element) => {
    const st = getComputedStyle(el);
    const clear = (c: string) => c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c);
    return { fill: clear(st.backgroundColor) ? null : st.backgroundColor, frame: parseFloat(st.borderTopWidth) > 0 && st.borderTopStyle !== "none" && !clear(st.borderTopColor) ? st.borderTopColor : null, cursor: st.cursor };
  };
  // A control's own look, from every enabled control drawn with a fill and a frame (none of the dress).
  const looks = new Set<string>();
  for (const el of controlEls) {
    if (el.closest("[data-dress]") !== null || (el as HTMLButtonElement).disabled === true) continue;
    const p = paint(el);
    if (p.fill !== null && p.frame !== null) looks.add(`${p.fill}|${p.frame}`);
  }
  const textOf = (el: Element): readonly number[] => text.flatMap((_, j) => (el.contains(textEls[j]!) ? [j] : []));
  const dress = [...document.querySelectorAll("[data-dress]")].map((el) => {
    const runs = textOf(el);
    const pressable: string[] = [];
    if (controlOf(el) !== null || el.querySelector(CONTROL) !== null) pressable.push("it is a control, or holds one");
    for (const e of [el, ...el.querySelectorAll("*")]) {
      const p = paint(e);
      if (p.cursor === "pointer" && !pressable.includes("the pointer turns to a hand over it")) pressable.push("the pointer turns to a hand over it");
      if (p.fill !== null && p.frame !== null && looks.has(`${p.fill}|${p.frame}`) && !pressable.includes("it is drawn in a control's fill and frame")) pressable.push("it is drawn in a control's fill and frame");
    }
    return {
      part: el.getAttribute("data-dress") ?? "",
      box: boxOf(el.getBoundingClientRect()),
      shown: shownOf(el),
      words: cut(runs.map((j) => text[j]!.text).join(" "), 80),
      kinds: [...new Set(runs.filter((j) => text[j]!.tokens.length > 0).map((j) => String(text[j]!.kind)))],
      pressable,
    };
  });
  const meets = (a: Box, b: Box) => a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;
  const fightParts: { readonly id: string; readonly box: Box }[] = [
    ...intents.map((x) => ({ id: `intent:${x.of}`, box: x.box })),
    ...statuses.map((x) => ({ id: `status:${x.owner}`, box: x.box })),
    ...plates.map((x) => ({ id: `plate:${x.of}`, box: x.box })),
    ...cards.filter((x) => x.rendered && !x.ghost).map((x) => ({ id: `card:${x.uid}`, box: x.box })),
    ...controls.filter((x) => x.shown && x.rendered && x.box.w > 0).map((x) => ({ id: `control:${x.id}`, box: x.box })),
  ];
  const captions = [...document.querySelectorAll<HTMLElement>("[data-caption]")].filter(shownOf).map((el) => {
    const box = boxOf(el.getBoundingClientRect());
    const runs = textOf(el);
    return { words: cut(runs.map((j) => text[j]!.text).join(" "), 120), tokens: runs.reduce((n, j) => n + text[j]!.tokens.length, 0), box, over: [...new Set(fightParts.filter((x) => meets(x.box, box)).map((x) => x.id))] };
  });

  // ---- The stage's figures as drawn now: their heights, from the stage's own probe (its boxes are in design pixels).
  const stage = ((): { figures: StageFigureFact[] } | null => {
    try {
      const probe = (window as unknown as { __yard?: { stage?: () => StageProbe | null } }).__yard?.stage?.() ?? null;
      if (probe === null) return null;
      const k = page.app?.k ?? 1;
      return { figures: probe.figures.flatMap((f) => (f.box === null ? [] : [{ id: f.id, pose: f.pose, h: Math.round(f.box.h * k * 10) / 10, alpha: f.alpha }])) };
    } catch {
      return null;
    }
  })();

  return { page, game, controls: controlsSaid, cards, text, overlays, intents, statuses, plates, numbers, map, dress, captions, ...(stage === null ? {} : { stage }) };
}

// ---------------------------------------------------------------------------
// Verdicts from facts: what the frames pass prints.

const round = Math.round;

/** A fight at rest: the fight's page, with no panel pressed anywhere over it. */
export const fightAtRest = (f: PageRead): boolean => f.page.kind === "fight" && f.page.over === null;

const TURN_NUMBER = /\bturn\s*\d+\b/i;

/**
 * Whether a run of text reads as the game's turn clock. With no words from the game it is the walker's own reading (a
 * turn number, or the word Heat: the first game's clock). A game that names its clock's words (`clockWords`, possibly
 * none) is read by those and a turn number alone, so a game whose Heat is a colour of mana may name it on a fight
 * (ask T6-heat-word).
 */
function isClock(r: TextRun, words: readonly string[] | undefined): boolean {
  if (words === undefined) return r.clock;
  if (r.tokens.length === 0 || r.kind === "rules") return false;
  if (TURN_NUMBER.test(r.text)) return true;
  const said = r.tokens.map((w) => w.toLowerCase().replace(/[^\p{L}\d]/gu, ""));
  return words.some((w) => said.includes(w.toLowerCase()));
}

/**
 * The words at rest against the page's budget. A fight at rest holds the screen's and the cards' words to `fightBudget`
 * (the owner's, harness/targets.ts `screen.words-at-rest-fight`), with no block of five words and no turn number or
 * Heat; any other page holds its screen's and story's words to the budget the game gives its kind (`facts().budget`;
 * none, no limit) and shows no turn number.
 */
export function wordsProblems(f: PageRead, fightBudget: number): string[] {
  const { page } = f;
  const of = (k: string) => f.text.filter((r) => r.kind === k).flatMap((r) => r.tokens);
  const screen = of("screen");
  const story = of("story");
  const clock = [...page.turnMarks, ...f.text.filter((r) => isClock(r, f.game?.clockWords)).map((r) => `"${r.text}"`)];
  if (fightAtRest(f)) {
    const cards = of("cards");
    const atRest = screen.length + cards.length;
    const blocks = new Map<number, string[]>();
    for (const r of f.text) if (r.block !== null) blocks.set(r.block, [...(blocks.get(r.block) ?? []), ...r.tokens]);
    const long = [...blocks.values()].filter((w) => w.length >= 5);
    return [
      ...(atRest > fightBudget ? [`${atRest} words at rest (screen ${screen.length} + cards ${cards.length}): ${[...screen, ...cards].join(" ")}`] : []),
      ...long.map((w) => `a block of ${w.length} words: ${w.join(" ")}`),
      ...clock.map((c) => `a turn number or Heat: ${c}`),
    ];
  }
  const words = screen.length + story.length;
  const budget = f.game?.budget ?? null;
  const name = page.over ?? page.kind ?? "page";
  if (budget !== null && words > budget) return [`${words} words on ${name} over ${budget}: ${[...screen, ...story].join(" ")}`];
  return clock.map((c) => `a turn number: ${c}`);
}

/**
 * Every control stands inside the window, but for those in a scroller or a gallery; so does a mark with a tooltip, which
 * a player reaches by hovering or by Tab (ask delve T5-offscreen-marks: the fire mark beside the course stood at x -24
 * and passed, since only buttons, controls and links were read).
 */
export function offScreenProblems(f: PageRead): string[] {
  const { w, h } = f.page.window;
  const out: string[] = [];
  for (const c of f.controls) {
    if (!(c.tag === "button" || "control" in c.attrs || (c.tag === "a" && c.href !== null) || c.kind === "focusable" || "tip" in c.attrs)) continue;
    if (!c.shown || c.box.w === 0 || c.box.h === 0 || c.gallery || c.scroller) continue;
    const r = c.box;
    if (r.x < -1 || r.y < -1 || r.x + r.w > w + 1 || r.y + r.h > h + 1) out.push(`"${(c.text || c.aria || c.attrs["tip"] || c.id).slice(0, 30)}" stands off the window (${round(r.x)},${round(r.y)} to ${round(r.x + r.w)},${round(r.y + r.h)})`);
  }
  return out;
}

const hitWords = (by: Hit | null): string => (by === null ? "nothing (cut by its box)" : `<${by.tag}${by.region === null ? "" : ` in ${by.region}`}>`);

/** Each enabled control that moves the game on stands whole inside the window, and nothing covers it. */
export function moveOnProblems(f: PageRead): string[] {
  if (f.page.over !== null) return [];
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

/** The cards a pending choice must leave drawn and uncovered: those in the zones the game names (`facts().reach`). */
export function reachCards(f: PageRead): readonly CardFact[] {
  const zones = f.game?.reach ?? [];
  return f.cards.filter((c) => !c.ghost && zones.includes(c.zone));
}

/** During a pending choice in a fight at rest, every card in reach is drawn and nothing but a veil stands over its edge. */
export function reachProblems(f: PageRead): string[] {
  const choice = f.page.pending;
  if (choice === null || !fightAtRest(f)) return [];
  const out: string[] = [];
  for (const card of reachCards(f)) {
    if (!card.rendered) {
      out.push(`card ${card.name} is not drawn during the ${choice} choice`);
      continue;
    }
    const by = card.edge.by;
    if (by === null || (!by.veil && !card.edge.own)) out.push(`card ${card.name} is covered during the ${choice} choice${by === null ? "" : ` (by ${hitWords(by)})`}`);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Readings a screen check makes of a fact file.

/** Controls whose box stands outside the window, by more than `slack` pixels. */
/** Controls whose words are cut inside them (`labelCut`). */
export function cutLabels(f: PageRead): readonly ControlFact[] {
  return f.controls.filter((c) => c.shown && c.labelCut === true);
}

export function outsideWindow(f: PageRead, slack = 0.5): readonly ControlFact[] {
  const { w, h } = f.page.window;
  return f.controls.filter((c) => c.box.x < -slack || c.box.y < -slack || c.box.x + c.box.w > w + slack || c.box.y + c.box.h > h + slack);
}

/** Every element a card has over it, by uid. */
export function cardCovers(f: PageRead): ReadonlyMap<number, readonly Hit[]> {
  return new Map(f.cards.filter((x) => x.coveredBy.length > 0).map((x) => [x.uid, x.coveredBy]));
}

/** Marked numbers whose shown value is not the engine's. */
export function untrueNumbers(f: PageRead): readonly NumberFact[] {
  return f.numbers.filter((n) => n.field !== null && n.engine !== null && n.shown !== n.engine);
}

/** What a frame shows wrong by the walker's verdicts, each sentence with the verdict's name. */
export function pageProblems(f: PageRead, fightBudget: number): string[] {
  return [
    ...wordsProblems(f, fightBudget).map((p) => `words: ${p}`),
    ...offScreenProblems(f).map((p) => `off-screen: ${p}`),
    ...moveOnProblems(f).map((p) => `move-on: ${p}`),
    ...reachProblems(f).map((p) => `reach: ${p}`),
    ...untrueNumbers(f).map((n) => `truth: ${n.field} shows ${n.shown}, the engine says ${n.engine}`),
  ];
}
