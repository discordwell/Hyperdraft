// What is won, bought, given up or changed between fights is seen to go where it goes. A card taken flies into the deck in
// the bar, and the deck's count takes it in as it lands; a fitting flies to its place in the bar's row; money comes from
// where it was won to the money in the bar, which counts up, and leaves it as it is paid; a card given up falls off the
// page; one that is made better has its bolts turned and its old words taken off first. The rest of a page falls away,
// closes on her engine, or rolls off behind her as she pulls out.
//
// The page that comes is there from the first frame, takes every press, and is what a reader reads: what moves is a copy,
// which takes no press and says nothing, and a number on its way is drawn over a label that has the true one already.
// Nothing here waits, so a press at any moment goes on and the movement ends under it.
//
//   useGoings(model, box, bar)   the bar of every page between fights (chart.tsx `TrainBar`): what its numbers show now
//
// With the motion off, at Instant and on a page that stands still for a picture nothing moves and every number is there.

import type { RefObject } from "react";
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef } from "react";
import type { Observation } from "../../../packages/core/src/index.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { DesignBox, ShellState } from "../../../packages/shell/src/game.ts";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { lastPress, swallowAgain, swallowReleaseClick } from "../../../packages/shell/src/ui/click.ts";
import { valueField } from "../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { fellAt } from "./land.tsx";
import { stopOf } from "./stop.tsx";
import type { LtObs, Model } from "./shape.tsx";
import { FIG, VALUE, ZONE, keptDeck, pageObs } from "./shape.tsx";

/** How long each takes, in ms at Normal. */
export const GOES = {
  /** A card or a fitting from where it lay to the bar; the bolts of a card made better turned, and its old words off, before that. */
  flies: 420,
  turns: 240,
  /** Money and health from where they were won to the bar, the second behind the first; and money paid out of it. */
  comes: 340,
  behind: 80,
  pays: 240,
  /** A number running to what it is now. */
  counts: 220,
  /** What is left lying falls off the page; a page closes on her engine; the chart opens over the land. */
  falls: 280,
  closes: 380,
  opens: 480,
  /** An offered card comes up, each so long behind the one before it. */
  rises: 230,
  apart: 55,
  /** How long after its page an offer begins to come: the pay goes over the land first. */
  after: 110,
  /** A carriage with fittings is run in. */
  runs: 440,
} as const;

/** How long the page's own moves take, by what the player asked for: 0 for none. */
export function paceOf(shell: Pick<ShellState, "settings">): number {
  const { motion, speed } = shell.settings;
  if (typeof document === "undefined" || typeof Element.prototype.animate !== "function" || document.documentElement.dataset["frozen"] !== undefined) return 0;
  return levelOf(motion) === "off" ? 0 : speedFactor[speed];
}

// ---- what a step gave and took ----------------------------------------------------------------------------------------

/** What one page of a run holds that the page before it did not, and the other way about. */
export type Gave = {
  readonly cards: readonly { readonly uid: number; readonly card: string }[];
  readonly lost: readonly number[];
  readonly better: readonly number[];
  readonly fittings: readonly string[];
  readonly gold: number;
};

export function gaveBy(was: Observation, now: Observation): Gave {
  const [a, b] = [keptDeck(was.run.deck), keptDeck(now.run.deck)];
  const [had, has] = [new Map(a.map((c) => [Number(c.uid), c])), new Map(b.map((c) => [Number(c.uid), c]))];
  const worn = new Set(was.run.relics.map((r) => r.relic as string));
  return {
    cards: b.filter((c) => !had.has(Number(c.uid))).map((c) => ({ uid: Number(c.uid), card: String(c.card) })),
    lost: [...had.keys()].filter((u) => !has.has(u)),
    better: [...had].filter(([u, c]) => (has.get(u)?.tier ?? c.tier) > c.tier).map(([u]) => u),
    fittings: now.run.relics.map((r) => r.relic as string).filter((r) => !worn.has(r)),
    gold: now.run.gold - was.run.gold,
  };
}

// ---- the bar's numbers ------------------------------------------------------------------------------------------------

export type BarNumbers = { readonly gold: number; readonly hp: number; readonly deck: number };
type Count = { readonly from: number; readonly to: number; readonly at: number; readonly ms: number };

/** The step whose numbers run now, and each of them. */
let running: { readonly step: LtObs; readonly begun: number; readonly of: Readonly<Partial<Record<keyof BarNumbers, Count>>> } | null = null;
/** The page the bar showed last, and its health as it stood there: a step that is still told on the page it was taken on has moved it already. */
let showed: { readonly page: LtObs; readonly hp: number } | null = null;

const deckOf = (o: Observation): number => keptDeck(o.run.deck).length;

