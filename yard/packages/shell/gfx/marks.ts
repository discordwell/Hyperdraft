// What a page marks and what it leaves plain, read in the page (the kit's GRAMMAR.md; the harness's explanation pass,
// loops/explain-facts.ts): the words it draws, sentence by sentence, with the runs a term's mark covers; the things that
// look like they mean something and carry no mark; the symbols it draws and what each stands for; and the cards it shows
// to pick from. `collectMarks` runs in the page (it is handed to `page.evaluate` whole, so it reads nothing outside
// itself); the checks it feeds read its record in Node:
//   screen.keyword-marked                 `sentences` against the game's registry (packages/wiki/src/registry.ts)
//   screen.hover-tooltip-click-wiki       `unmarked`, the census of things with no mark
//   screen.right-click-shows-upgrades     `cards`, the faces shown and those marked as a pick
//   screen.one-symbol-a-kind-everywhere   `symbols`, each drawing with the anchor it stands in

import type { ExplainFault, ExplainSpot } from "./explain.ts";

/** Bumped when what `collectMarks` reads changes: a record read by another reads again. */
export const MARKS_VERSION = 3;

/**
 * A run of a sentence drawn under a term's mark: `[data-term]`, a status chip's `[data-term-of]`, `[data-thing="t:<id>"]`,
 * or in the wiki a link to the term's page (`[data-wiki-link="t:<id>"]`, which takes a press to it).
 */
export type MarkedRun = { readonly from: number; readonly to: number; readonly term: string };

/**
 * One sentence as drawn: the words of a block (the nearest element laid out as a block, flex or grid, not inline), its
 * runs under a term's mark, and the page it stands in, where it stands in one: the wiki's page open (`[data-wiki-page]`)
 * or an explanation's (`[data-explain-page]`), which excuse their own term. Words read inside what is open (`open`: an
 * explanation, or the wiki over the game) say what that explains (`explains`: its title), whose own words they are.
 */
export type Sentence = {
  readonly text: string;
  readonly marks: readonly MarkedRun[];
  readonly within: string | null;
  readonly region: string | null;
  readonly open?: "explanation" | "wiki";
  readonly explains?: string | null;
};

/**
 * A thing that looks like it means something and carries no mark (no `[data-term]`, `[data-thing]` or `[data-term-of]`
 * on it or round it): a card face, a glyph or a named image (alt, title or label), an element with a `title` or an `aria-label`, or an anchor of
 * words (`[data-tip]`) that is no control. A control (a button, a link, a `data-control`) is the control's own: its icon
 * and its label are not counted. A card offered (`[data-pick]`) is its offer's; a glyph, a picture or a label in a card
 * face or an anchor of words is theirs (the anchor is counted once, as `explained`); a label of a set of controls (a
 * radio group) is theirs; a glyph beside words in its own row is their icon.
 */
export type Unmarked = { readonly what: "card" | "glyph" | "image" | "titled" | "explained"; readonly name: string; readonly region: string | null };

/** What a drawn symbol stands in: the nearest anchor round it, by its mark. */
export type SymbolAnchor =
  | { readonly by: "term"; readonly term: string }
  | { readonly by: "thing"; readonly page: string }
  | { readonly by: "card"; readonly kind: string }
  | { readonly by: "intent"; readonly title: string }
  | { readonly by: "tip"; readonly title: string }
  /** One of several symbols in one anchor of words ("Remove a card: 75 gold" with a card and a coin): a part of what it says, no meaning of its own. */
  | { readonly by: "part"; readonly title: string }
  | { readonly by: "none" };

/**
 * A symbol as drawn: what is drawn (`drawing`, a hash of the glyph's SVG markup, the image's source or the picture's
 * url; `how` says which), a name to say it by (the glyph's name, the file), and the anchor it stands in.
 */
export type SymbolRead = { readonly drawing: string; readonly how: "svg" | "img" | "background"; readonly name: string; readonly anchor: SymbolAnchor };

/** The cards a page shows outside the hand: faces in sight, and how many of them are marked as a pick (`[data-pick]`). */
export type CardsShown = { readonly faces: number; readonly picks: number };

/**
 * A spot the walks may take, by `spotKey` (explain.ts): what is in sight to explain on the page. A `tip` is an anchor of
 * words with no mark (the census's `explained`): it has no page, and a hover or a tap must still show its words. `hid`:
 * drawn, and out of reach at rest, as explain.ts `spotsOf` takes a spot (its centre out of the window, or under something
 * else there: a scene's picture, a layer's button), so no walk takes it on this frame; `under`, what keeps it so (what
 * stands on its centre, or the window's edge), and `clear` where that draws nothing there (no colour, picture, border
 * or words of its own) and takes the pointer: the spot is in sight, and no pointer reaches it.
 */
