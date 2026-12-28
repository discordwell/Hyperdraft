// What a machine reads of a page before and after it uses a thing on it, put in the page itself (`addInitScript`), for
// `yard touch` (gfx/touch.ts, loops/touch.ts) and `yard look` (loops/look.ts). Beside what is drawn it asks only the
// hooks a page has had since the first game on the shell (page.ts `ShellHooks`), so a build of weeks ago can be read.

import type { Gesture, ShellHooks } from "../src/page.ts";

export type Point = { readonly x: number; readonly y: number };
type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Where the game stands. `over`: a panel drawn over the page; `pending`: the page's word for a choice the rules wait on. */
export type Now = { readonly revision: number; readonly here: string | null; readonly kind: string; readonly over: string | null; readonly pending: string | null; readonly legal: readonly string[] };

/**
 * One legal use of a card of the hand: where it goes. `table`: anywhere over it. `spot`: a named place that is no foe.
 * `then`: the places to press in turn once the card is pressed, where the page plays it so and by no drag.
 */
export type Way = { readonly key: string; readonly to: "table" | "foe" | "spot"; readonly name: string; readonly drop: string | null; readonly then: readonly string[] };

/** Something drawn that a player would press. `on`: it says itself that it is the one chosen already. `leaves`: a link to another page. */
export type Control = { readonly name: string; readonly nth: number; readonly at: Point; readonly box: Box; readonly undo: boolean; readonly card: boolean; readonly on: boolean; readonly leaves: boolean; readonly key: string | null };

/**
 * A run of words as drawn, or a thing with words of its own. `place`: somewhere a card may be let go, foes from left to
 * right as "foe 1", "foe 2" and the rest as "place 1", with the words drawn on it: a page names few of them in words.
 */
export type Said = { readonly what: "words" | "card" | "button" | "place"; readonly text: string; /** The same with what stands apart in it apart: a card's cost, its name, its rule. */ readonly runs: readonly string[]; /** What the page calls these words for a screen reader, where they alone are called so: "Stop 19" for a 19. */ readonly called: string | null; readonly at: Point; readonly grey: boolean; readonly on: boolean; readonly stands: Stands };

/** Where it stands: in which named part of the page (`data-region`), with which figure, in what that explains itself. */
export type Stands = { readonly region: string | null; readonly figure: string | null; readonly tip: string | null };

export type TouchPage = {
  now(): Now;
  ways(uid: number): readonly Way[];
  /** The legal actions a control drawn now makes, by the page's own gesture for each or by a control that carries its key. */
  answers(): readonly string[];
  controls(): readonly Control[];
  /** A point of the first element a selector names where a press meets it, scrolled into view; null when there is none. */
  point(sel: string): Point | null;
  /** The open table: a point above the hand, over no foe, no place of its own and no control. Null where the page has no stage. */
  ground(): Point | null;
  /** The middle of what a drag's `to` names. */
  drop(sel: string): Point | null;
  /** The controls away from the hand that carry one of these actions. */
  places(keys: readonly string[]): readonly Point[];
  /** Whether a card of the hand says it is the one picked up. */
  up(sel: string): boolean;
  /** What stands to be pressed, and what is drawn over the page, by their names: another list is another page. */
  stands(): string;
  /** The page as drawn, for telling whether anything on it changed. */
  drawn(): string;
  /** The same for a page that is never still: its words, its controls and what is over it. */
  words(): string;
  said(): readonly Said[];
  /** The words in a thing, what stands apart in it apart: a sentence that runs on over other lines and marked words is one. `faint`: with what is still fading in. */
  runs(el: Element, faint?: boolean): readonly string[];
  /**
   * Where a player means by `words`: each thing `said` lists that fits them equally well, a card by its name, and a
   * thing out of sight brought into it. What another thing covers is not found.
   */
  find(words: string, among?: "card" | "any"): readonly Point[];
  /** Each place the words themselves are drawn, inside a card or a button too. */
  word(words: string): readonly Point[];
  /** The things drawn without words that the page calls so for a screen reader. */
  called(words: string): readonly Point[];
};
type Win = { __yard: ShellHooks; __touch: TouchPage };