/** When each number of the bar runs from what it was to what it is, in ms after the page is there. */
function countsOf(was: Observation, now: BarNumbers, hpWas: number, gave: Gave, pace: number): Partial<Record<keyof BarNumbers, Count>> {
  const flies = (gave.better.length > 0 ? GOES.turns : 0) + GOES.flies;
  const deck = deckOf(was);
  return {
    ...(gave.gold === 0 ? {} : { gold: { from: was.run.gold, to: now.gold, at: gave.gold > 0 ? GOES.comes * pace : 0, ms: GOES.counts * pace } }),
    ...(hpWas === now.hp ? {} : { hp: { from: hpWas, to: now.hp, at: now.hp > hpWas ? (GOES.comes + GOES.behind) * pace : 0, ms: GOES.counts * pace } }),
    // A card is one card: its count takes it in at once, as it lands.
    ...(deck === now.deck ? {} : { deck: { from: deck, to: now.deck, at: now.deck > deck ? flies * pace : 0, ms: 0 } }),
  };
}

/** What a count shows `t` ms after its page came. */
export function countAt(c: Count, t: number): number {
  if (t >= c.at + c.ms) return c.to;
  return t <= c.at ? c.from : Math.round(c.from + ((c.to - c.from) * (t - c.at)) / c.ms);
}

/** What a step leads to, where it plays on the chart it was taken on and gave a card there: Buck's, taken as she rolls to her first fight. */
function rollsWith(m: Model): LtObs | null {
  const page = pageObs(m);
  return page !== null && m.before === page && m.obs !== null && m.obs !== page && gaveBy(page.inner, m.obs.inner).cards.length > 0 ? m.obs : null;
}

/**
 * The numbers the bar shows now, and whether one is still on its way. Health is counted on from what the bar showed last.
 * Regression (a film, 2026-12-23): at the Water it rose to 75 as she drank, fell back to the 49 before it as the page
 * went, and counted up again.
 */
export function shownNow(m: Model, has: BarNumbers, pace = paceOf(m.shell), clock = performance.now()): { readonly n: BarNumbers; readonly runs: boolean } {
  const rolls = rollsWith(m);
  const page = rolls ?? pageObs(m);
  const now = rolls === null ? has : { ...has, deck: deckOf(rolls.inner) };
  const seen = showed;
  const shows = (n: BarNumbers, runs: boolean) => {
    if (page !== null) showed = { page, hp: n.hp };
    return { n, runs };
  };
  const step = m.before;
  if (page === null || step === undefined || step === page || step.inner.run.act !== page.inner.run.act) return shows(now, false);
  if (running?.step !== step) {
    // A fight's pay is counted from the health she won it with, not from what she had as its last turn began.
    const hp = m.land !== undefined && step.inner.screen.view === "encounter" ? m.land.view.inner.hp : seen?.page === step ? seen.hp : step.inner.run.hp;
    running = { step, begun: clock, of: pace === 0 ? {} : countsOf(step.inner, now, hp, gaveBy(step.inner, page.inner), pace) };
  }
  const t = clock - running.begun;
  const of = (k: keyof BarNumbers): number => {
    const c = running!.of[k];
    // One that has changed since (health spent on the page) is what it is.
    return c === undefined || c.to !== now[k] ? now[k] : countAt(c, t);
  };
  const n = { gold: of("gold"), hp: of("hp"), deck: of("deck") };
  return shows(n, n.gold !== now.gold || n.hp !== now.hp || n.deck !== now.deck);
}

// ---- copies -----------------------------------------------------------------------------------------------------------

/** What a reader of the page finds a thing by: a copy has none of it. */
const NAMES = ["data-region", "data-zone", "data-part", "data-control", "data-action-key", "data-action-name", "data-action-label", "data-move-on", "data-way", "data-card", "data-card-uid", "data-card-zone", "data-drop", "data-value-of", "data-stop", "data-stop-state", "data-held", "data-engine", "data-tip-clear", "id", "role", "aria-label", "aria-live", "tabindex"];

/** A copy's own movements by the sheet begin anew with it: each is set on from where it stood, one that has ended at its end. Regression (a film, 2026-12-23): her train, long come to a stand at a stop, stood 200 px off its place as the stop's page went. */
function goesOn(from: Element, copy: HTMLElement | SVGElement): void {
  const { animationName, animationDelay } = getComputedStyle(from);
  if (animationName === "none") return;
  const plays = from.getAnimations().filter((a) => a instanceof CSSAnimation);
  const delays = animationDelay.split(", ").map((d) => parseFloat(d) * (d.endsWith("ms") ? 1 : 1000));
  copy.style.animationDelay = animationName.split(", ").map((name, i) => {
    const t = plays.find((a) => a.animationName === name)?.currentTime;
    return typeof t === "number" ? `${delays[i % delays.length]! - t}ms` : "-1000s";
  }).join(", ");
}

function copyOf(el: Element): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement;
  const from = [el, ...el.querySelectorAll("*")];
  [copy, ...copy.querySelectorAll<HTMLElement | SVGElement>("*")].forEach((x, i) => {
    goesOn(from[i]!, x);
    for (const name of NAMES) x.removeAttribute(name);
  });
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  // A control that takes no press is drawn faint; these go as they were pressed.
  for (const b of copy.querySelectorAll<HTMLElement>("button")) b.style.opacity = "1";
  copy.style.pointerEvents = "none";
  return copy;
}

type Spot = { readonly x: number; readonly y: number };
type Placed = Spot & { readonly w: number; readonly h: number };

const appOf = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-region="app"]');