export type SpotSeen = { readonly key: string; readonly kind: ExplainSpot["kind"]; readonly page: string | null; readonly name: string; readonly hid?: true; readonly under?: string; readonly clear?: true };

export type MarksRead = {
  readonly version: number;
  readonly sentences: readonly Sentence[];
  readonly unmarked: readonly Unmarked[];
  readonly symbols: readonly SymbolRead[];
  readonly cards: CardsShown;
  readonly spots: readonly SpotSeen[];
  /** Canvases drawn in the app: what they draw is no element, and no symbol in them is read. */
  readonly canvases: number;
};

/**
 * The marks a page draws (runs in the page). `scope` "open": only the words inside what is open over the page (each
 * explanation, and the wiki), with what each explains, and nothing else read; a walk reads them while it holds one open.
 * "words": the page's words alone, with no census, symbols or spots (the phone's frames at rest).
 */
export function collectMarks(scope: "page" | "open" | "words" | void = "page"): MarksRead {
  const ACTING = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary";
  const MARK = "[data-term], [data-thing], [data-term-of]";
  const OFF = "[data-region=wiki], [data-explain]";
  // A line of the story (a caption, a scene, an introduction, an event's telling) says no rule and marks no term, by the
  // kit's rule of 2026-12-22: its words are its people's, "a brand-new fire door" is no Door. Its sentences are not read.
  const STORY = '[data-words="line"], [data-words="story"]';
  const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "TITLE", "TEXTAREA", "INPUT", "SELECT", "OPTION", "svg", "title", "desc"]);
  const app = document.querySelector("[data-region=app]") ?? document.body;
  const styles = new Map<Element, CSSStyleDeclaration>();
  const style = (el: Element): CSSStyleDeclaration => {
    let s = styles.get(el);
    if (s === undefined) {
      s = getComputedStyle(el);
      styles.set(el, s);
    }
    return s;
  };
  const shown = (el: Element): boolean => {
    if (el.closest('[aria-hidden="true"]') !== null) return false;
    const v = (el as HTMLElement).checkVisibility?.({ visibilityProperty: true, opacityProperty: true });
    if (v === false) return false;
    const r = el.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1;
  };
  const regionOf = (el: Element): string | null => el.closest("[data-region]:not([data-region=app])")?.getAttribute("data-region") ?? null;
  const termOf = (el: Element): string | null => {
    const m = el.closest("[data-term], [data-term-of], [data-thing^='t:'], [data-wiki-link^='t:']");
    if (m === null) return null;
    return m.getAttribute("data-term") ?? m.getAttribute("data-term-of") ?? (m.getAttribute("data-thing") ?? m.getAttribute("data-wiki-link") ?? "").slice(2);
  };
  const blockOf = (el: Element): Element => {
    for (let at: Element | null = el; at !== null; at = at.parentElement) {
      const d = style(at).display;
      if (!d.startsWith("inline") && d !== "contents") return at;
    }
    return document.body;
  };
  const hash = (s: string): string => {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };

  // The words, block by block, in the page's order.
  type Run = { text: string; term: string | null };
  const blocks = new Map<Element, Run[]>();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seenShown = new Map<Element, boolean>();
  for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
    const parent = n.parentElement;
    const data = n.nodeValue ?? "";
    if (parent === null || data.trim() === "") continue;
    if (SKIP_TAGS.has(parent.tagName) || parent.closest("svg") !== null) continue;
    if (scope === "open" && parent.closest(OFF) === null) continue;
    if (parent.closest(STORY) !== null) continue;
    let vis = seenShown.get(parent);
    if (vis === undefined) {
      vis = shown(parent);
      seenShown.set(parent, vis);
    }
    if (!vis) continue;
    const b = blockOf(parent);
    let runs = blocks.get(b);
    if (runs === undefined) {
      runs = [];
      blocks.set(b, runs);
    }
    runs.push({ text: data, term: termOf(parent) });
  }
  const sentences: Sentence[] = [];
  const said = new Set<string>();
  for (const [b, runs] of blocks) {
    let text = "";
    const marks: MarkedRun[] = [];
    for (const r of runs) {
      let t = r.text.replace(/\s+/g, " ");
      if (text.endsWith(" ") && t.startsWith(" ")) t = t.slice(1);
      if (t === "") continue;
      if (r.term !== null) marks.push({ from: text.length, to: text.length + t.length, term: r.term });
      text += t;
    }
    const lead = text.length - text.trimStart().length;
    const trimmed = text.trim();
    if (!/[\p{L}]/u.test(trimmed)) continue;
    const within = b.closest("[data-wiki-page]")?.getAttribute("data-wiki-page") ?? b.closest("[data-explain-page]")?.getAttribute("data-explain-page") ?? null;
    const explanation = b.closest("[data-explain]");
    const wiki = explanation === null ? b.closest("[data-region=wiki]") : null;
    const open = explanation !== null ? ("explanation" as const) : wiki !== null ? ("wiki" as const) : null;
    // What the open thing explains: the explanation's title, or the wiki page's heading (its first line of display words).
    const explains = explanation !== null ? explanation.getAttribute("data-tip-open") : wiki !== null ? (b.closest("[data-wiki-page]")?.querySelector("h1, h2, h3, .display")?.textContent?.trim() ?? null) : null;
    const key = `${within ?? ""}\u0000${explains ?? ""}\u0000${trimmed}`;
    if (said.has(key)) continue;
    said.add(key);
    sentences.push({ text: trimmed, marks: marks.map((m) => ({ from: Math.max(0, m.from - lead), to: Math.min(trimmed.length, m.to - lead), term: m.term })).filter((m) => m.to > m.from), within, region: regionOf(b), ...(open === null ? {} : { open, explains }) });
  }
  if (scope === "open" || scope === "words") return { version: 3, sentences, unmarked: [], symbols: [], cards: { faces: 0, picks: 0 }, spots: [], canvases: 0 };

  // The census: what looks like it means something and carries no mark.
  const unmarked: Unmarked[] = [];
  const counted = new Set<string>();
  const count = (what: Unmarked["what"], name: string, el: Element) => {
    const key = `${what}\u0000${name}`;
    if (counted.has(key)) return;
    counted.add(key);
    unmarked.push({ what, name: name.slice(0, 60), region: regionOf(el) });
  };
  const free = (el: Element): boolean => el.closest(OFF) === null && el.closest(MARK) === null && shown(el);
  // A glyph beside words in its own row (a key's "Fight", a day's "Day 5: The Boss") is the icon of those words, which say
  // what it means; one beside a number alone (a chip's "3") or nothing says nothing. The row is the glyph's nearest
  // wrapper no taller than three glyphs that holds words, going up only past wrappers that add no other symbol (a bar's
  // other items' words are not its). Regression (harness-words, 2026-12-21): only-skating's, beast's and last-train's
  // map keys, each kind's glyph beside its word, were counted glyph by glyph.
  const labelled = (el: Element): boolean => {
    const h = el.getBoundingClientRect().height;
    const symbols = (a: Element) => a.querySelectorAll("svg[data-glyph]").length;
    for (let a: Element | null = el.parentElement, up = 0; a !== null && up < 3; up++) {
      if (a.getBoundingClientRect().height > 3 * h) return false;
      const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n !== null; n = w.nextNode()) if (n.parentElement?.closest("svg") == null && /\p{L}/u.test(n.nodeValue ?? "")) return true;
      const next: Element | null = a.parentElement;
      if (next === null || symbols(next) !== symbols(a)) return false;
      a = next;
    }
    return false;
  };
  // A card offered is marked by its offer (`data-pick`): its held explanation is the way to its page (GRAMMAR rules 6, 7).
  for (const el of app.querySelectorAll("[data-card]")) if (free(el) && el.closest("[data-pick]") === null) count("card", el.getAttribute("data-card") ?? "", el);
  // A glyph or a picture in an anchor of words is the anchor's part: the anchor is counted, once. So is one in a named
  // picture (a `role=img` with a label, as a rest's "Healed 15" round its glyph and its number): the picture is counted.
  for (const el of app.querySelectorAll("svg[data-glyph], img, [role=img]")) {
    if (!free(el) || el.closest("[data-card]") !== null || el.closest(ACTING) !== null || el.closest("[data-tip]") !== null) continue;
    if (el.parentElement?.closest("[role=img][aria-label], [role=img][title]") != null) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) continue;
    // A picture says something where it is named (its alt, title or label); one with none is the page's art.
    const named = el.getAttribute("aria-label") || el.getAttribute("alt") || el.getAttribute("title") || "";
    const glyph = el.getAttribute("data-glyph");
    if (glyph === null && named === "") continue;
    if (glyph !== null && labelled(el)) continue;
    count(glyph === null ? "image" : "glyph", glyph ?? named, el);
  }
  // An anchor or a label round a mark is the mark's: what it holds says what it means. A label round a control, or of a
  // set of controls (a radio group, a tab list), is the control's; a label in a card face or an anchor of words is theirs.
  const SETS = ["group", "radiogroup", "radio", "tablist", "tab", "tabpanel", "menu", "menubar", "menuitem", "slider", "switch", "checkbox", "option", "listbox", "combobox", "grid", "row", "cell", "table", "tree", "treeitem", "heading", "region", "dialog", "navigation", "main", "list", "listitem", "toolbar", "status", "log", "alert", "progressbar", "presentation", "none"];
  for (const el of app.querySelectorAll("[title], [aria-label]")) {
    if (!free(el) || el.querySelector(MARK) !== null || el.matches(ACTING) || el.closest(ACTING) !== null || el.querySelector(ACTING) !== null || el.hasAttribute("data-region")) continue;
    if (el.matches("svg[data-glyph], img, [role=img], [data-card]") || el.closest("[data-card], [data-tip]") !== null) continue;
    const role = el.getAttribute("role");
    if (role !== null && SETS.includes(role)) continue;
    count("titled", el.getAttribute("title") ?? el.getAttribute("aria-label") ?? "", el);
  }
  for (const el of app.querySelectorAll("[data-tip]")) {
    // An anchor round a card face is the card's: the face is counted.
    if (!free(el) || el.querySelector(MARK) !== null || el.matches(ACTING) || el.closest(ACTING) !== null || el.closest("[data-card]") !== null || el.querySelector("[data-card]") !== null) continue;
    count("explained", el.getAttribute("data-tip") ?? "", el);
  }

  // The symbols, each with the anchor it stands in.
  const symbols: SymbolRead[] = [];
  const drawn = new Set<string>();
  const anchorOf = (el: Element): SymbolAnchor => {
    const a = el.closest("[data-term], [data-term-of], [data-thing], [data-chip-glyph], [data-tip], [data-card]");
    if (a === null) return { by: "none" };
    const term = a.getAttribute("data-term") ?? a.getAttribute("data-term-of");
    if (term !== null) return { by: "term", term };
    const thing = a.getAttribute("data-thing");
    const kinds = new Set([...a.querySelectorAll("svg[data-glyph]")].map((g) => g.getAttribute("data-glyph") ?? ""));
    // One of several symbols in a thing's anchor is a part of what it says too. Regression (harness-words verify r4):
    // delve's chip "This Work wakes something" draws a noise and an arrival and opens Work's page, and each was called
    // a second drawing of Work.
    if (thing !== null && !(a.hasAttribute("data-card") && thing.startsWith("c:"))) return kinds.size > 1 ? { by: "part", title: a.getAttribute("data-tip") ?? thing } : { by: "thing", page: thing };
    // A glyph on a card face, in no word of its text, is the card's kind's.
    if (a.hasAttribute("data-card")) return { by: "card", kind: a.getAttribute("data-card-kind") ?? "" };
    if (a.hasAttribute("data-chip-glyph")) return { by: "intent", title: a.getAttribute("data-tip") ?? a.getAttribute("data-chip-glyph") ?? "" };
    const title = a.getAttribute("data-tip") ?? "";
    return kinds.size > 1 ? { by: "part", title } : { by: "tip", title };
  };
  const keep = (s: SymbolRead) => {
    const k = `${s.drawing}\u0000${JSON.stringify(s.anchor)}`;
    if (drawn.has(k)) return;
    drawn.add(k);
    symbols.push(s);
  };
  for (const el of app.querySelectorAll("svg[data-glyph]")) {
    if (el.closest(OFF) !== null || !shown(el)) continue;
    // What is drawn: the shapes inside, without their names (ids, titles) and their paint (a glyph greyed out or tinted
    // is the same glyph).
    const body = el.innerHTML
      .replace(/<title>[\s\S]*?<\/title>/g, "")
      .replace(/\s(id|aria-[a-z]+|class|style|fill|stroke|stroke-[a-z]+|opacity|fill-opacity|color)="[^"]*"/g, "")
      .replace(/\s+/g, " ")
      .trim();
    keep({ drawing: `svg:${hash(body)}`, how: "svg", name: el.getAttribute("data-glyph") ?? "", anchor: anchorOf(el) });
  }
  for (const el of app.querySelectorAll("img")) {
    if (el.closest(OFF) !== null || !shown(el)) continue;
    const r = el.getBoundingClientRect();
    if (Math.max(r.width, r.height) > 64) continue;
    const src = el.getAttribute("src") ?? "";
    keep({ drawing: `img:${hash(src)}`, how: "img", name: src.startsWith("data:") ? "an inline picture" : (src.split("/").pop() ?? src).slice(0, 40), anchor: anchorOf(el) });
  }
  for (const el of app.querySelectorAll("[data-term], [data-term-of], [data-thing], [data-chip-glyph], [data-tip] *")) {
    if (el.closest(OFF) !== null) continue;
    const bg = style(el).backgroundImage;
    if (!bg.startsWith("url(")) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || Math.max(r.width, r.height) > 64 || !shown(el)) continue;
    // A sprite of a sheet is its place on the sheet.
    keep({ drawing: `background:${hash(`${bg} ${style(el).backgroundPosition}`)}`, how: "background", name: (bg.slice(4, -1).replace(/["']/g, "").split("/").pop() ?? "").slice(0, 40), anchor: anchorOf(el) });
  }

  // The cards shown outside the hand, and those marked as a pick.
  let faces = 0;
  let picks = 0;
  for (const el of app.querySelectorAll("[data-card]")) {
    if (el.closest(OFF) !== null || el.closest('[data-card-zone="hand"]') !== null || el.getAttribute("data-card-zone") === "hand" || !shown(el)) continue;
    faces++;
    if (el.hasAttribute("data-pick")) picks++;
  }

  // The spots drawn, as the walks key them (explain.ts `spotKey`, run here as `spotsOf` runs it): a card offered
  // drawn upgraded is its own (its held explanation may say it has no further upgrade), and an anchor of words with no
  // mark is a `tip`, as the census counts it (`explained`). One out of reach (`hid`) is said, and gives way to one of its
  // key in reach. Regression (harness-words verify r2, on beast): the anchors under a scene's picture and the rest's Go on
  // were spots like any, so the frame drawing them claimed them (loops/explain-facts.ts `walkFrames`), no walk could take
  // them there, and the frames with them in reach were not walked: "Forfeit owed" and 10 more were never shown.
  const spots: SpotSeen[] = [];
  const keys = new Map<string, number>();
  // What stands on a spot out of reach, said by its tag and its first mark, and whether it draws anything there: a
  // colour, a picture, a border or a shadow, words of its own, or a replaced element (an image, a canvas, an svg). Seen
  // through (`clear`), a player sees the spot and no pointer reaches it. Regression (harness-words verify r3, its plant
  // H9): a clear box over Bench Bell on every frame left it walked by no way, and no check said so.
  const named = (el: Element): string => {
    const a = ["data-region", "data-control", "data-tip", "aria-label", "alt", "role"].find((n) => el.hasAttribute(n)) ?? [...el.attributes].find((x) => x.name.startsWith("data-"))?.name;
    return `${el.tagName.toLowerCase()}${a === undefined ? "" : `[${a}="${(el.getAttribute(a) ?? "").slice(0, 24)}"]`}`;
  };
  const alpha = (c: string): number => {
    if (c === "transparent") return 0;
    const p = /rgba?\(([^)]*)\)/.exec(c)?.[1]?.split(/[\s,/]+/).filter((x) => x !== "") ?? [];
    return p.length >= 4 ? parseFloat(p[3]!) : 1;
  };
  const drawsBox = (s: CSSStyleDeclaration): boolean => {
    if (alpha(s.backgroundColor) > 0.05 || s.backgroundImage !== "none" || s.boxShadow !== "none" || (s.backdropFilter ?? "none") !== "none") return true;
    return (["Top", "Right", "Bottom", "Left"] as const).some((d) => parseFloat(s[`border${d}Width`]) > 0 && s[`border${d}Style`] !== "none" && alpha(s[`border${d}Color`]) > 0.05);
  };
  const paints = (el: Element): boolean => {
    if ((el as HTMLElement).checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) === false) return false;
    if (["IMG", "CANVAS", "VIDEO", "IFRAME", "svg", "PICTURE", "INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) return true;
    if (drawsBox(style(el))) return true;
    // A panel drawn by the element's own ::before or ::after.
    if ((["::before", "::after"] as const).some((p) => ((s) => !["none", "normal", ""].includes(s.content) && (s.content !== '""' || drawsBox(s)))(getComputedStyle(el, p)))) return true;
    return [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && (n.nodeValue ?? "").trim() !== "");
  };
  /**
   * What stands on `el` at its centre (`x`, `y`), up to the first element round `el` too, and whether any of it draws
   * there: itself, or a part of it that lets the pointer by (a panel drawn by a child). A page put aside (`inert`) under a
   * layer of the shell's is out of reach on purpose, and comes back as the layer goes: it is no clear cover. Regression
   * (harness-words verify r4): beast's trophies under a scene, and the bench's under its open deck, were called in
   * plain sight and never reached.
   */
  const cover = (el: Element, top: Element, x: number, y: number): { under: string; clear: boolean } => {
    // A part of its own at its centre (another mark inside it) is no cover: it is drawn, and a pointer reaches it round that.
    if (el.contains(top)) return { under: `its own ${named(top)}`, clear: false };
    if (el.closest("[inert]") !== null) return { under: `${named(top)}, the page under it put aside (inert)`, clear: false };
    const there = (p: Element): boolean => ((r) => r.left <= x && x <= r.right && r.top <= y && y <= r.bottom)(p.getBoundingClientRect());
    let clear = true;
    for (let at: Element | null = top; at !== null && !at.contains(el); at = at.parentElement) if (paints(at)) clear = false;
    if (clear && [...top.querySelectorAll("*")].some((p) => there(p) && paints(p))) clear = false;
    return { under: named(top), clear };
  };
  for (const [kind, sel] of [["word", "[data-term]"], ["thing", "[data-thing]"], ["pick", "[data-pick]"], ["tip", "[data-tip]"]] as const)
    for (const el of document.querySelectorAll<HTMLElement>(sel)) {
      if (el.closest(OFF) !== null || !shown(el)) continue;
      if (kind === "tip" && (el.closest(MARK) !== null || el.querySelector(MARK) !== null || el.matches(ACTING) || el.closest(ACTING) !== null || el.closest("[data-card]") !== null || el.querySelector("[data-card]") !== null)) continue;
      const term = el.getAttribute("data-term") ?? el.getAttribute("data-term-of");
      const page = kind === "tip" ? null : (el.getAttribute("data-thing") ?? (term === null ? null : `t:${term}`));
      const name = el.getAttribute("data-tip") ?? el.getAttribute("data-card") ?? el.textContent?.trim().slice(0, 30) ?? "";
      const up = kind === "pick" && el.getAttribute("data-upgraded") === "true" ? "+" : "";
      const key = `${kind}:${page ?? name.replace(/\d+/g, "#")}${up}`;
      // In reach as `spotsOf` takes it: its centre in the window, and it the one there (a card offered: any part of it).
      const r = el.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const under = x < 0 || y < 0 || x > innerWidth || y > innerHeight ? null : document.elementFromPoint(x, y);
      const reached = under !== null && (kind === "pick" ? under.closest("[data-card]") === el.closest("[data-card]") : under.closest(sel) === el);
      const why = reached ? null : under === null ? { under: "the window's edge", clear: false } : cover(el, under, x, y);
      const spot: SpotSeen = { key, kind, page, name, ...(why === null ? {} : { hid: true as const, under: why.under, ...(why.clear ? { clear: true as const } : {}) }) };
      const had = keys.get(key);
      if (had === undefined) {
        keys.set(key, spots.length);
        spots.push(spot);
      } else if (reached && spots[had]!.hid === true) spots[had] = spot;
    }

  return { version: 3, sentences, unmarked, symbols, cards: { faces, picks }, spots, canvases: app.querySelectorAll("canvas").length };
}

// ---------------------------------------------------------------------------
// The record the explanation pass writes (loops/explain-facts.ts), as the checks read it.

/** The ways a page is walked: the mouse on the desk, and a finger in Chromium and in WebKit. */
export const WAYS = ["mouse", "finger-chromium", "finger-webkit"] as const;
export type Way = (typeof WAYS)[number];

/**
 * The walks, each by the rules it holds (GRAMMAR.md): `show` rules 1 and 6 (a hover or a tap shows; a click on a thing
 * that does nothing else opens its page), `tip` the same on an anchor of words with no mark (LN496: "hovering over
 * something should bring up a tooltip"), `wiki` the way to the page and back to the same moment, `hold` rules 2 and 5,
 * `keys` the same by the keys, `nested` rules 3 and 4, `upgrades` rule 7.
 */
export type Walk = "show" | "tip" | "wiki" | "hold" | "keys" | "nested" | "upgrades";

/** An upgrade face drawn in a held explanation, as the pack is held to it. */
export type FaceDrawn = { readonly title: string; readonly cost: string | null; readonly text: string; readonly page: string | null };

/** What a held card's explanation drew: the card (its page, title, whether drawn upgraded, its tier where the face says it) and its upgrade faces, or none said. */
export type UpgradesDrawn = { readonly card: FaceDrawn & { readonly upgraded: boolean; readonly tier?: number }; readonly faces: readonly FaceDrawn[]; readonly none: boolean };

/**
 * A spot one walk took, and what it found against its rules; `inner`: words inside its held explanation, where the walk
 * read them; `words`: the sentences read inside what it opened (its explanation at each level, its wiki page), each
 * once a way (a sentence another spot's walk read first is not repeated).
 */
export type WalkedSpot = {
  readonly frame: string;
  readonly walk: Walk;
  readonly spot: ExplainSpot;
  readonly faults: readonly ExplainFault[];
  readonly inner?: number;
  readonly upgrades?: UpgradesDrawn;
  readonly words?: readonly Sentence[];
};

/** A plain click or tap on a card offered, once a page: whether it picked (the game moved, or the page did). */
export type PickTry = { readonly frame: string; readonly kind: string; readonly card: string; readonly picked: boolean };

/**
 * A way in to cards behind a control (a click's `via`, page.ts) pressed by a way: the controls pressed, how many cards
 * offered it opened (`opened`), and whether its ways back (`[data-control="back"]`) left the game where it was (`back`).
 */
export type BehindTry = { readonly frame: string; readonly via: readonly string[]; readonly opened: number; readonly back: boolean };

/** One way's walk over the frames it took. */
export type WayRead = {
  readonly way: Way;
  readonly size: string;
  /** The frames walked, in order. */
  readonly frames: readonly string[];
  readonly spots: readonly WalkedSpot[];
  readonly picks: readonly PickTry[];
  /** The ways in to cards behind a control it pressed (absent in a read made before they were). */
  readonly behind?: readonly BehindTry[];
  /** Spots in sight past the sample (`SAMPLE` in loops/explain-facts.ts): by kind, how many were passed over. */
  readonly sampledOut: Readonly<Record<string, number>>;
  /** Why the way walked nothing, where it could not (WebKit would not start, a frame would not load). */
  readonly blind: string | null;
  readonly failed: readonly string[];
};

/** A frame's marks, read at the desk's full size; `behind`, how many legal actions it draws behind a control (a click's `via`). */
export type MarksFrame = { readonly frame: string; readonly kind: string | null; readonly tags: readonly string[]; readonly marks: MarksRead; readonly behind?: number };

/** The facts index's `explain`: the marks of every frame and the ways' walks over the frames at rest. */
export type ExplainIndex = {
  readonly walker: string;
  /** The form the finger ways walked: the phone's, at the first phone size, or the desk's on a touch screen. */
  readonly form: "phone" | "desk";
  readonly desk: string;
  readonly rule: string;
  readonly frames: readonly MarksFrame[];
  readonly ways: readonly WayRead[];
  /** The pages the build's wiki file holds (none where it has no file). */
  readonly pages: readonly string[];
  /** Each page's title, by its id (the census reads an anchor's words against them). */
  readonly titles?: Readonly<Record<string, string>>;
  /**
   * Every frame's words at rest read again at each other size a page is drawn at, as at the desk's full size: the desk's
   * other sizes of the harness's grid, and for a game drawn in the phone form each phone size on a touch screen (a
   * surface may mark a term at one size and draw it plain at another).
   */
  readonly words?: readonly SizeWords[];
  readonly ms: number;
};

/** The words of every frame at rest at one window size (`size`) in a form, sentence by sentence, as `collectMarks` reads them. */
export type SizeWords = { readonly size: string; readonly form: "desk" | "phone"; readonly frames: readonly { readonly frame: string; readonly sentences: readonly Sentence[] }[] };

// ---------------------------------------------------------------------------
// What a symbol stands for, and where one meaning has two drawings or one drawing two meanings (LN617).

/**
 * The words a card or a foe's intent says one act by, folded to one: a card that attacks and a foe about to hit are
 * drawn alike on purpose (the scaffold's Attack cards draw the hit glyph, its foes' Hit too), and so are a card that
 * does nothing and a foe that skips its move (beast's junk wears the ring of a move lost, client table.tsx `cardNumbers`,
 * as its foe's "Skips its move" does).
 */
const ACTS: Readonly<Record<string, string>> = {
  ...Object.fromEntries(["attack", "attacks", "hit", "hits", "strike", "strikes", "damage"].map((w) => [w, "attack"])),
  ...Object.fromEntries(["block", "blocks", "guard", "guards", "defend", "defends", "defence", "defense"].map((w) => [w, "block"])),
  ...Object.fromEntries(["lost", "skip", "skips", "skipped", "nothing", "idle"].map((w) => [w, "nothing"])),
};

/** Words that say no more than the act before them ("its move", "twice"). */
const FILLER: ReadonlySet<string> = new Set(["its", "his", "her", "their", "the", "a", "an", "this", "next", "move", "turn", "for", "times", "twice", "once", "x"]);

/**
 * The meaning a symbol stands for, read from its anchor: a term's page (a word, a status chip, a thing that is a term,
 * an intent or a tip whose title names a term), a thing's page, the word a foe's intent says, and for a glyph on a card
 * face the name the game gives the glyph (`name`; the face's picture where it has no art, shell game.ts `CardFace.glyph`,
 * so it says what the card does, not its kind), else the card's kind. Words that say one act are one meaning (`ACTS`).
 * Null where no anchor says: a tip whose title names no term (its words say more than its symbol: beast draws a foe's
 * "Push: 4" with the foe's class), one of several symbols in one anchor (`part`), none.
 *
 * Regressions (harness-words, 2026-12-20): bench-wiki's hit glyph on its Attack cards and its foe's Hit was called one
 * drawing of two meanings, and beast's cards, each drawing its own glyph, one kind (Skill) drawn ten ways. The fault the
 * check was made for stays one: a card's glyph that is also a foe's intent saying another act.
 */
export function symbolMeaning(a: SymbolAnchor, termNamed: (title: string) => string | null, name = ""): string | null {
  const word = (s: string) => s.replace(/\d+/g, " ").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  // The act its words say, where they say an act and nothing more ("Skips its move", "Hits twice"; not "Hits a car",
  // last-train's own act with its own glyph), else the words.
  const said = (s: string) => {
    const t = termNamed(s);
    if (t !== null) return `t:${t}`;
    const w = word(s);
    const [first = "", ...rest] = w.split(" ");
    const act = ACTS[first] !== undefined && rest.every((x) => FILLER.has(x)) ? ACTS[first] : undefined;
    return w === "" ? null : `word:${act ?? w}`;
  };
  switch (a.by) {
    case "term":
      return `t:${a.term}`;
    case "thing":
      return a.page;
    case "card":
      return said(name !== "" ? name : a.kind);
    case "intent":
      return said(a.title);
    case "tip": {
      const t = termNamed(a.title);
      return t === null ? null : `t:${t}`;
    }
    case "part":
    case "none":
      return null;
  }
}

/** One drawing of a meaning, where it was drawn. */
export type Drawn = { readonly drawing: string; readonly name: string; readonly how: SymbolRead["how"]; readonly frames: readonly string[] };
export type SymbolClashes = {
  /** A meaning drawn two ways or more. */
  readonly meanings: readonly { readonly meaning: string; readonly drawn: readonly Drawn[] }[];
  /** A drawing standing for two meanings or more. */
  readonly drawings: readonly { readonly drawing: string; readonly name: string; readonly meanings: readonly { readonly meaning: string; readonly frames: readonly string[] }[] }[];
  /** How many symbols were read with a meaning, and with none. */
  readonly read: { readonly meant: number; readonly unmeant: number; readonly hows: Readonly<Record<string, number>> };
};

/** Over the frames' symbols, the meanings drawn two ways and the drawings with two meanings. */
export function symbolClashes(frames: readonly { readonly frame: string; readonly symbols: readonly SymbolRead[] }[], termNamed: (title: string) => string | null): SymbolClashes {
  const byMeaning = new Map<string, Map<string, { name: string; how: SymbolRead["how"]; frames: string[] }>>();
  const byDrawing = new Map<string, { name: string; meanings: Map<string, string[]> }>();
  let meant = 0;
  let unmeant = 0;
  const hows: Record<string, number> = {};
  for (const f of frames)
    for (const s of f.symbols) {
      hows[s.how] = (hows[s.how] ?? 0) + 1;
      const m = symbolMeaning(s.anchor, termNamed, s.name);
      if (m === null) {
        unmeant++;
        continue;
      }
      meant++;
      const ds = byMeaning.get(m) ?? new Map();
      byMeaning.set(m, ds);
      const d = ds.get(s.drawing) ?? { name: s.name, how: s.how, frames: [] };
      ds.set(s.drawing, d);
      if (!d.frames.includes(f.frame)) d.frames.push(f.frame);
      const g = byDrawing.get(s.drawing) ?? { name: s.name, meanings: new Map() };
      byDrawing.set(s.drawing, g);
      const fs = g.meanings.get(m) ?? [];
      g.meanings.set(m, fs);
      if (!fs.includes(f.frame)) fs.push(f.frame);
    }
  return {
    meanings: [...byMeaning].filter(([, ds]) => ds.size > 1).map(([meaning, ds]) => ({ meaning, drawn: [...ds].map(([drawing, d]) => ({ drawing, name: d.name, how: d.how, frames: d.frames })) })),
    drawings: [...byDrawing].filter(([, g]) => g.meanings.size > 1).map(([drawing, g]) => ({ drawing, name: g.name, meanings: [...g.meanings].map(([meaning, frames]) => ({ meaning, frames })) })),
    read: { meant, unmeant, hows },
  };
}
