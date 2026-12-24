// What is won, bought, given up or changed between fights is seen to go where it goes. A card taken flies into the deck in
// the bar, and the deck's count takes it in as it lands; a fitting flies to its place in the bar's row; money comes from
// where it was won to the money in the bar, which counts up, and leaves it as it is paid; a card given up falls off the
// page; one that is made better has its bolts turned and its old words taken off first; a rider picked up leaps onto the
// train above her; what is owed from here on goes to its place on the chart. The rest of a page closes on her engine, or rolls
// off behind her as she pulls out.
//
// The page that comes is there from the first frame, takes every press, and is what a reader reads: what moves is a copy,
// which takes no press and says nothing, and a number on its way is drawn over a label that has the true one already.
// Nothing here waits, so a press at any moment goes on and the movement ends under it.
//
//   useGoings(model, box, bar)   the bar of every page between fights (chart.tsx `TrainBar`): what its numbers show now
//   useShown(model, has)         the same numbers for what stands beside that bar (chart.tsx `RunCorner`)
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
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import type { RiderKey } from "../content/riders.ts";
import { TRAIN_ACTS } from "../mechanics/train/runstate.ts";
import { aspectOf } from "./art.tsx";
import { seenFrom } from "./come.ts";
import { fellAt } from "./land.tsx";
import { saysPay } from "./offer.ts";
import { OFF_CARS, RIDER_TALL, SUNK, drawnTrain } from "./road.tsx";
import { INK } from "./skin.tsx";
import { stopOf } from "./stopnow.ts";
import type { LtObs, Model, RunTrain } from "./shape.tsx";
import { ART, FIG, VALUE, ZONE, atStation, cameBy, keptDeck, pageObs } from "./shape.tsx";

/** How long each takes, in ms at Normal. */
export const GOES = {
  /** A card or a fitting from where it lay to the bar. */
  flies: 420,
  /** Before a card on offer goes, the conductor's punch clips it: long enough to be seen by somebody who looks at the card. */
  clips: 240,
  /** Before that the page left stands still: while the bolts of a card made better are turned and its old words come off, and while one given up falls off it. */
  turns: 360,
  drops: 230,
  /** A rider picked up trots to the train, leaps aboard, and what she stands on dips. */
  trots: 200,
  leaps: 260,
  dips: 110,
  /** What is owed from here on, from the stop to its place on the chart. */
  owes: 340,
  /** Money and health from where they were won to the bar, the second behind the first; and money paid out of it. */
  comes: 340,
  behind: 80,
  pays: 240,
  /** A number running to what it is now. */
  counts: 220,
  /** What falls off a page is gone; a page closes on her engine; the chart opens over the land. */
  falls: 280,
  closes: 380,
  opens: 480,
  /** An offered card comes up, each so long behind the one before it. */
  rises: 230,
  apart: 55,
  /** How long the land lies open after the blow that wins a fight, her train running free on it, before what it paid is offered: 1.2 s from the blow to its cards. A press ends it (`useComes`). */
  after: 800,
  /** The same for the next offer on that land: what lay there of the last one goes first. */
  clears: 230,
  /** The board beside her on the chart comes out. */
  unfolds: 190,
  /** A flatcar with an offer on it goes for the next one, or runs in; braked, where there is time for it. */
  runs: 440,
  brakes: 450,
  /** The lever goes over as she goes on. It has landed before the chart comes up over it (`opensFor`). */
  pulls: 220,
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
    // An upgrade in a fight is the fight's (Twice Cooked), and its own events tell it.
    better: was.screen.view === "encounter" ? [] : [...had].filter(([u, c]) => (has.get(u)?.tier ?? c.tier) > c.tier).map(([u]) => u),
    fittings: now.run.relics.map((r) => r.relic as string).filter((r) => !worn.has(r)),
    gold: now.run.gold - was.run.gold,
  };
}

/** Who has come aboard since, of those who waited at a Pick-up. */
const pickedUp = (was: LtObs, now: LtObs): RiderKey | undefined => (was.road?.stop?.kind !== "pickup" ? undefined : now.road?.train.riders.find((r) => !was.road!.train.riders.includes(r)));

/** How long a stop's page stands still before it goes, ms at Normal: a card is made the better one on it, one given up falls off it, a rider leaps onto the train over it. */
export function staysFor(was: LtObs, now: LtObs): number {
  const { better, lost } = gaveBy(was.inner, now.inner);
  return better.length > 0 ? GOES.turns : lost.length > 0 ? GOES.drops : pickedUp(was, now) !== undefined ? GOES.trots + GOES.leaps + GOES.dips : 0;
}

/** Whether the page the last step left stands still before the chart comes in its place. */
export const stoodStill = (m: Model): boolean => cameBy(m) !== undefined && pageObs(m) !== null && paceOf(m.shell) > 0 && staysFor(cameBy(m)!, pageObs(m)!) > 0;

// ---- the bar's numbers ------------------------------------------------------------------------------------------------

export type BarNumbers = { readonly gold: number; readonly hp: number; readonly deck: number };
type Count = { readonly from: number; readonly to: number; readonly at: number; readonly ms: number };

/** The step whose numbers run now, and each of them. */
let running: { readonly step: LtObs; readonly begun: number; readonly of: Readonly<Partial<Record<keyof BarNumbers, Count>>> } | null = null;
/** The page the bar showed last, and its health as it stood there: a step that is still told on the page it was taken on has moved it already. */
let showed: { readonly page: LtObs; readonly hp: number } | null = null;

const deckOf = (o: Observation): number => keptDeck(o.run.deck).length;

/** How long a card taken lies there before it goes to the deck, ms at Normal: one of an offer, a fight's or Buck's, is clipped, and one worked on is turned into the better one. */
export function liesFor(was: Observation, gave: Pick<Gave, "better">): number {
  if (gave.better.length > 0) return GOES.turns;
  return was.screen.view === "reward" || was.legal.some((l) => l.action.t === "mech" && l.action.payload.startsWith(`${TRAIN_ACTS.buck}:`)) ? GOES.clips : 0;
}