/** Where an element stands, in the px `app` is laid out in: its middle and its size. */
function standsAt(el: Element, app: HTMLElement): Placed {
  const a = app.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  const k = app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth;
  return { x: (r.left + r.width / 2 - a.left) / k, y: (r.top + r.height / 2 - a.top) / k, w: r.width / k, h: r.height / k };
}

/** Over every page and its bar, under a tooltip. */
const OVER = "calc(var(--z-flight) + 2)";

/** A copy of a thing, held where the thing stands. */
function held(el: HTMLElement, app: HTMLElement): { readonly box: HTMLElement; readonly at: Placed } {
  const at = standsAt(el, app);
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.setAttribute("data-going", "");
  Object.assign(box.style, { position: "absolute", left: `${at.x - at.w / 2}px`, top: `${at.y - at.h / 2}px`, width: `${at.w}px`, height: `${at.h}px`, zIndex: OVER, pointerEvents: "none", willChange: "transform" });
  const copy = copyOf(el);
  const wide = el.offsetWidth === 0 ? at.w : el.offsetWidth;
  Object.assign(copy.style, { position: "absolute", left: "0", top: "0", margin: "0", width: `${wide}px`, height: `${el.offsetHeight === 0 ? at.h : el.offsetHeight}px`, transform: `scale(${at.w / wide})`, transformOrigin: "0 0" });
  box.append(copy);
  return { box, at };
}

const gone = (el: HTMLElement, by: Animation): void => void by.finished.then(() => el.remove(), () => el.remove());

/** From where a thing lies to `to`: it is lifted, and goes with its weight, small as it gets there. */
function fly(box: HTMLElement, from: Placed, to: Spot, size: number, ms: number, delay = 0): Animation {
  const [x, y, k] = [to.x - from.x, to.y - from.y, size / Math.max(from.h, 1)];
  return box.animate(
    [
      { translate: "0 0", scale: 1, easing: "cubic-bezier(.2, .7, .4, 1)" },
      { translate: "0 -14px", scale: 1.04, offset: 0.2, easing: "cubic-bezier(.55, 0, .75, .35)" },
      { translate: `${x}px ${y}px`, scale: k, opacity: 1, offset: 0.97 },
      { translate: `${x}px ${y}px`, scale: k, opacity: 0 },
    ],
    { duration: ms, delay, fill: "both" },
  );
}

/** What takes something in gives by a hair under it, and stands again. */
function gives(at: Element | null, ms: number, delay: number): void {
  const item = at?.closest("button, [role=img]") ?? at;
  if (item instanceof HTMLElement) item.animate([{ translate: "0 0" }, { translate: "0 3px", offset: 0.3 }, { translate: "0 0" }], { duration: ms, delay, easing: "ease-out" });
}

// ---- what a page lets go ----------------------------------------------------------------------------------------------

type Lifted = {
  /** The page all this goes to. */
  readonly to: LtObs;
  readonly gave: Gave;
  readonly things: readonly { readonly box: HTMLElement; readonly at: Placed; readonly goes: "deck" | "better" | "off" | { readonly fitting: string } }[];
  /** The page left, and how it goes. */
  readonly page: { readonly copy: HTMLElement; readonly how: "falls" | "closes" | "rolls" } | null;
  /** Where the press was, for what comes from nowhere else on the page. */
  readonly from: Spot | null;
};
let lifted: Lifted | null = null;
let leaving: HTMLElement | null = null;

const valueAt = (of: string): HTMLElement | null => document.querySelector<HTMLElement>(`[data-value-of="${of}"]`);

/** What a page of a run is, to what goes off it: the act's chart is one page whatever stands on it. */
export function kindOf(m: Model): "chart" | "reward" | "stop" | "fight" | "other" {
  const o = pageObs(m);
  if (o === null || o.start !== undefined) return "other";
  const { view } = o.inner.screen;
  if (view === "encounter") return "fight";
  if (view === "reward") return "reward";
  return view === "over" ? "other" : view === "fence" || view === "study" || stopOf(m) !== null ? "stop" : "chart";
}

/** What a reward's page offers now, by name: another offer on the same page comes in as the first did. */
export function offerOf(o: Observation | undefined): string {
  if (o === undefined || o.screen.view !== "reward") return "";
  const { choice } = o.screen;
  return choice.choice === "card" ? choice.options.map((c) => c.card).join() : choice.choice;
}

/** The colour a page stands on, whoever of those round it has it: a page that closes over the chart is not seen through. */
function groundOf(page: Element): string {
  for (let e: Element | null = page; e !== null; e = e.parentElement) {
    const colour = getComputedStyle(e).backgroundColor;
    if (colour !== "transparent" && !(colour.startsWith("rgba") && colour.endsWith(" 0)"))) return colour;
  }
  return "";
}