/** Runs in the page before its own code: it stands alone and names nothing of this file. */
export function touchPage(): void {
  const y = () => (window as unknown as Win).__yard;
  const HAND = '[data-card-zone="hand"], [data-zone="hand"]';
  const COPY = "[data-drag-ghost], [data-drag-back]";
  const CARD = "[data-card-uid], [data-card]";
  // A named part that calls itself a picture is one to read or to drag, and a group is what holds the controls.
  const PRESS = 'button, a[href], input, select, summary, [role="button"], [role="switch"], [role="tab"], [role="radio"], [data-control]:not([role="img"], [role="group"]), [data-action-key], [data-card-uid][tabindex]';
  const BUTTON = 'button, a[href], [role="button"], input, select, summary, [data-action-key]';
  const trimmed = (s: string | null | undefined): string => (s ?? "").trim().replace(/\s+/g, " ");
  const shown = (el: Element): boolean => {
    const r = el.getBoundingClientRect();
    return r.width > 2 && r.height > 2 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  };
  const off = (el: Element): boolean => el.matches(':disabled, [aria-disabled="true"]') || el.closest("[inert]") !== null;
  /** Drawn faded, as a page draws what cannot be used now: it, what it stands in, or the face inside it. */
  const faded = (el: Element): boolean => {
    // A ring that comes and goes round a place to go to is faded for half of the time, and says the opposite.
    const pulses = (e: Element): boolean => e.getAnimations().some((a) => a.effect?.getComputedTiming().iterations === Infinity && (a.effect as KeyframeEffect).getKeyframes().some((k) => "opacity" in k || "filter" in k));
    const dim = (e: Element): boolean => {
      const s = getComputedStyle(e);
      return (Number(s.opacity) < 0.7 || /grayscale|saturate|opacity/.test(s.filter)) && !pulses(e);
    };
    const round = [el, el.parentElement, el.parentElement?.parentElement, el.firstElementChild, el.firstElementChild?.firstElementChild];
    return off(el) || round.some((e) => e !== null && e !== undefined && dim(e));
  };
  /** A point of `el` where it is the one met. */
  const meets = (el: Element): Point | null => {
    const r = el.getBoundingClientRect();
    const mine = (x: number, y: number): boolean => {
      const h = x < 0 || y < 0 || x >= innerWidth || y >= innerHeight ? null : document.elementFromPoint(x, y);
      return h !== null && (h === el || el.contains(h));
    };
    for (const fy of [0.5, 0.3, 0.7, 0.12, 0.88]) for (const fx of [0.5, 0.3, 0.7, 0.12, 0.88]) if (mine(r.left + r.width * fx, r.top + r.height * fy)) return { x: r.left + r.width * fx, y: r.top + r.height * fy };
    return null;
  };
  const pressable = (el: Element): boolean => shown(el) && !off(el) && meets(el) !== null;
  const all = (sel: string): Element[] => {
    try {
      return [...document.querySelectorAll(sel)].filter((e) => e.closest(COPY) === null);
    } catch {
      return [];
    }
  };
  const steps = (g: Gesture | null): readonly Gesture[] => (g === null ? [] : g.kind === "steps" ? g.steps.flatMap(steps) : [g]);
  const nameOf = (el: Element): string => trimmed(el.getAttribute("data-card") ?? el.querySelector("[data-card]")?.getAttribute("data-card") ?? el.getAttribute("aria-label") ?? (el as HTMLElement).innerText).slice(0, 60) || el.getAttribute("data-control") || el.tagName.toLowerCase();
  const FIGURE = ["data-plate-of", "data-intent-of", "data-status-of", "data-numbers-of", "data-goes-with", "data-figure-of"];
  const standsIn = (el: Element | null): Stands => {
    const up = FIGURE.map((a) => el?.closest(`[${a}]`)?.getAttribute(a)).find((v) => v != null) ?? null;
    return { region: el?.closest("[data-region]")?.getAttribute("data-region") ?? null, figure: up, tip: el?.closest("[data-tip]")?.getAttribute("data-tip") ?? null };
  };
  const middle = (r: DOMRect): Point => ({ x: Math.min(innerWidth - 2, Math.max(2, r.left + r.width / 2)), y: Math.min(innerHeight - 2, Math.max(2, r.top + r.height / 2)) });
  const foe = (name: string | null): boolean => /^e\d+$/.test(name ?? "");
  const chosen = (el: Element): boolean => el.matches('[aria-pressed="true"], [aria-checked="true"], [aria-selected="true"], [aria-current]:not([aria-current="false"]), [data-selected="true"], :checked');
  const hides = (el: Element): boolean => {
    const s = getComputedStyle(el);
    const alpha = /^rgba?\([^)]*?(?:[,/]\s*([\d.]+))?\)$/.exec(s.backgroundColor);
    return /^(?:img|canvas|video|picture)$/i.test(el.tagName) || (Number(s.opacity) > 0.5 && (s.backgroundImage !== "none" || (s.backgroundColor !== "transparent" && (!s.backgroundColor.startsWith("rgba") || Number(alpha?.[1] ?? 1) > 0.5))));
  };
  /** Whether something else is drawn where these words of `el` stand, or they are off the page. */
  const over = (el: Element, r: DOMRect): boolean => {
    const p = middle(r);
    if (r.right < 2 || r.bottom < 2 || r.left > innerWidth - 2 || r.top > innerHeight - 2) return true;
    // What takes no pointer is never the one met, so it is taken as seen.
    if (getComputedStyle(el).pointerEvents === "none") return false;
    // A control laid over the page to take a press anywhere on it hides nothing under it.
    for (const h of document.elementsFromPoint(p.x, p.y)) {
      if (h.contains(el) || el.contains(h)) return false;
      if (hides(h)) return true;
    }
    return false;
  };
  /** Where a card may be let go but the open table and the hand, from left to right, foes counted apart. */
  const places = (): readonly { readonly name: string; readonly at: Point; readonly w: number; readonly h: number }[] => {
    const by = new Map<string, Element[]>();
    for (const el of all("[data-drop]")) {
      const name = el.getAttribute("data-drop")!;
      if (name !== "stage" && name !== "hand" && el.getBoundingClientRect().width > 2 && el.closest("[inert]") === null) by.set(name, [...(by.get(name) ?? []), el]);
    }
    const n = { foe: 0, place: 0 };
    return [...by].map(([name, els]) => ({ kind: foe(name) ? ("foe" as const) : ("place" as const), r: biggest(els)!.getBoundingClientRect() }))
      .sort((a, b) => a.r.left - b.r.left || a.r.top - b.r.top)
      .map(({ kind, r }) => ({ name: `${kind} ${++n[kind]}`, at: middle(r), w: r.width, h: r.height }));
  };
  const biggest = (els: readonly Element[]): Element | undefined => [...els].sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0];

  const page: TouchPage = {
    now: () => ({ revision: y().revision(), here: y().here(), kind: document.body.getAttribute("data-page-kind") ?? "title", over: document.body.getAttribute("data-page-over"), pending: document.body.getAttribute("data-pending"), legal: y().legal().map((l) => l.key) }),

    // Core writes a play as `play:<card>`, at a foe `play:<card>:e<n>`; a game with verbs of its own keeps the card second.
    ways: (uid) =>
      y().legal().flatMap((l): Way[] => {
        const g = steps(y().gesture(l.key));
        const card = `[data-card-uid="${uid}"]`;
        const its = new RegExp(`^[a-zA-Z]+:${uid}(?!\\d)`).test(l.key) || g.some((s) => (s.kind === "drag" ? s.from.includes(card) : s.kind === "click" && (s.via ?? []).some((v) => v.includes(card))));
        if (!its) return [];
        const drag = g.find((s) => s.kind === "drag");
        const to = drag?.kind === "drag" ? drag.to : null;
        const then = to === null && g[0]?.kind === "click" && g[0].at.includes(card) ? g.slice(1).flatMap((s) => (s.kind === "click" ? [s.at] : [])) : [];
        const at = /^play:\d+:(e\d+)$/.exec(l.key)?.[1] ?? null;
        return [{ key: l.key, name: l.name, to: /^play:\d+$/.test(l.key) ? "table" : at !== null ? "foe" : "spot", drop: at !== null && all(`[data-drop="${at}"]`).length > 0 ? `[data-drop="${at}"]` : to, then }];
      }),

    answers: () =>
      y().legal().flatMap((l) => {
        const g = steps(y().gesture(l.key))[0];
        const at = g === undefined ? [] : g.kind === "drag" ? [g.from] : g.kind === "click" ? [g.at, ...(g.via ?? [])] : [];
        if (g?.kind === "key") return [l.key];
        return [...at, `[data-action-key="${CSS.escape(l.key)}"]`].some((s) => all(s).some(pressable)) ? [l.key] : [];
      }),

    controls: () => {
      const met = new Map<string, number>();
      return all(PRESS).flatMap((el): Control[] => {
        // What stands in a button is pressed as the button; a part of the page that holds buttons is no control itself.
        if (el.parentElement?.closest(BUTTON) || (!el.matches(BUTTON) && el.querySelector(BUTTON) !== null) || !pressable(el)) return [];
        const name = nameOf(el);
        const nth = met.get(name) ?? 0;
        met.set(name, nth + 1);
        const r = el.getBoundingClientRect();
        return [{ name, nth, at: meets(el)!, box: { x: r.x, y: r.y, w: r.width, h: r.height }, undo: /undo/i.test(`${el.getAttribute("data-control")} ${name}`), card: el.closest(CARD) !== null || el.querySelector(CARD) !== null, on: chosen(el), leaves: el.closest('a[href]:not([href^="#"])') !== null, key: el.getAttribute("data-action-key") }];
      });
    },

    point: (sel) => {
      for (const el of all(sel)) {
        if (!shown(el) || off(el)) continue;
        if (meets(el) === null) el.scrollIntoView({ block: "nearest", inline: "nearest" });
        const p = meets(el);
        if (p !== null) return p;
      }
      return null;
    },

    ground: () => {
      const stage = biggest(all('[data-drop="stage"], [data-aim="stage"], [data-region="stage"]'))?.getBoundingClientRect();
      if (stage === undefined || stage.width < 100) return null;
      const hand = document.querySelector('[data-zone="hand"]')?.getBoundingClientRect();
      const floor = Math.min(stage.bottom, hand?.top ?? innerHeight) - 24;
      const taken = all("[data-drop]").filter((d) => d.getAttribute("data-drop") !== "stage").map((d) => d.getBoundingClientRect());
      const far = (x: number, y: number): boolean => taken.every((r) => x < r.left - 30 || x > r.right + 30 || y < r.top - 30 || y > r.bottom + 30);
      const mid = { x: stage.left + stage.width / 2, y: (stage.top + floor) / 2 };
      let best: { x: number; y: number; d: number } | null = null;
      for (let py = Math.max(stage.top, 0) + 24; py < floor; py += 14)
        for (let px = Math.max(stage.left, 0) + 24; px < Math.min(stage.right, innerWidth) - 24; px += 18) {
          const d = Math.hypot(px - mid.x, py - mid.y);
          if ((best !== null && d >= best.d) || !far(px, py)) continue;
          // Where a card is up, the open table is a control of its own, as wide as it.
          const on = document.elementFromPoint(px, py)?.closest(`${PRESS}, ${HAND}`)?.getBoundingClientRect();
          if (on !== undefined && (on.width < stage.width * 0.8 || on.height < stage.height * 0.6)) continue;
          best = { x: px, y: py, d };
        }
      return best === null ? null : { x: best.x, y: best.y };
    },

    drop: (sel) => {
      const r = biggest(all(sel))?.getBoundingClientRect();
      return r === undefined || r.width < 1 ? null : middle(r);
    },

    places: (keys) =>
      all("[data-action-key]").flatMap((el) => {
        if (!keys.includes(el.getAttribute("data-action-key")!) || el.closest(HAND) !== null || el.querySelector('[data-card-zone="hand"]') !== null || !shown(el) || off(el)) return [];
        const p = meets(el);
        return p === null ? [] : [p];
      }),

    up: (sel) => all(sel).some((el) => chosen(el) || [...el.querySelectorAll("*")].some(chosen)),

    stands: () => [...all('[role="dialog"], dialog[open]').filter(shown).map((d) => d.getAttribute("aria-label") ?? ""), ...page.controls().map((c) => c.name)].join("|"),

    drawn: () => {
      // Every element by its marks and its own words, a long one by its length and how it starts: a page may carry its
      // pictures in it, twenty megabytes that never change.
      const short = (t: string): string => (t.length > 4000 ? `${t.length}${t.slice(0, 80)}` : t);
      const out: string[] = [location.href];
      for (const e of document.querySelectorAll("body, body *")) {
        out.push(e.tagName);
        for (const a of e.attributes) out.push(a.name, short(a.value));
        for (const n of e.childNodes) if (n.nodeType === Node.TEXT_NODE) out.push(short((n as Text).data));
        if (e.scrollTop + e.scrollLeft !== 0) out.push(`${e.scrollTop},${e.scrollLeft}`);
        if (e instanceof HTMLInputElement || e instanceof HTMLSelectElement) out.push(e.value, String((e as HTMLInputElement).checked));
      }
      const s = y().stage?.() ?? null;
      if (s !== null) out.push(JSON.stringify(s.figures.map((f) => [f.id, f.pose, f.act?.name])));
      return out.join("\n");
    },

    words: () => [page.stands(), ...page.said().map((s) => `${s.what}${s.grey} ${s.text}`), ...page.controls().map((c) => `${c.on}`)].join("\n"),

    runs: (el, faint = false) => {
      const nodes: Node[] = [];
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      const seen = (e: Element): boolean => (faint ? e.checkVisibility({ visibilityProperty: true }) : shown(e)) && e.closest("script, style, noscript") === null;
      for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) if (n.nodeName === "BR" || (n.nodeType === Node.TEXT_NODE && n.parentElement !== null && seen(n.parentElement))) nodes.push(n);
      return wordRuns(nodes);
    },

    said: () => {
      const parts = new Map<object, Node[]>();
      const out: { what: Said["what"]; text: string; at: Point; grey: boolean; on: boolean; stands: Stands }[] = [];
      const own = new Map<Element, (typeof out)[number]>();
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) {
        const text = trimmed(n.textContent);
        const el = n.parentElement;
        if (text === "" || el === null || el.closest("script, style, noscript") !== null || !shown(el)) continue;
        const range = document.createRange();
        range.selectNodeContents(n);
        const r = range.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || over(el, r)) continue;
        const whole = el.closest(CARD) ?? el.closest(PRESS);
        const had = whole === null ? undefined : own.get(whole);
        if (had !== undefined) {
          had.text = `${had.text} ${text}`;
          parts.get(had)!.push(n);
          continue;
        }
        const last = out.at(-1);
        // Words of one line of one block are one run, but for two signs side by side, each with a note of its own.
        if (whole === null && last?.what === "words" && last.stands.tip === (el.closest("[data-tip]")?.getAttribute("data-tip") ?? null) && Math.abs(last.at.y - (r.top + r.height / 2)) < 4 && r.left - last.at.x < 700 && el.closest("div, p, li, section, header") === lastBlock) {
          last.text = `${last.text} ${text}`;
          parts.get(last)!.push(n);
          continue;
        }
        lastBlock = el.closest("div, p, li, section, header");
        const it = { what: whole === null ? ("words" as const) : whole.matches(CARD) ? ("card" as const) : ("button" as const), text, at: whole === null ? middle(r) : (meets(whole) ?? middle(whole.getBoundingClientRect())), grey: whole !== null && faded(whole), on: whole !== null && chosen(whole), stands: standsIn(el) };
        out.push(it);
        parts.set(it, [n]);
        if (whole !== null) own.set(whole, it);
      }
      // A button that is a picture alone: it is seen, and where it is, and not what it is called.
      for (const el of all(PRESS)) if (shown(el) && !own.has(el) && meets(el) !== null && trimmed((el as HTMLElement).innerText) === "" && ![...own.keys()].some((o) => o.contains(el) || el.contains(o))) out.push({ what: "button", text: "(a picture, no words)", at: meets(el)!, grey: faded(el), on: chosen(el), stands: standsIn(el) });
      for (const p of places()) out.push({ what: "place", text: [p.name, ...out.filter((s) => s.what === "words" && p.at.x - p.w / 2 <= s.at.x && s.at.x <= p.at.x + p.w / 2 && p.at.y - p.h / 2 <= s.at.y && s.at.y <= p.at.y + p.h / 2).map((s) => s.text)].join(" ").slice(0, 80), at: p.at, grey: false, on: false, stands: standsIn(null) });
      const calledOf = (s: (typeof out)[number]): string | null => {
        const el = s.what === "words" ? (parts.get(s)?.[0]?.parentElement?.closest("[aria-label]") ?? null) : null;
        return el !== null && trimmed(el.textContent) === s.text ? el.getAttribute("aria-label") : null;
      };
      return out.sort((a, b) => a.at.y - b.at.y || a.at.x - b.at.x).map((s) => ({ ...s, runs: parts.has(s) ? wordRuns(parts.get(s)!) : [s.text], called: calledOf(s), at: { x: Math.round(s.at.x), y: Math.round(s.at.y) } }));
    },

    find: (what, among = "any") => {
      const want = trimmed(what).toLowerCase();
      const place = /^(?:foe|place) \d+/.exec(want)?.[0];
      if (place !== undefined && among === "any") return places().filter((p) => p.name === place).map((p) => p.at);
      type Thing = { readonly text: string; readonly at: () => Point | null };
      const best = (groups: readonly (readonly Thing[])[]): readonly Point[] => {
        const fits: readonly ((t: string) => boolean)[] = [(t) => t === want, (t) => t.startsWith(want), (t) => t.includes(want)];
        for (const fit of fits)
          for (const g of groups) {
            const at = g.filter((x) => fit(x.text.toLowerCase())).sort((a, b) => (fit === fits[2] ? a.text.length - b.text.length : 0)).flatMap((x) => x.at() ?? []);
            if (at.length > 0) return at;
          }
        return [];
      };
      const seen = (el: Element): Point | null => (shown(el) ? (meets(el) ?? (el.scrollIntoView({ block: "nearest", inline: "nearest" }), meets(el))) : null);
      const named = (els: readonly Element[]): readonly Thing[] => els.map((el) => ({ text: nameOf(el), at: () => seen(el) }));
      const cards = all("[data-card-uid]");
      const byName = [named(cards.filter((c) => c.closest(HAND) !== null)), named(cards)];
      if (among === "card") return best(byName);
      const said = page.said().map((s) => ({ what: s.what, text: s.text, at: () => s.at }));
      const drawn = best([...byName, said.filter((s) => s.what === "button" || s.what === "card"), said.filter((s) => s.what === "words")]);
      if (drawn.length > 0) return drawn;
      // Further down a list that scrolls.
      const words = (el: Element): string => trimmed((el as HTMLElement).innerText ?? el.textContent);
      return best([all(PRESS), all("body *").filter((e) => e.childElementCount === 0)].map((els) => els.filter(shown).map((el) => ({ text: words(el), at: () => seen(el) }))));
    },

    word: (what) => {
      const want = trimmed(what).toLowerCase();
      const at: Point[] = [];
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n !== null; n = walk.nextNode()) {
        const el = n.parentElement;
        const text = (n.textContent ?? "").toLowerCase();
        const i = want === "" ? -1 : text.indexOf(want);
        if (i < 0 || el === null || /\p{L}/u.test(text[i - 1] ?? "") || /\p{L}/u.test(text[i + want.length] ?? "") || !shown(el)) continue;
        const range = document.createRange();
        range.setStart(n, i);
        range.setEnd(n, i + want.length);
        const r = range.getBoundingClientRect();
        if (r.width > 1 && !over(el, r)) at.push(middle(r));
      }
      return at;
    },

    called: (what) => {
      const want = trimmed(what).toLowerCase();
      return all(PRESS).filter((el) => [el.getAttribute("aria-label"), el.getAttribute("title"), el.getAttribute("data-control")].some((t) => t !== null && trimmed(t).toLowerCase().includes(want))).flatMap((el) => (shown(el) ? (meets(el) ?? []) : []));
    },
  };
  let lastBlock: Element | null = null;
  /** The nearest element round some words that is a block of its own. */
  const blockOf = (el: Element): Element => {
    let b = el;
    while (b.parentElement !== null && /^(?:inline|contents|ruby)/.test(getComputedStyle(b).display)) b = b.parentElement;
    return b;
  };
  /** Where the words before ended. */
  type End = { readonly block: Element; readonly right: number; readonly left: number; readonly mid: number; readonly small: boolean };
  const wordRuns = (nodes: Iterable<Node>): string[] => {
    const out: string[] = [];
    let last: End | null = null;
    let blank = false;
    for (const n of nodes) {
      const raw = n.textContent ?? "", el = n.parentElement;
      if (n.nodeName === "BR") last = null;
      if (n.nodeType !== Node.TEXT_NODE || el === null) continue;
      if (raw.trim() === "") {
        blank = true;
        continue;
      }
      const range = document.createRange();
      range.selectNodeContents(n);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0 && r.height > 0), first = rects[0], end = rects.at(-1);
      if (first === undefined || end === undefined) continue;
      const block = blockOf(el), size = parseFloat(getComputedStyle(el).fontSize) || 14;
      const space = blank || /^\s/.test(raw);
      const level = last !== null && Math.abs(first.top + first.height / 2 - last.mid) < first.height * 0.6;
      const near = last !== null && last.block === block && (level ? first.left - last.right < (space ? 1.2 * size : 1.5) && first.left > last.left - 1 : space) && (space || !last.small || !/^\p{Lu}/u.test(raw));
      // A text that keeps its own lines has each for itself.
      const lines = /^pre/.test(getComputedStyle(el).whiteSpace) ? raw.split("\n").map(trimmed).filter((l) => l !== "") : [trimmed(raw)];
      if (near && lines.length > 0) out[out.length - 1] = `${out.at(-1)!}${space ? " " : ""}${lines.shift()!}`;
      out.push(...lines);
      last = { block, right: end.right, left: end.left, mid: end.top + end.height / 2, small: /[\p{Ll}\d]$/u.test(raw) };
      blank = /\s$/.test(raw);
    }
    return out;
  };
  (window as unknown as Win).__touch = page;
}