/** When each number of the bar runs from what it was to what it is, in ms after the page is there. */
function countsOf(was: Observation, page: Observation, now: BarNumbers, hpWas: number, gave: Gave, pace: number): Partial<Record<keyof BarNumbers, Count>> {
  const flies = liesFor(was, gave) + GOES.flies;
  const deck = deckOf(was);
  return {
    ...(gave.gold === 0 ? {} : { gold: { from: was.run.gold, to: now.gold, at: gave.gold > 0 ? ((was.screen.view === "encounter" ? paysAt(page) : 0) + GOES.comes) * pace : 0, ms: GOES.counts * pace } }),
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

/** Whether a step is a drink at the station she stands at. */
export const drinks = (was: Observation, now: Observation): boolean => was.screen.view === "board" && now.screen.view === "board" && was.legal.some((l) => l.action.t === "offDuty") && now.run.hp > was.run.hp;

/** What a step leads to, where it plays on the page it was taken on and what it gives is there from the press on: Buck's card, taken as she rolls to her first fight, and a drink. */
function rollsWith(m: Model): LtObs | null {
  const page = pageObs(m);
  if (page === null || m.before !== page || m.obs === null || m.obs === page) return null;
  return gaveBy(page.inner, m.obs.inner).cards.length > 0 || drinks(page.inner, m.obs.inner) ? m.obs : null;
}

/**
 * The numbers the bar shows now, and whether one is still on its way. Health is counted on from what the bar showed last.
 * Regression (a film, 2026-12-23): at a station it rose to 75 as she drank, fell back to the 49 before it as the page
 * went, and counted up again.
 */
export function shownNow(m: Model, has: BarNumbers, pace = paceOf(m.shell), clock = performance.now()): { readonly n: BarNumbers; readonly runs: boolean } {
  const rolls = rollsWith(m);
  const page = rolls ?? pageObs(m);
  const now = rolls === null ? has : { ...has, deck: deckOf(rolls.inner), hp: rolls.inner.run.hp };
  const seen = showed;
  const shows = (n: BarNumbers, runs: boolean) => {
    if (page !== null) showed = { page, hp: n.hp };
    return { n, runs };
  };
  const step = cameBy(m);
  if (page === null || step === undefined || step === page || step.inner.run.act !== page.inner.run.act) return shows(now, false);
  if (running?.step !== step) {
    // A fight's pay is counted from the health she won it with, not from what she had as its last turn began.
    const hp = m.land !== undefined && step.inner.screen.view === "encounter" ? m.land.view.inner.hp : seen?.page === step ? seen.hp : step.inner.run.hp;
    running = { step, begun: clock, of: pace === 0 ? {} : countsOf(step.inner, page.inner, now, hp, gaveBy(step.inner, page.inner), pace) };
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
export const NAMES = ["data-region", "data-zone", "data-part", "data-control", "data-action-key", "data-action-name", "data-action-label", "data-move-on", "data-way", "data-card", "data-card-uid", "data-card-zone", "data-drop", "data-value-of", "data-stop", "data-stop-state", "data-held", "data-engine", "data-choice", "data-tip-clear", "id", "role", "aria-label", "aria-live", "tabindex"];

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
    // What a drawing names to use itself, its light and its shade, stays named. Regression (a film, 2026-12-23): a
    // station's tower, shed and lamp went flat and dark as the page went, for as long as it was to be seen.
    for (const name of NAMES) if (name !== "id" || x.closest("defs") === null) x.removeAttribute(name);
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

/** The conductor's punch, as it cuts: a cow's bell, 24 px square. */
const BELL = "M9 3.5h6v2.3c2 .8 3.2 2.7 3.2 5V16l2.3 3h-17l2.3-3v-5.2c0-2.3 1.2-4.2 3.2-5zM10 20h4a2 2 0 0 1-4 0z";
const bellAs = (paint: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${BELL}" ${paint}/></svg>`)}")`;
const EDGE = `stroke="${INK.plumDeep}" stroke-width="2.4" stroke-linejoin="round"`;

/** A card taken is a ticket, and is clipped: the hole is in it from the press on and goes with it, the punch presses it down and lets it up, and what was cut out jumps off it and drops. */
function clipped(box: HTMLElement, at: Placed, ms: number): void {
  const [size, x, y] = [at.w * 0.27, at.w * 0.78, at.h * 0.24];
  Object.assign(box.style, { maskImage: `${bellAs('fill="black"')}, linear-gradient(black, black)`, maskSize: `${size}px ${size}px, calc(100% + 80px) calc(100% + 80px)`, maskPosition: `${x - size / 2}px ${y - size / 2}px, -40px -40px`, maskRepeat: "no-repeat", maskComposite: "exclude", maskClip: "no-clip" });
  const bell = (left: number, top: number, paint: string): HTMLElement => {
    const b = document.createElement("div");
    b.setAttribute("aria-hidden", "true");
    Object.assign(b.style, { position: "absolute", left: `${left - size / 2}px`, top: `${top - size / 2}px`, width: `${size}px`, height: `${size}px`, background: `${bellAs(paint)} 0 0 / 100% 100%`, zIndex: OVER, pointerEvents: "none" });
    return b;
  };
  // The hole has an inked edge, as everything cut has: it is seen on a dark picture and on the land behind it.
  box.append(bell(x, y, `fill="none" ${EDGE}`));
  box.animate([{ scale: 1, rotate: "0deg", easing: "ease-out" }, { scale: 0.92, rotate: "-3.5deg", offset: 0.22, easing: "cubic-bezier(.3, 0, .3, 1.6)" }, { scale: 1, rotate: "0deg", offset: 0.8 }, { scale: 1, rotate: "0deg" }], { duration: ms });
  const cut = bell(at.x - at.w / 2 + x, at.y - at.h / 2 + y, `fill="${INK.bone}" ${EDGE}`);
  cut.setAttribute("data-going", "");
  box.after(cut);
  gone(cut, cut.animate(
    [
      { translate: "0 0", rotate: "0deg", easing: "cubic-bezier(.2, .7, .5, 1)" },
      { translate: `${size * 0.7}px ${size * -0.8}px`, rotate: "50deg", offset: 0.3, easing: "cubic-bezier(.5, 0, .9, .6)" },
      { opacity: 1, offset: 0.85 },
      { translate: `${size * 1.9}px ${size * 5}px`, rotate: "230deg", opacity: 0 },
    ],
    { duration: ms * 3, fill: "both" },
  ));
}

/** What takes something in gives by a hair under it, and stands again. */
function gives(at: Element | null, ms: number, delay: number): readonly Animation[] {
  const item = at?.closest("button, [role=img]") ?? at;
  return item instanceof HTMLElement ? [item.animate([{ translate: "0 0" }, { translate: "0 3px", offset: 0.3 }, { translate: "0 0" }], { duration: ms, delay, easing: "ease-out" })] : [];
}

/** Where the deck's count stands in the bar, in `app`'s px; null where the page has none. */
export function deckAt(): Spot | null {
  const [deck, app] = [valueAt(VALUE.deck), appOf()];
  if (deck === null || app === null) return null;
  const { x, y } = standsAt(deck.closest("button, [role=img]") ?? deck, app);
  return { x, y };
}

// ---- what a page lets go ----------------------------------------------------------------------------------------------

type Lifted = {
  /** The page all this goes to, and the one it goes from. */
  readonly to: LtObs;
  readonly was: LtObs;
  readonly gave: Gave;
  readonly things: readonly { readonly box: HTMLElement; readonly at: Placed; readonly goes: "deck" | "better" | "off" | { readonly fitting: string } }[];
  /** What of the page set off, where the shell keeps a picture of the page. */
  readonly sets: HTMLElement | null;
  /** The page left, and how it goes. */
  readonly page: { readonly copy: HTMLElement; readonly how: "closes" | "rolls" | "passes"; /** The lever was pulled for it (`byLever`). */ readonly pulled: boolean } | null;
  /** Where the press was, for what comes from nowhere else on the page. */
  readonly from: Spot | null;
  /** Who was picked up, and what is owed that was not. */
  readonly rider: Boards | null;
  readonly owes: readonly string[];
};
/** A rider picked up: her copy, and where her hooves stand on the train of the page she waited on. */
type Boards = { readonly key: RiderKey; readonly box: HTMLElement; readonly at: Placed; readonly seat: Spot & { readonly h: number }; readonly rail: number };
let lifted: Lifted | null = null;
let leaving: HTMLElement | null = null;
/** The page she came to last by pulling the lever. */
let byLever: LtObs | null = null;

const valueAt = (of: string): HTMLElement | null => document.querySelector<HTMLElement>(`[data-value-of="${of}"]`);

/** What a page of a run is, to what goes off it: the act's chart is one page whatever stands on it. */
export function kindOf(m: Model): "chart" | "reward" | "stop" | "fight" | "other" {
  const o = pageObs(m);
  if (o === null || o.start !== undefined) return "other";
  const { view } = o.inner.screen;
  if (view === "encounter") return "fight";
  if (view === "reward") return "reward";
  return view === "over" ? "other" : view === "fence" || view === "study" || atStation(o) || stopOf(m) !== null ? "stop" : "chart";
}

/** Whether a page is one of those she stands beside (near.ts): what lies there rolls off behind her as she goes on. */
export const besideHer = (o: LtObs): boolean => o.inner.screen.view === "fence" || o.inner.screen.view === "study" || atStation(o);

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

/** Where an element stands once what still runs in with it (staged.tsx `goes`) is at rest. */
function restsAt(el: HTMLElement, app: HTMLElement): Placed {
  const by = el.parentElement === null ? "none" : getComputedStyle(el.parentElement).transform;
  const at = standsAt(el, app);
  return by === "none" ? at : { ...at, x: at.x - new DOMMatrixReadOnly(by).m41 };
}

/** Who is picked up at a stop, from where she waited to her place on the train (road.tsx `drawnTrain`); what she stands on there is marked `data-dips`. */
function boards(app: HTMLElement, key: RiderKey, was: RunTrain, now: RunTrain): Boards | null {
  const she = app.querySelector<HTMLElement>(`[data-rider="${key}"] [data-stood="${key}"]`);
  const train = [...app.querySelectorAll<HTMLElement>('[data-region="stop"] [data-staged] [data-stood]')];
  const engine = train.findIndex((f) => f.dataset["stood"] === ART.engine);
  const seat = drawnTrain(now).seated.find((s) => s.key === key)?.seat;
  if (she === null || engine < 0 || seat === undefined) return null;
  const her = restsAt(train[engine]!, app);
  const h = RIDER_TALL[key] * her.h;
  const rail = her.y + her.h / 2;
  if (typeof seat === "string" && seat !== "back") {
    train[engine]!.dataset["dips"] = "";
    const { x, up } = OFF_CARS[seat];
    return { key, ...held(she, app), rail, seat: { x: her.x + (x - 0.5) * aspectOf(ART.engine) * her.h, y: rail - up * her.h, h } };
  }
  // The carriages follow the engine and Daisy on it, and the caboose follows them.
  const cars = train.slice(engine + 2, engine + 3 + was.cars.length);
  const on = (typeof seat === "number" && seat <= was.cars.length ? cars[seat - 1] : undefined) ?? cars.at(-1);
  if (on === undefined) return null;
  on.dataset["dips"] = "";
  const car = restsAt(on, app);
  return { key, ...held(she, app), rail, seat: { x: car.x, y: car.y - car.h / 2 + SUNK * car.h, h } };
}

/** Before the page that comes is drawn: copies of what goes, as it stands on the page that is there. `by`: the key of the step that went from it. */
function lift(bar: HTMLElement, was: Model, now: Model, by: string | null): Lifted | null {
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
  const came = comes === "chart" ? pickedUp(a, b) : undefined;
  const rider = came === undefined ? null : boards(app, came, a.road!.train, b.road!.train);
  if (rider !== null) took.push(app.querySelector<HTMLElement>(`[data-rider="${rider.key}"] [data-stood="${rider.key}"]`)!);
  if (onLand || (comes === "chart" && (left === "reward" || left === "stop"))) {
    // Where she stood beside what lay on a flatcar or a platform (near.tsx, offer.tsx), it stays behind, or makes way for the next one; the scenes of the stops close.
    const how = onLand ? "passes" : left === "reward" || besideHer(a) ? "rolls" : "closes";
    for (const el of took) el.dataset["took"] = "";
    const copy = document.createElement("div");
    copy.setAttribute("aria-hidden", "true");
    copy.setAttribute("data-going", "");
    Object.assign(copy.style, { position: "absolute", inset: "0", pointerEvents: "none", ...(how === "closes" ? { background: groundOf(root) } : {}) });
    for (const el of root.children) {
      if (el === bar || !(el instanceof HTMLElement) || el.dataset["going"] !== undefined) continue;
      const all = copyOf(el);
      if (onLand) all.style.visibility = "hidden";
      copy.append(all);
    }
    if (onLand) for (const x of copy.querySelectorAll<HTMLElement>("[data-rolls]")) x.style.visibility = "visible";
    for (const x of copy.querySelectorAll<HTMLElement>("[data-took]")) x.style.visibility = "hidden";
    for (const el of took) delete el.dataset["took"];
    const pulled = by !== null && app.querySelector(`[data-region="lever"] [data-action-key="${by}"]`) !== null;
    if (pulled) byLever = b;
    page = { copy, how, pulled };
  }
  // The shell keeps a picture of the page itself, and what goes from it is not in that (turn.tsx). Regression (a film,
  // 2026-12-23): the card taken last before the Devil's scene stood in the page that faded and flew over it.
  const sets = page === null ? (took[0] ?? null) : null;
  if (sets !== null) sets.dataset["took"] = "";
  const owed = a.inner.run.map?.owes ?? [];
  const owes = left === "stop" && comes === "chart" ? (b.inner.run.map?.owes ?? []).filter((x) => !owed.includes(x)) : [];
  return { to: b, was: a, gave, things, sets, page, rider, owes, from: p === null || k === 0 ? null : { x: (p.x - at.left) / k, y: (p.y - at.top) / k } };
}

/** The bar's own glyph beside a number, as what goes to it or from it: `size` px, its middle at `at`. */
function token(of: string, app: HTMLElement, at: Spot, size: number): { readonly box: HTMLElement; readonly at: Placed } | null {
  const glyph = valueAt(of)?.previousElementSibling;
  if (glyph == null) return null;
  const box = document.createElement("div");
  box.setAttribute("aria-hidden", "true");
  box.setAttribute("data-going", "");
  Object.assign(box.style, { position: "absolute", left: `${at.x - size / 2}px`, top: `${at.y - size / 2}px`, width: `${size}px`, height: `${size}px`, zIndex: OVER, pointerEvents: "none" });
  // Her purse stands there as a card, and what goes to it and from it is money (clopper.tsx `Purse`).
  const copy = copyOf(glyph.querySelector("[data-token] > *") ?? glyph);
  Object.assign(copy.style, { width: "100%", height: "100%", visibility: "visible" });
  box.append(copy);
  app.append(box);
  return { box, at: { ...at, w: size, h: size } };
}

/** The size money is on its way, and a glyph of the bar's. */
const COIN = 40, GLYPH = 18;

/** Money, or health, from `at` to its number in the bar. */
function comes(of: string, app: HTMLElement, at: Spot, pace: number, delay: number): readonly Animation[] {
  const to = valueAt(of)?.previousElementSibling;
  const t = token(of, app, at, COIN);
  if (t === null || to == null) return [];
  const goes = fly(t.box, t.at, standsAt(to, app), GLYPH, GOES.comes * pace, delay);
  gone(t.box, goes);
  // It is not there before it sets out. Regression (the look at the wagon, 2026-12-23): hidden by its visibility, which the
  // glyph in it has of its own, a banknote hung over the empty ground for a second before the car came with the money.
  return [goes, t.box.animate([{ opacity: 0 }, { opacity: 0 }], { duration: delay }), ...gives(valueAt(of), 160 * pace, delay + GOES.comes * pace)];
}

/** The page that came is drawn: everything lifted goes on its way. */
function send(l: Lifted, bar: HTMLElement, m: Model, box: DesignBox, pace: number): void {
  const app = appOf();
  if (app === null) return;
  delete l.sets?.dataset["took"];
  const deck = valueAt(VALUE.deck);
  const lies = liesFor(l.was.inner, l.gave) * pace;
  const stays = staysFor(l.was, l.to) * pace;
  const moves: Animation[] = [];
  if (l.page !== null) moves.push(...leave(l.page, app, bar, pace, stays));
  if (l.page !== null && l.rider !== null) moves.push(...goesAboard(l.rider, l.page.copy, pace));
  owedAt(l.owes, app, pace, stays);
  for (const t of l.things) {
    app.append(t.box);
    if (t.goes === "deck" || t.goes === "better") {
      if (t.goes === "better") boltsTurn(t.box, lies);
      if (deck !== null) {
        const flies = fly(t.box, t.at, standsAt(deck.closest("button, [role=img]") ?? deck, app), 26, GOES.flies * pace, lies);
        moves.push(flies);
        gone(t.box, flies);
        gives(deck, 160 * pace, lies + GOES.flies * pace);
        if (t.goes === "deck" && lies > 0) clipped(t.box, t.at, lies);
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
  if (l.page !== null && stays > 0) {
    const stands = l.page.copy.animate([], { duration: stays });
    stands.onfinish = () => sayTouch("back", { kind: "control", id: CLOSES_HEARD });
    moves.push(stands);
    holds(l.page.copy, moves, stays);
  }
  if (drinks(l.was.inner, l.to.inner)) drinksUp(l.to, app, pace);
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
    b.animate([at(turn), { ...at(turn + 40), offset: 0.4 }, { ...at(turn + 40), offset: 0.55 }, { ...at(turn + 90), offset: 0.86 }, at(turn + 90)], { duration: ms, fill: "both" });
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
  gone(plate, plate.animate([{ translate: "0 0", rotate: "0deg", opacity: 1 }, { translate: "0 0", rotate: "0deg", opacity: 1, offset: 0.4, easing: "cubic-bezier(.5, 0, .9, .6)" }, { opacity: 1, offset: 0.8 }, { translate: "6px 90px", rotate: "9deg", opacity: 0 }], { duration: ms, fill: "both" }));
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
      if (el === null || app === null || pace === 0 || m.back === true) return;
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
      gone(box, fly(box, at, standsAt(deck.closest("button, [role=img]") ?? deck, app), 26, GOES.flies * pace, GOES.clips * pace));
      gives(deck, 160 * pace, (GOES.clips + GOES.flies) * pace);
      clipped(box, at, GOES.clips * pace);
      const lay = copy.querySelectorAll<HTMLElement>("[data-lies-on-floor]")[nth];
      if (lay !== undefined) lay.style.visibility = "hidden";
    }
    if (took === undefined) goesOver(copy, pace);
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
      if (el === null || app === null || pace === 0 || now === null || deck === null || kindOf(m) !== "stop" || m.back === true) return;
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

/**
 * A rider picked up trots to the train over her, leaps, and what she stands on there dips under her; she goes with the
 * page she stands on. Regression (a film, 2026-12-23): she was cut away with the page, and stood small on the train of
 * the next one.
 */
function goesAboard(r: Boards, page: HTMLElement, pace: number): readonly Animation[] {
  const { box, at, seat } = r;
  page.append(box);
  const ms = GOES.trots + GOES.leaps;
  const [small, feet, runs] = [seat.h / at.h, at.y + at.h / 2, GOES.trots / ms];
  /** Her middle and size with her feet at a place, `k` of the size she waited at. */
  const stands = (x: number, y: number, k: number) => ({ translate: `${x - at.x}px ${y - (k * at.h) / 2 - at.y}px`, scale: k });
  // To the grass before the rail, in two bounds, small as she gets there.
  const near = { x: seat.x, y: r.rail + seat.h * 0.25 };
  const along = (t: number, up: number) => stands(at.x + (near.x - at.x) * t, feet + (near.y - feet) * t - up * at.h, 1 + (small * 1.08 - 1) * t);
  const goes = box.animate(
    [
      { ...along(0, 0), offset: 0, easing: "ease-out" },
      { ...along(0.3, 0.09), offset: runs * 0.27, easing: "ease-in" },
      { ...along(0.55, 0), offset: runs * 0.52, easing: "ease-out" },
      { ...along(0.8, 0.04), offset: runs * 0.77, easing: "ease-in" },
      { ...along(1, 0), offset: runs, easing: "cubic-bezier(.2, .7, .5, 1)" },
      { ...stands(seat.x, seat.y - seat.h * 0.45, small), offset: runs + (1 - runs) * 0.6, easing: "cubic-bezier(.5, 0, .8, .5)" },
      { ...stands(seat.x, seat.y, small), offset: 1 },
    ],
    { duration: ms * pace, fill: "both" },
  );
  goes.onfinish = () => {
    for (const id of aboardHeard(r.key)) sayTouch("back", { kind: "control", id });
  };
  // A train still running in is there as she is.
  for (const a of page.getAnimations({ subtree: true })) {
    const left = a instanceof CSSAnimation && a.animationName === "lt-goes-in" ? Number(a.effect?.getComputedTiming().endTime ?? 0) - Number(a.currentTime ?? 0) : 0;
    if (left > ms * pace) a.updatePlaybackRate(left / (ms * pace));
  }
  const dip = (el: HTMLElement, by: number): Animation => el.animate([{ translate: "0 0" }, { translate: `0 ${by}px`, offset: 0.35, easing: "ease-out" }, { translate: `0 ${-by * 0.25}px`, offset: 0.75 }, { translate: "0 0" }], { duration: GOES.dips * pace, delay: ms * pace, easing: "ease-in", composite: "accumulate" });
  const by = Math.max(2, seat.h * 0.09);
  return [goes, dip(box, by), ...[...page.querySelectorAll<HTMLElement>("[data-dips]")].map((x) => dip(x, by))];
}

/** What is said as a rider lands: the knock of the car under her, and her own moo (touch.ts). */
export const aboardHeard = (key: RiderKey): readonly [string, string] => ["rider:lands", `rider:moo:${key}`];

/** What a page says as a slip of what is owed lies down on the chart (touch.ts). */
export const OWED_HEARD = "owes:lies";

/**
 * What the answer given at a stop leaves owing goes from the stop to its slip at the chart's foot, `after` ms after the
 * page. Regression (a film, 2026-12-23): it lay there as the page closed, and nothing said that it was new.
 */
function owedAt(owes: readonly string[], app: HTMLElement, pace: number, after: number): void {
  const slips = new Set(owes.flatMap((said) => [...app.querySelectorAll<HTMLElement>("[data-owed]")].filter((x) => x.dataset["owed"]!.split("\n").includes(said))));
  const she = sheAt(app);
  for (const slip of slips) {
    const { box, at } = held(slip, app);
    app.append(box);
    const goes = box.animate([{ translate: `${she.x - at.x}px ${she.y - at.y}px`, scale: 0.25, rotate: "-9deg", opacity: 0 }, { opacity: 1, offset: 0.25 }, { translate: "0 0", scale: 1.05, rotate: "-2deg", offset: 0.88 }, { translate: "0 0", scale: 1, rotate: "0deg", opacity: 1 }], { duration: GOES.owes * pace, delay: after, easing: "cubic-bezier(.3, .1, .3, 1)", fill: "both" });
    gone(box, goes);
    slip.animate([{ opacity: 0 }, { opacity: 0 }], { duration: after + GOES.owes * pace });
    goes.onfinish = () => sayTouch("back", { kind: "control", id: OWED_HEARD });
  }
}

/** What a page that stood still says as it closes on the chart (touch.ts); one that closes with the press is heard with the change (audio.ts). */
export const CLOSES_HEARD = "page:closes";

/** Where her engine stands on the chart, in `app`'s px; the middle of the page where there is none. */
function sheAt(app: HTMLElement): Spot {
  const engine = document.querySelector("[data-engine]");
  if (engine === null) return { x: app.offsetWidth / 2, y: app.offsetHeight / 2 };
  const { x, y } = standsAt(engine, app);
  return { x, y };
}

/**
 * While the page left stands still it is the page he sees, so a press on it is for nothing under it: it lets the page go at
 * once. `moves` go on to `stays`, in ms from their start. Regression (a film, 2026-12-23): the shed closed round the
 * better card before it was seen, and the page a card was given up on was another in one frame.
 */
function holds(copy: HTMLElement, moves: readonly Animation[], stays: number): void {
  copy.style.pointerEvents = "auto";
  const lets = (): void => void (copy.style.pointerEvents = "none");
  copy.animate([], { duration: stays }).finished.then(lets, lets);
  copy.addEventListener(
    "pointerdown",
    () => {
      lets();
      swallowReleaseClick();
      const left = stays - Number(moves[0]?.currentTime ?? stays);
      if (left > 0) for (const a of [...moves, ...opening]) if (a.currentTime !== null) a.currentTime = Number(a.currentTime) + left;
    },
    { once: true },
  );
}

/**
 * The outermost layer round `bar` that does not hold the land too, or null where it is not in `app`. Regression (a film of a
 * first run, 2026-12-24): the shell had put the land and the page in one box (StepBack.tsx), the page left was laid under
 * that box and so under the land, and for a day every page that rolls away was gone in one picture.
 */
export function layerOf<T extends { readonly parentElement: T | null; contains(x: T | null): boolean }>(bar: T, app: T, land: T | null): T | null {
  let layer: T | null = bar;
  while (layer !== null && layer.parentElement !== app && !(land !== null && layer.parentElement?.contains(land) === true)) layer = layer.parentElement;
  return layer;
}

/** The page left goes, `stays` ms after the one that comes is there: what lay on a flatcar rolls off with it, under the chart that opens over the land; a stop's scene closes on where she stands. */
function leave(page: NonNullable<Lifted["page"]>, app: HTMLElement, bar: HTMLElement, pace: number, stays: number): readonly Animation[] {
  const { copy, how, pulled } = page;
  leaving?.remove();
  leaving = copy;
  if (pulled) goesOver(copy, pace);
  if (how === "closes") {
    app.append(copy);
    copy.style.zIndex = "calc(var(--z-flight) - 1)";
    const { x, y } = sheAt(app);
    const far = Math.hypot(Math.max(x, app.offsetWidth - x), Math.max(y, app.offsetHeight - y));
    // The lever's corner is the farthest from her and goes first: where it was pulled the page sets off slower, so that the arm is seen to land.
    const easing = pulled ? "cubic-bezier(.75, 0, .25, 1)" : "cubic-bezier(.45, 0, .25, 1)";
    const closes = copy.animate([{ clipPath: `circle(${far}px at ${x}px ${y}px)` }, { clipPath: `circle(0px at ${x}px ${y}px)` }], { duration: GOES.closes * pace, delay: stays, easing, fill: "both" });
    gone(copy, closes);
    return [closes];
  }
  // Under everything of the page that came, and over the land.
  const layer = layerOf<Element>(bar, app, app.querySelector('[data-region="stage"]'));
  (layer?.parentElement ?? app).insertBefore(copy, layer);
  // While it stands still it is over the chart, which opens as it goes.
  if (stays > 0) {
    copy.style.zIndex = "calc(var(--z-flight) - 1)";
    const under = (): void => void (copy.style.zIndex = "");
    copy.animate([], { duration: stays }).finished.then(under, under);
  }
  // She pulls out: what stood on rails stays behind at the pace it had, the shed she leaves goes by the other way, the page's own words are gone at once. The chart opens over it (`useOpens`), and waits for it as well.
  // Pulled by the lever it sets off at once, and is on its way before the chart is over it.
  const ms = (how === "passes" ? GOES.runs : GOES.opens) * pace;
  const rolls = { duration: ms, delay: stays, easing: pulled ? "cubic-bezier(.33, 0, .67, .33)" : "cubic-bezier(.6, 0, .8, .5)", fill: "both" } as const;
  const goes = [...copy.querySelectorAll<HTMLElement>("[data-rolls], [data-lies]")].filter((x) => x.parentElement?.closest("[data-rolls]") === null).map((x) => x.animate([{ translate: "0 0" }, { translate: "-108vw 0" }], rolls));
  for (const x of copy.querySelectorAll<HTMLElement>("[data-wall]")) goes.push(x.animate([{ translate: "0 0" }, { translate: "104vw 0" }], { ...rolls, easing: "cubic-bezier(.7, 0, .8, .5)" }));
  for (const x of copy.querySelectorAll<HTMLElement>("[data-page-head]")) goes.push(x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 * pace, delay: stays, fill: "both" }));
  const stands = copy.animate([{ opacity: 1 }, { opacity: 1 }], { duration: ms, delay: stays });
  gone(copy, stands);
  return [stands, ...goes];
}
/** The lever that was pulled goes over with the page it was pulled on, `copy`, from where the hand let go of it. */
function goesOver(copy: HTMLElement, pace: number): void {
  const arm = copy.querySelector<SVGElement>("[data-arm]");
  if (arm === null) return;
  const from = Number(/rotate\(([\d.]+)/.exec(arm.getAttribute("transform") ?? "")?.[1] ?? 0);
  arm.animate(ARM_GOES.map(([offset, by]) => ({ offset, transform: `rotate(${offset < ARM_LANDS ? Math.max(from, by) : by}deg)` })), { duration: GOES.pulls * pace, easing: "ease-out", fill: "both" });
  arm.animate([], GOES.pulls * ARM_LANDS * pace).onfinish = () => sayTouch("back", { kind: "control", id: PULLED_HEARD });
}
/** The arm pulled over all its notches, in degrees, as the lever's own moves have it (lever.tsx `PULL`). */
export const ARM_LANDS = 0.64;
const ARM_GOES = [[0, 0], [0.3, 36], [ARM_LANDS, 68.5], [0.84, 62.5], [1, 64]] as const;
/** What the hand hears as it lands. */
export const PULLED_HEARD = "lever:over";

// ---- the bar ----------------------------------------------------------------------------------------------------------

/** The fight whose pay has come in, so that a page drawn again pays nothing twice, and that pay on its way. */
let paid: LtObs | null = null;
let paying: Animation[] = [];
/** What the page says as a fight's money gets to the bar (touch.ts): it is heard as it is counted, also where a press has brought it sooner. */
export const PAID_HEARD = "pay:lands";
const paidHeard = (): void => sayTouch("back", { kind: "control", id: PAID_HEARD });
/** From when the money of a fight just won is on its way, in ms after its page: once the car it is lettered on stands there; at once where no car's side has it. */
const paysAt = (o: Observation): number => {
  const { delay, duration } = arrives(0, { along: true, waits: GOES.after }, 1);
  return saysPay(o) ? delay + duration : 0;
};
/** What was still to come of a fight's pay comes `ms` sooner. */
function paysSooner(ms: number): void {
  for (const a of paying) if (a.currentTime !== null) a.currentTime = Number(a.currentTime) + ms;
  if (running !== null) running = { ...running, begun: running.begun - ms };
}

/** The numbers a page between fights shows now, drawn again for as long as one of them runs. */
export function useShown(m: Model, now: BarNumbers): BarNumbers {
  const [, again] = useReducer((n: number) => n + 1, 0);
  const { n, runs } = shownNow(m, now);
  useLayoutEffect(() => {
    if (!runs) return;
    const at = requestAnimationFrame(again);
    return () => cancelAnimationFrame(at);
  });
  return n;
}

/**
 * The numbers the bar of a page between fights shows now. `bar`: what the bar is drawn in. `up`: how
 * far a won fight's train goes up on its reward's page.
 */
export function useGoings(m: Model, box: DesignBox | null, bar: RefObject<HTMLElement | null>, now: BarNumbers, up: number): BarNumbers {
  const store = useStore();
  const page = pageObs(m);
  const n = useShown(m, now);
  const seen = useMemo(() => ({ model: m }), []);
  seen.model = m;
  useLayoutEffect(
    () =>
      store.subscribe(() => {
        const next = store.getSnapshot().model as unknown as Model;
        const [a, b] = [pageObs(seen.model), pageObs(next)];
        if (a === null || b === null || a === b || lifted?.to === b || bar.current === null || paceOf(next.shell) === 0 || next.back === true) return;
        lifted = lift(bar.current, seen.model, next, store.lastStep()?.key ?? null);
      }),
    [store],
  );
  useLayoutEffect(() => {
    const el = bar.current;
    const pace = paceOf(m.shell);
    if (el === null || box === null || page === null) return;
    if (pace > 0 && lifted?.to === page) {
      const l = lifted;
      lifted = null;
      send(l, el, m, box, pace);
      return;
    }
    // A fight just won: what it paid comes from where its last foe fell.
    const step = cameBy(m);
    if (m.land === undefined || step === undefined || step === paid || step.inner.screen.view !== "encounter" || page.inner.screen.view !== "reward") return;
    paid = step;
    const app = appOf();
    if (app === null) return;
    const pays = page.inner.run.gold > step.inner.run.gold;
    // Where nothing moves it is there with the page.
    if (pace === 0) return void (pays && paidHeard());
    const from = fellAt(m, box, up);
    paying = [];
    if (page.inner.run.hp > m.land.view.inner.hp) paying.push(...comes(valueField.hp(FIG.hero), app, from, pace, GOES.behind * pace));
    if (!pays) return;
    // The money comes off the car's side, where it is lettered; as it stands now the car stands at its place.
    const side = document.querySelector<HTMLElement>('[data-paid="gold"] > svg');
    const money = comes(VALUE.gold, app, side === null ? from : standsAt(side, app), pace, paysAt(page.inner) * pace);
    if (money[0] !== undefined) money[0].onfinish = paidHeard;
    paying.push(...money);
  }, [page]);
  // A drink is poured at the press, also while the station still plays it.
  const poured = page !== null && rollsWith(m) !== null && drinks(page.inner, m.obs!.inner) ? m.obs : null;
  useLayoutEffect(() => {
    const [app, pace] = [appOf(), paceOf(m.shell)];
    if (poured !== null && app !== null && pace > 0) drinksUp(poured, app, pace);
  }, [poured]);
  return n;
}

/** The board beside her comes out from where she stands, `from` on it, each time another does (`key`). Regression (a film, 2026-12-23): it was there in one frame. */
export function useUnfolds(board: RefObject<HTMLElement | null>, from: Spot, key: string): void {
  const store = useStore();
  useLayoutEffect(() => {
    const { model, shell } = store.getSnapshot() as unknown as { readonly model: Model; readonly shell: Pick<ShellState, "settings"> };
    const pace = paceOf(shell);
    if (board.current === null || pace === 0 || cameBy(model) === undefined) return;
    board.current.animate([{ transformOrigin: `${from.x}px ${from.y}px`, scale: 0.2, opacity: 0 }, { opacity: 1, offset: 0.4 }, { transformOrigin: `${from.x}px ${from.y}px`, scale: 1, opacity: 1 }], { duration: GOES.unfolds * pace, easing: "cubic-bezier(.2, .9, .3, 1.15)" });
  }, [key]);
}

/** What the reader says as her card is put on it (station.tsx): its two tones, once a station. */
export const TAGGED_HEARD = "clopper:tags";

/** The drink that was poured last: seen on the page before it and on the one after, it is poured once. */
let drunk: LtObs | null = null;

/** A drink at the station: it runs from the tower's spout, and her health goes from there to the bar. */
function drinksUp(to: LtObs, app: HTMLElement, pace: number): void {
  if (drunk === to) return;
  drunk = to;
  comes(valueField.hp(FIG.hero), app, pours(app, pace), pace, GOES.behind * pace);
}

/** Water falls from the tower's spout onto the platform (station.tsx `data-spout`, on the page or on the copy of it that goes); returns where the heart rises. */
function pours(app: HTMLElement, pace: number): Spot {
  const spout = document.querySelector<HTMLElement>("[data-spout]");
  if (spout === null) return sheAt(app);
  const { x, y, h } = standsAt(spout, app);
  const u = h / 170;
  const drop = (style: Partial<CSSStyleDeclaration>): HTMLElement => {
    const el = document.createElement("span");
    el.setAttribute("aria-hidden", "true");
    Object.assign(el.style, { position: "absolute", background: INK.brim, ...style });
    spout.append(el);
    return el;
  };
  const wide = 15 * u;
  const jet = drop({ left: `${-wide / 2}px`, top: "0", bottom: "0", width: `${wide}px`, borderRadius: `0 0 ${wide}px ${wide}px` });
  gone(jet, jet.animate([{ clipPath: "inset(0 0 100% 0)", easing: "ease-in" }, { clipPath: "inset(0 0 0 0)", offset: 0.2 }, { clipPath: "inset(0 0 0 0)", offset: 0.72, easing: "ease-in" }, { clipPath: "inset(100% 0 0 0)" }], { duration: 420 * pace, fill: "both" }));
  for (let i = 0; i < 9; i++) {
    const size = (6 + 2 * (i % 3)) * u;
    const d = drop({ left: `${-size / 2}px`, bottom: "0", width: `${size}px`, height: `${size}px`, borderRadius: "50%" });
    const far = (i % 2 === 0 ? 1 : -1) * (16 + 11 * (i % 4)) * u;
    gone(d, d.animate([{ translate: "0 0", opacity: 1, easing: "ease-out" }, { translate: `${far * 0.6}px ${-(20 + 7 * (i % 3)) * u}px`, opacity: 1, offset: 0.45, easing: "ease-in" }, { translate: `${far}px 4px`, opacity: 0 }], { duration: 280 * pace, delay: (80 + 30 * i) * pace, fill: "both" }));
  }
  return { x, y: y - h * 0.2 };
}

// ---- what comes -------------------------------------------------------------------------------------------------------

/**
 * When the `i`th thing of an offer comes in, in ms after its page: how long it waits, how long it is on its way and how it
 * goes, and from when it is seen for what it is, whole and almost at its place. A flatcar that comes over land that lies
 * open sets off sooner, and brakes all the way: it is seen no later. Regression (the look at the won fight, 2026-12-24): it
 * waited as long as the cards of a page do and then came 620 px in one picture, and was heard to roll in after that.
 */
export function arrives(i: number, by: { readonly along: boolean; /** How long the land lies open before the first of them, ms at Normal. */ readonly waits: number }, pace: number): { readonly delay: number; readonly duration: number; readonly seen: number; readonly easing: string; readonly brakes: boolean } {
  const [delay, duration] = [(by.waits + GOES.apart * i) * pace, (by.along ? GOES.runs : GOES.rises) * pace];
  const seen = delay + 0.4 * duration;
  if (!by.along || by.waits === 0) return { delay, duration, seen, easing: "cubic-bezier(.16, .84, .3, 1)", brakes: false };
  const ms = Math.min(GOES.brakes * pace, seen / CAR_SEEN);
  return { delay: seen - CAR_SEEN * ms, duration: ms, seen, easing: CAR_BRAKES, brakes: true };
}
/** A flatcar's way in: 1.85 u - 0.85 u², evenly braked down to the walk it meets its stop at; and how much of its time it has gone when 6% of that way is left. */
const CAR_BRAKES = "cubic-bezier(.333, .617, .667, .95)";
const CAR_SEEN = 0.808;
/** It goes over its stop by so many px, by the page's height, and comes back; the cards on it farther, for they lean. */
const CAR_STOPS = { ms: 190, by: 0.006, cards: 0.013 } as const;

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
    seenFrom(performance.now());
    const step = cameBy(m);
    if (el === null || pace === 0 || step === undefined || step === pageObs(m)) return;
    const was = step.inner.screen.view;
    const waits = was === "encounter" ? GOES.after : was === "reward" ? GOES.clears : 0;
    const moves: Animation[] = [];
    el.querySelectorAll<HTMLElement>("[data-comes]").forEach((x, i) => {
      const along = x.dataset["comes"] === "along";
      const { delay, duration, seen, easing, brakes } = arrives(i, { along, waits }, pace);
      // Its controls stand under it all the while; until it is seen a press goes by them, and no pointer lights them up.
      for (const c of [x, ...x.querySelectorAll("button")]) moves.push(c.animate([{ pointerEvents: "none" }, { pointerEvents: "none" }], { duration: seen }));
      for (const part of drawnOf(x)) {
        const comes = part.animate([{ translate: along ? "100vw 0" : "0 42vh", opacity: along ? 1 : 0 }, { opacity: 1, offset: 0.3 }, { translate: "0 0", opacity: 1 }], { duration, delay, easing, fill: "backwards" });
        moves.push(comes);
        if (brakes) {
          const over = `${-el.offsetHeight * (part.closest("button") === null ? CAR_STOPS.by : CAR_STOPS.cards)}px 0`;
          moves.push(part.animate([{ translate: "0 0", easing: "ease-out" }, { translate: over, offset: 0.35, easing: "ease-in-out" }, { translate: "0 0" }], { duration: CAR_STOPS.ms * pace, delay: delay + duration }));
        }
        // On its way it lies over what stands lower, SKIP or a card, and takes no press of theirs.
        if (part instanceof HTMLElement) {
          part.style.pointerEvents = "none";
          comes.onfinish = comes.oncancel = () => void (part.style.pointerEvents = "");
        }
      }
    });
    if (waits === 0 || moves.length === 0) return;
    // The way past the offer stands there at rest, dark, and lights as the offer is seen.
    const first = arrives(0, { along: true, waits }, pace);
    const opens = waits * pace, { seen } = first;
    seenFrom(performance.now() + seen);
    for (const way of (appOf() ?? el).querySelectorAll<HTMLElement>("[data-move-on]")) moves.push(way.animate([{ opacity: 0.3, pointerEvents: "none" }, { opacity: 0.3, pointerEvents: "none", offset: opens / seen }, { opacity: 1, pointerEvents: "none" }], { duration: seen }));
    // Heard as the first of it sets off.
    const begins = el.animate([], { duration: first.delay });
    moves.push(begins);
    begins.onfinish = () => sayTouch("back", { kind: "control", id: COMES_HEARD });
    // And as its flatcar meets its stop.
    const stops = el.animate([], { duration: first.delay + first.duration });
    moves.push(stops);
    stops.onfinish = () => sayTouch("back", { kind: "control", id: CAR_STANDS_HEARD });
    return opensAt(moves, opens, window, (sooner) => {
      seenFrom(performance.now() + seen - opens);
      paysSooner(sooner);
    });
  }, [key]);
}

/** What a page says as an offer begins to come up on it (touch.ts). */
export const COMES_HEARD = "offer:comes";
/** And as the flatcar it comes on stands. */
export const CAR_STANDS_HEARD = "offer:stands";

/**
 * Any press or key while the land still lies open brings what is offered at once: `moves` go on to `opens`, in ms from
 * their start. A second quick press in the same place takes nothing of it. Returns what ends the listening. Regression
 * (a film, 2026-12-23): one who pressed on and on where the last foe had stood brought the cards with one press and took
 * one, unread, with the next. `then`: told how many ms sooner it comes.
 */
export function opensAt(moves: readonly Pick<Animation, "currentTime">[], opens: number, on: EventTarget = window, then?: (sooner: number) => void): () => void {
  const press = (e: Event): void => {
    end();
    const left = opens - Number(moves[0]!.currentTime ?? opens);
    if (left <= 0) return;
    for (const a of moves) if (a.currentTime !== null) a.currentTime = Number(a.currentTime) + left;
    then?.(left);
    // Its own click is not the second press.
    if (e.type === "pointerdown") on.addEventListener("click", (c) => swallowAgain({ x: (c as MouseEvent).clientX, y: (c as MouseEvent).clientY, at: c.timeStamp }, on), { capture: true, once: true });
  };
  const end = (): void => {
    for (const type of ["pointerdown", "keydown"]) on.removeEventListener(type, press, { capture: true });
  };
  for (const type of ["pointerdown", "keydown"]) on.addEventListener(type, press, { capture: true });
  return end;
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

/** The pages the chart opens over: what a fight paid, on its land, and what stood beside her. */
const underChart = (o: LtObs): boolean => o.inner.screen.view === "reward" || besideHer(o);
/** What is seen of the chart as it comes up, from its foot and 200 px past its two sides. A mask, and not a cut: what it hides still takes a press. */
const SHOWS = { maskImage: "linear-gradient(black, black)", maskRepeat: "no-repeat", maskPosition: "-200px 100%", maskClip: "no-clip" } as const;
/** The chart as it opens and the land it waits with, for a press on the page that still stands over it (`holds`). */
let opening: readonly Animation[] = [];

/**
 * How long the chart waits, in ms at Normal, and how long it is on its way up. `pulled`: by the lever, which lies where the
 * chart comes up first, and has landed before it moves; it is whole as soon as ever. Regression (the look at the wagon,
 * 2026-12-23): it was over the lever 100 ms after the pull, and the arm landed, and was heard, under the paper.
 */
export function opensFor(pulled: boolean): { readonly waits: number; readonly ms: number } {
  const waits = pulled ? GOES.pulls * ARM_LANDS : 0;
  return { waits, ms: GOES.opens - waits };
}

/**
 * The chart opens over the land from the page's foot, its edge under the train that rolls up to her strip; what stands on
 * it does not move. A phone's chart has no strip, so the land stands under it until it is covered (scene.tsx `stageScene`).
 * `under`: a painting comes over the page (scenes.tsx). The land lies there until it has, on a desk too, and the chart is
 * there behind it, whole. Regression (the look at the won fight, 2026-12-24): after a boss's last prize the next act's chart
 * was up for 240 ms before that act's first words were said over it.
 */
export function useOpens(chart: RefObject<HTMLElement | null>, m: Model, has: "strip" | "no strip", under: boolean): void {
  const { send } = useStore();
  useLayoutEffect(() => {
    const el = chart.current;
    const pace = paceOf(m.shell);
    const covered = (): void => {
      if (m.land !== undefined) send({ kind: "local", msg: { t: "covered" } });
    };
    const goes = (): void => {
      if (m.stands === true) send({ kind: "local", msg: { t: "goes" } });
    };
    const step = cameBy(m);
    if (el === null || pace === 0 || step === undefined || !underChart(step) || step === pageObs(m)) return void (goes(), covered());
    // It waits for the page that stands still first, and the land under both till it is up over most of what the shed's
    // arches show of it, on a phone over all. Regression (a film, 2026-12-23): the land changed at the press, behind a page at rest.
    const stays = staysFor(step, pageObs(m)!) * pace;
    const pulled = byLever === pageObs(m);
    const { waits, ms } = opensFor(pulled);
    if (under) {
      const covers = el.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(100% 0 0 0)" }], { duration: (stays + GOES.closes) * pace });
      opening = [covers];
      covers.onfinish = () => (goes(), covered());
      return () => covers.cancel();
    }
    const up = "cubic-bezier(.45, 0, .25, 1)";
    const opens = el.animate([{ clipPath: "inset(100% -200px 0 -200px)" }, { clipPath: "inset(0 -200px 0 -200px)" }], { duration: GOES.opens * pace, delay: stays, easing: up, fill: "backwards" });
    // What waits for the lever is only the sight of it: it takes a press where it would have been by now.
    const seen = waits === 0 ? null : el.animate([{ ...SHOWS, maskSize: "calc(100% + 400px) 0%" }, { ...SHOWS, maskSize: "calc(100% + 400px) 100%" }], { duration: ms * pace, delay: stays + waits * pace, easing: up, fill: "backwards" });
    const stands = el.animate([], { duration: stays + (waits + (has === "strip" ? 0.35 : 1) * ms) * pace });
    opening = [opens, stands, ...(seen === null ? [] : [seen])];
    stands.onfinish = goes;
    opens.onfinish = covered;
    return () => {
      for (const a of [opens, stands, seen]) a?.cancel();
    };
  }, []);
}