/** Before the page that comes is drawn: copies of what goes, as it stands on the page that is there. */
function lift(bar: HTMLElement, was: Model, now: Model): Lifted | null {
  const app = appOf();
  const [a, b] = [pageObs(was), pageObs(now)];
  const root = bar.parentElement;
  if (app === null || a === null || b === null || root === null) return null;
  const gave = gaveBy(a.inner, b.inner);
  const first = (...by: readonly string[]): HTMLElement | null => by.map((s) => app.querySelector<HTMLElement>(s)).find((x) => x !== null) ?? null;
  const things: Lifted["things"][number][] = [];
  const took: HTMLElement[] = [];
  const add = (el: HTMLElement | null, goes: Lifted["things"][number]["goes"]): void => {
    if (el === null || el.getBoundingClientRect().width === 0) return;
    took.push(el);
    things.push({ ...held(el, app), goes });
  };
  for (const c of gave.cards) add(first(`[data-action-key$=":${c.card}"] [data-card]`), "deck");
  for (const f of gave.fittings) add(first(`[data-action-key$=":${f}"] [data-art="relic/${f}"]`), { fitting: f });
  // A card given up is the one picked, standing large beside the deck, where the page has it so.
  for (const u of gave.lost) add(first(`[data-take-out-large] [data-card-uid="${u}"]`, `[data-action-key] [data-card-uid="${u}"]`, `[data-card-uid="${u}"]`), "off");
  for (const u of gave.better) add(first(`[data-card-zone="${ZONE.shed}"][data-card-uid="${u}"]`), "better");
  const p = lastPress();
  const at = app.getBoundingClientRect();
  const k = app.offsetWidth === 0 ? 1 : at.width / app.offsetWidth;
  // The page itself, where the chart comes in its place.
  let page: Lifted["page"] = null;
  const [left, comes] = [kindOf(was), kindOf(now)];
  // One offer of a fight's gives way to the next on the same land: only what lay there goes.
  const onLand = left === "reward" && comes === "reward" && offerOf(a.inner) !== offerOf(b.inner);
  if (onLand || (comes === "chart" && (left === "reward" || left === "stop"))) {
    const { view } = a.inner.screen;
    // Where she stood beside what lay on a flatcar (near.tsx), it stays behind; the scenes of the stops close.
    const how = left === "reward" ? "falls" : view === "fence" || view === "study" ? "rolls" : "closes";
    for (const el of took) el.dataset["took"] = "";
    const copy = document.createElement("div");
    copy.setAttribute("aria-hidden", "true");
    copy.setAttribute("data-going", "");
    Object.assign(copy.style, { position: "absolute", inset: "0", pointerEvents: "none", ...(how === "closes" ? { background: groundOf(root) } : {}) });
    for (const el of root.children) {
      if (el === bar || !(el instanceof HTMLElement) || el.dataset["going"] !== undefined) continue;
      // Each of an offer that is left lying falls by itself.
      if (how === "falls") el.querySelectorAll("[data-comes]").forEach((x) => x.setAttribute("data-falls", x.getAttribute("data-comes")!));
      const all = copyOf(el);
      if (onLand) all.style.visibility = "hidden";
      copy.append(all);
    }
    if (onLand) for (const x of copy.querySelectorAll<HTMLElement>("[data-falls]")) x.style.visibility = "visible";
    for (const x of copy.querySelectorAll<HTMLElement>("[data-took]")) x.style.visibility = "hidden";
    for (const el of took) delete el.dataset["took"];
    page = { copy, how };
  }
  return { to: b, gave, things, page, from: p === null || k === 0 ? null : { x: (p.x - at.left) / k, y: (p.y - at.top) / k } };
}

/** The bar's own glyph beside a number, as what goes to it or from it: `size` px, its middle at `at`. */
function token(of: string, app: HTMLElement, at: Spot, size: number): { readonly box: HTMLElement; readonly at: Placed } | null {
  const glyph = valueAt(of)?.previousElementSibling;
  if (glyph == null) return null;
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.setAttribute("data-going", "");
  Object.assign(box.style, { position: "absolute", left: `${at.x - size / 2}px`, top: `${at.y - size / 2}px`, width: `${size}px`, height: `${size}px`, zIndex: OVER, pointerEvents: "none" });
  const copy = copyOf(glyph);
  Object.assign(copy.style, { width: "100%", height: "100%" });
  box.append(copy);
  app.append(box);
  return { box, at: { ...at, w: size, h: size } };
}

/** The size money is on its way, and a glyph of the bar's. */
const COIN = 40, GLYPH = 18;

/** Money, or health, from `at` to its number in the bar. */
function comes(of: string, app: HTMLElement, at: Spot, pace: number, delay: number): void {
  const to = valueAt(of)?.previousElementSibling;
  const t = token(of, app, at, COIN);
  if (t === null || to == null) return;
  gone(t.box, fly(t.box, t.at, standsAt(to, app), GLYPH, GOES.comes * pace, delay));
  gives(valueAt(of), 160 * pace, delay + GOES.comes * pace);
}

/** The page that came is drawn: everything lifted goes on its way. */
function send(l: Lifted, bar: HTMLElement, m: Model, box: DesignBox, pace: number): void {
  const app = appOf();
  if (app === null) return;
  const deck = valueAt(VALUE.deck);
  if (l.page !== null) leave(l.page, app, bar, pace);
  for (const t of l.things) {
    app.append(t.box);
    if (t.goes === "deck" || t.goes === "better") {
      const turns = t.goes === "better" ? GOES.turns * pace : 0;
      if (turns > 0) boltsTurn(t.box, turns);
      if (deck !== null) {
        gone(t.box, fly(t.box, t.at, standsAt(deck.closest("button, [role=img]") ?? deck, app), 26, GOES.flies * pace, turns));
        gives(deck, 160 * pace, turns + GOES.flies * pace);
      } else t.box.remove();
    } else if (t.goes === "off") {
      gone(t.box, t.box.animate([{ translate: "0 0", rotate: "0deg", easing: "cubic-bezier(.5, 0, .9, .6)" }, { translate: `0 ${app.offsetHeight - t.at.y + t.at.h}px`, rotate: "7deg" }], { duration: 380 * pace, fill: "both" }));
    } else {
      const place = bar.querySelector<HTMLElement>(`[data-art="relic/${t.goes.fitting}"]`);
      if (place === null) t.box.remove();
      else {
        gone(t.box, fly(t.box, t.at, standsAt(place, app), standsAt(place, app).h, GOES.flies * pace));
        // Its place in the row stands empty till it is there.
        place.animate([{ opacity: 0 }, { opacity: 0 }], { duration: GOES.flies * 0.97 * pace });
      }
    }
  }
  const { gold } = l.gave;
  if (gold > 0 && l.from !== null) comes(VALUE.gold, app, l.from, pace, 0);
  // Paid: it goes from the number down to what it bought.
  if (gold < 0 && l.from !== null) {
    const from = valueAt(VALUE.gold)?.previousElementSibling;
    const t = from == null ? null : token(VALUE.gold, app, standsAt(from, app), GLYPH);
    if (t !== null) gone(t.box, t.box.animate([{ translate: "0 0", scale: 1, opacity: 1 }, { opacity: 1, offset: 0.8 }, { translate: `${l.from.x - t.at.x}px ${l.from.y - t.at.y}px`, scale: 1.8, opacity: 0 }], { duration: GOES.pays * pace, easing: "cubic-bezier(.4, 0, .7, .6)", fill: "both" }));
  }
}

/** The words of a card with nothing left of what they were: its changes are written in their places on the page that made them (shell `CardFace.was`). */
function newWords(face: Element): void {
  for (const x of face.querySelectorAll(".card-was, .card-to")) x.remove();
}

/** The four bolts at the card's corners turn a quarter, and the plate with its old words comes off: the new ones are under it. */
function boltsTurn(box: HTMLElement, ms: number): void {
  for (const b of box.querySelectorAll<SVGElement>("[data-bolt]")) {
    const [x, y, turn] = (b.getAttribute("transform") ?? "").match(/-?[\d.]+/g)?.map(Number) ?? [];
    if (turn === undefined) continue;
    const at = (deg: number) => ({ transform: `translate(${x}px, ${y}px) rotate(${deg}deg)` });
    b.animate([at(turn), { ...at(turn + 40), offset: 0.3 }, { ...at(turn + 40), offset: 0.45 }, at(turn + 90)], { duration: ms * 0.6, easing: "ease-out", fill: "both" });
  }
  const words = box.querySelector<HTMLElement>(".card-text");
  if (words === null) return;
  const plate = words.cloneNode(true) as HTMLElement;
  newWords(box);
  Object.assign(plate.style, { position: "absolute", left: `${words.offsetLeft}px`, top: `${words.offsetTop}px`, width: `${words.offsetWidth}px`, height: `${words.offsetHeight}px`, margin: "0", boxSizing: "border-box", background: "var(--card)", outline: "2px solid var(--game-ink-plum-deep)", borderRadius: "3px", transformOrigin: "0 0" });
  // On the ticket and not in the sheet it is punched from, which would cut the plate off at its edge.
  const card = words.closest("[data-ticket]") ?? words.offsetParent ?? words.parentElement!;
  // Off by its own weight, over the edge of the card.
  if (card instanceof HTMLElement) card.style.overflow = "visible";
  card.append(plate);
  gone(plate, plate.animate([{ translate: "0 0", rotate: "0deg", opacity: 1 }, { translate: "0 0", rotate: "0deg", opacity: 1, offset: 0.4, easing: "cubic-bezier(.5, 0, .9, .6)" }, { opacity: 1, offset: 0.8 }, { translate: "6px 90px", rotate: "9deg", opacity: 0 }], { duration: ms * 1.3, fill: "both" }));
}

/**
 * What lay over the page gives way to it: as `over` goes, a copy of it is left over the page, and `how` moves that away.
 * Nothing of it where the page does not move.
 */
function useGivesWay(over: RefObject<HTMLElement | null>, how: (copy: HTMLElement, el: HTMLElement, app: HTMLElement, pace: number, m: Model) => Animation): void {
  const store = useStore();
  const goes = useRef(how);
  goes.current = how;
  useLayoutEffect(() => {
    const el = over.current;
    return () => {
      const m = store.getSnapshot().model as unknown as Model;
      const [app, pace] = [appOf(), paceOf(m.shell)];
      if (el === null || app === null || pace === 0) return;
      const { box } = held(el, app);
      box.style.zIndex = "calc(var(--z-flight) - 1)";
      box.style.overflow = "hidden";
      app.append(box);
      gone(box, goes.current(box, el, app, pace, m));
    };
  }, []);
}

/** A scene over the page goes by, as its pictures do (scenes.tsx). */
export function useGoesBy(scene: RefObject<HTMLElement | null>): void {
  useGivesWay(scene, (copy, _el, _app, pace) => copy.animate([{ clipPath: "inset(0)", translate: "0 0" }, { clipPath: "inset(0)", translate: "-100% 0" }], { duration: GOES.closes * pace, easing: "cubic-bezier(.45, .05, .35, 1)", fill: "both" }));
}

/**
 * Buck's cab (gift.tsx) gives way to the chart, which unrolls from its wall: `wall`, where it hangs, in shares of the scene.
 * The card taken goes from the floor to the deck in the chart's bar. `offers`: each card he holds out, by its action's key
 * and what it is.
 */
export function useTakenOver(scene: RefObject<HTMLElement | null>, offers: readonly { readonly key: string; readonly kind: string }[], wall: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }): void {
  useGivesWay(scene, (copy, el, app, pace, m) => {
    const [deck, to] = [valueAt(VALUE.deck), rollsWith(m)];
    const took = to === null ? undefined : gaveBy(m.before!.inner, to.inner).cards[0]?.card;
    const nth = offers.findIndex((o) => o.kind === took);
    const card = nth < 0 ? null : el.querySelector<HTMLElement>(`[data-action-key="${offers[nth]!.key}"] [data-card]`);
    if (card !== null && deck !== null) {
      const { box, at } = held(card, app);
      app.append(box);
      gone(box, fly(box, at, standsAt(deck.closest("button, [role=img]") ?? deck, app), 26, GOES.flies * pace));
      gives(deck, 160 * pace, GOES.flies * pace);
      const lay = copy.querySelectorAll<HTMLElement>("[data-lies-on-floor]")[nth];
      if (lay !== undefined) lay.style.visibility = "hidden";
    }
    const hole = (x: number, y: number, w: number, h: number): string => {
      const p = (a: number, b: number) => `${a * 100}% ${b * 100}%`;
      return `polygon(evenodd, ${p(0, 0)}, ${p(1, 0)}, ${p(1, 1)}, ${p(0, 1)}, ${p(0, 0)}, ${p(x, y)}, ${p(x + w, y)}, ${p(x + w, y + h)}, ${p(x, y + h)}, ${p(x, y)})`;
    };
    return copy.animate([{ clipPath: hole(wall.x + wall.w / 2, wall.y, 0, wall.h) }, { clipPath: hole(wall.x, wall.y, wall.w, wall.h), offset: 0.3 }, { clipPath: hole(-0.02, -0.02, 1.04, 1.04) }], { duration: GOES.opens * pace, easing: "cubic-bezier(.45, 0, .25, 1)", fill: "both" });
  });
}

/**
 * Her deck, laid out at a stop (bench.tsx), goes back into the bar as she shuts it or has let a card of it go, and the
 * stop's own page comes. On her way to the chart it runs off with the car it lies on (`leave`).
 */
export function usePutBack(bench: RefObject<HTMLElement | null>): void {
  const store = useStore();
  useLayoutEffect(() => {
    const el = bench.current;
    return () => {
      const m = store.getSnapshot().model as unknown as Model;
      const [app, pace, now, deck] = [appOf(), paceOf(m.shell), pageObs(m), valueAt(VALUE.deck)];
      if (el === null || app === null || pace === 0 || now === null || deck === null || kindOf(m) !== "stop") return;
      const lost = m.before === undefined ? [] : gaveBy(m.before.inner, now.inner).lost;
      const to = standsAt(deck, app);
      const cards = [...el.querySelectorAll<HTMLElement>("[data-from-deck]")].filter((x) => {
        const at = standsAt(x, app);
        return at.x > 0 && at.x < app.offsetWidth && at.y > 0 && at.y < app.offsetHeight && !lost.some((u) => x.querySelector(`[data-card-uid="${u}"]`) !== null);
      });
      const each = cards.map((x) => ({ ...held(x, app), faint: getComputedStyle(x.parentElement!).opacity }));
      each.forEach(({ box, at, faint }, i) => {
        app.append(box);
        gone(box, box.animate([{ translate: "0 0", scale: 1, opacity: faint }, { opacity: faint, offset: 0.7 }, { translate: `${to.x - at.x}px ${to.y - at.y}px`, scale: 0.12, opacity: 0 }], { duration: GOES.comes * 0.75 * pace, delay: Math.min(14, 95 / each.length) * i * pace, easing: "cubic-bezier(.55, 0, .8, .45)", fill: "both" }));
      });
    };
  }, []);
}

/** Where her engine stands on the chart, in `app`'s px; the middle of the page where there is none. */
function sheAt(app: HTMLElement): Spot {
  const engine = document.querySelector("[data-engine]");
  if (engine === null) return { x: app.offsetWidth / 2, y: app.offsetHeight / 2 };
  const { x, y } = standsAt(engine, app);
  return { x, y };
}

/** The page left goes: what lay on the land falls, under the chart that opens over it; a stop's page closes on where she stands. */
function leave(page: NonNullable<Lifted["page"]>, app: HTMLElement, bar: HTMLElement, pace: number): void {
  const { copy, how } = page;
  leaving?.remove();
  leaving = copy;
  if (how === "closes") {
    app.append(copy);
    copy.style.zIndex = "calc(var(--z-flight) - 1)";
    const { x, y } = sheAt(app);
    const far = Math.hypot(Math.max(x, app.offsetWidth - x), Math.max(y, app.offsetHeight - y));
    gone(copy, copy.animate([{ clipPath: `circle(${far}px at ${x}px ${y}px)` }, { clipPath: `circle(0px at ${x}px ${y}px)` }], { duration: GOES.closes * pace, easing: "cubic-bezier(.45, 0, .25, 1)", fill: "both" }));
    return;
  }
  // Under everything of the page that came.
  let under: Element = bar;
  while (under.parentElement !== null && under.parentElement !== app) under = under.parentElement;
  app.insertBefore(copy, under.parentElement === app ? under : null);
  if (how === "rolls") {
    const ms = GOES.opens * pace;
    // She pulls out: what stood on rails runs on, the shed she leaves goes by the other way, the page's own words are gone at once.
    for (const x of copy.querySelectorAll<HTMLElement>("[data-rolls], [data-lies]")) if (x.parentElement?.closest("[data-rolls]") === null) x.animate([{ translate: "0 0" }, { translate: "-108vw 0" }], { duration: ms, easing: "cubic-bezier(.6, 0, .8, .5)", fill: "both" });
    for (const x of copy.querySelectorAll<HTMLElement>("[data-wall]")) x.animate([{ translate: "0 0" }, { translate: "104vw 0" }], { duration: ms, easing: "cubic-bezier(.7, 0, .8, .5)", fill: "both" });
    for (const x of copy.querySelectorAll<HTMLElement>("[data-page-head]")) x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 * pace, fill: "both" });
    gone(copy, copy.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms }));
    return;
  }
  copy.querySelectorAll<HTMLElement>("[data-falls]").forEach((x, i) => x.animate([{ translate: "0 0" }, { translate: x.dataset["falls"] === "along" ? "100vw 0" : `0 ${app.offsetHeight * 0.75}px` }], { duration: GOES.falls * pace, delay: 24 * i * pace, easing: "cubic-bezier(.5, 0, .9, .6)", fill: "both" }));
  gone(copy, copy.animate([{ opacity: 1 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: GOES.falls * pace, fill: "both" }));
}

// ---- the bar ----------------------------------------------------------------------------------------------------------

/** The fight whose pay has come in, so that a page drawn again pays nothing twice. */
let paid: LtObs | null = null;

/**
 * The numbers the bar of a page between fights shows now. `bar`: what the bar is drawn in. `up`: how
 * far a won fight's train goes up on its reward's page.
 */
export function useGoings(m: Model, box: DesignBox | null, bar: RefObject<HTMLElement | null>, now: BarNumbers, up: number): BarNumbers {
  const store = useStore();
  const [, again] = useReducer((n: number) => n + 1, 0);
  const page = pageObs(m);
  const { n, runs } = shownNow(m, now);
  useLayoutEffect(() => {
    if (!runs) return;
    const at = requestAnimationFrame(again);
    return () => cancelAnimationFrame(at);
  });
  const seen = useMemo(() => ({ model: m }), []);
  seen.model = m;
  useLayoutEffect(
    () =>
      store.subscribe(() => {
        const next = store.getSnapshot().model as unknown as Model;
        const [a, b] = [pageObs(seen.model), pageObs(next)];
        if (a === null || b === null || a === b || lifted?.to === b || bar.current === null || paceOf(next.shell) === 0) return;
        lifted = lift(bar.current, seen.model, next);
      }),
    [store],
  );
  useLayoutEffect(() => {
    const el = bar.current;
    const pace = paceOf(m.shell);
    if (el === null || box === null || page === null || pace === 0) return;
    if (lifted?.to === page) {
      const l = lifted;
      lifted = null;
      send(l, el, m, box, pace);
      return;
    }
    // A fight just won: what it paid comes from where its last foe fell.
    const step = m.before;
    if (m.land === undefined || step === undefined || step === paid || step.inner.screen.view !== "encounter" || page.inner.screen.view !== "reward") return;
    paid = step;
    const app = appOf();
    if (app === null) return;
    const from = fellAt(m, box, up);
    if (page.inner.run.gold > step.inner.run.gold) comes(VALUE.gold, app, from, pace, 0);
    if (page.inner.run.hp > m.land.view.inner.hp) comes(valueField.hp(FIG.hero), app, from, pace, GOES.behind * pace);
  }, [page]);
  return n;
}

// ---- what comes -------------------------------------------------------------------------------------------------------

/** When the `i`th thing of an offer comes in, in ms after its page: how long it waits, how long it is on its way, and from when it is seen for what it is, whole and almost at its place. */
export function arrives(i: number, by: { readonly along: boolean; readonly afterFight: boolean }, pace: number): { readonly delay: number; readonly duration: number; readonly seen: number } {
  const [delay, duration] = [((by.afterFight ? GOES.after : 0) + GOES.apart * i) * pace, (by.along ? GOES.runs : GOES.rises) * pace];
  return { delay, duration, seen: delay + 0.4 * duration };
}

/** What is drawn of a thing that comes, without the controls themselves: those stand where they will be from the first frame, so none moves under a pointer. */
function drawnOf(el: Element): readonly Element[] {
  if (el instanceof HTMLButtonElement || el.querySelector("button") !== null) return [...el.children].flatMap(drawnOf);
  return [el];
}

/**
 * What a page offers comes in: each thing under `page` marked `data-comes`, one close behind another, a card up from the
 * page's foot, a carriage ("along") run in on its own rails. `key`: another offer on the same page comes in as well. What
 * is offered takes a press as soon as it is seen, on a phone too (`data-at-once`; SKIP and LEAVE wait there, index.tsx
 * `settleMs`), but a drag over it takes none of it, nor does the second of two quick taps on the foe that stood there.
 * Regression (a film, 2026-12-23): a press where the last foe had stood, made 400 ms after the blow, took a card for the
 * whole run that was not on the page yet.
 */
export function useComes(page: RefObject<HTMLElement | null>, m: Model, key: string): void {
  const store = useStore();
  useEffect(() => (page.current === null ? undefined : dragsTakeNothing(page.current)), []);
  useEffect(() => {
    const [el, settling, opened] = [page.current, store.settling, lastPress()];
    if (el === null || settling === null) return;
    if (opened !== null) swallowAgain(opened);
    // The shell reads a press on what is there at once as one on a card of the hand, after which every stop of the chart
    // it opens would wait (ui/settle.ts `pressed`): this one went where it was meant to go.
    const pressed = (e: PointerEvent): void => settling.pressed(e.timeStamp, false);
    el.addEventListener("pointerdown", pressed);
    return () => el.removeEventListener("pointerdown", pressed);
  }, []);
  useLayoutEffect(() => {
    const el = page.current;
    const pace = paceOf(m.shell);
    if (el === null || pace === 0 || m.before === undefined || m.before === pageObs(m)) return;
    const afterFight = m.before.inner.screen.view === "encounter";
    el.querySelectorAll<HTMLElement>("[data-comes]").forEach((x, i) => {
      const along = x.dataset["comes"] === "along";
      const { delay, duration, seen } = arrives(i, { along, afterFight }, pace);
      // Its controls stand under it all the while; until it is seen a press goes by them, and no pointer lights them up.
      for (const c of [x, ...x.querySelectorAll("button")]) c.animate([{ pointerEvents: "none" }, { pointerEvents: "none" }], { duration: seen });
      for (const part of drawnOf(x)) {
        const comes = part.animate([{ translate: along ? "100vw 0" : "0 42vh", opacity: along ? 1 : 0 }, { opacity: 1, offset: 0.3 }, { translate: "0 0", opacity: 1 }], { duration, delay, easing: "cubic-bezier(.16, .84, .3, 1)", fill: "backwards" });
        // On its way it lies over what stands lower, SKIP or a card, and takes no press of theirs.
        if (part instanceof HTMLElement) {
          part.style.pointerEvents = "none";
          comes.onfinish = comes.oncancel = () => void (part.style.pointerEvents = "");
        }
      }
    });
  }, [key]);
}

/** How far a press goes before it is a drag, in px. */
const DRAGS = 40;

/**
 * A press on an offer that ends far from where it began takes nothing. Regression (played, 2026-12-23): a card of the
 * hand taken hold of just as the last foe fell was one of the cards the fight paid, there in its place, and dragging it
 * took it.
 */
export function dragsTakeNothing(offer: EventTarget, on: EventTarget = window): () => void {
  let from: MouseEvent | null = null;
  const down = (e: Event): void => void (from = e as MouseEvent);
  const up = (e: Event): void => {
    const to = e as MouseEvent;
    if (from !== null && Math.hypot(to.clientX - from.clientX, to.clientY - from.clientY) > DRAGS) swallowReleaseClick(on);
    from = null;
  };
  offer.addEventListener("pointerdown", down);
  on.addEventListener("pointerup", up);
  return () => {
    offer.removeEventListener("pointerdown", down);
    on.removeEventListener("pointerup", up);
  };
}

/** The pages the chart opens over: what a fight paid, on its land, and what lay on a flatcar beside her. */
const UNDER_CHART: ReadonlySet<string> = new Set(["reward", "fence", "study"]);

/**
 * The chart opens over the land from the page's foot, its edge under the train that rolls up to her strip; what stands on
 * it does not move. A phone's chart has no strip, so the land stands under it until it is covered (scene.tsx `stageScene`).
 */
export function useOpens(chart: RefObject<HTMLElement | null>, m: Model): void {
  const { send } = useStore();
  useLayoutEffect(() => {
    const el = chart.current;
    const pace = paceOf(m.shell);
    const covered = (): void => {
      if (m.land !== undefined) send({ kind: "local", msg: { t: "covered" } });
    };
    if (el === null || pace === 0 || m.before === undefined || !UNDER_CHART.has(m.before.inner.screen.view) || m.before === pageObs(m)) return covered();
    const opens = el.animate([{ clipPath: "inset(100% -200px 0 -200px)" }, { clipPath: "inset(0 -200px 0 -200px)" }], { duration: GOES.opens * pace, easing: "cubic-bezier(.45, 0, .25, 1)" });
    opens.onfinish = covered;
    return () => opens.cancel();
  }, []);
}
