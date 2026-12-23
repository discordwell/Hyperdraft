// What she takes at a reward is seen to go where it is kept, before the page turns (2026-12-23, as asked: "how one page
// becomes the next, the reward, the card in the hand"): the card taken, or the pair, flies to the deck on the run bar and
// a keepsake to the ones she carries, each heard as it is taken up and as it lands, and what she leaves sinks where it lies.

import { useLayoutEffect } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Beat, Committed, MotionLevel } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { useLively } from "./lively.ts";
import type { DelveObs, Model, Shape, Took } from "./shape.tsx";
import { CONTROL, VALUE, ZONE, keepsakeArt } from "./shape.tsx";

/** How long a thing taken flies, how much later the second of a pair leaves, and how long the page stands once it has landed: ms at Normal. */
export const TAKE = { ms: 380, apart: 70, lands: 90 } as const;
/** How long what is passed takes to sink away, ms at Normal. */
export const LEAVE = 200;
/** How long she takes from a won fight's room out by the dark way, ms at Normal: a press is past it. */
export const OUT = 340;
/** How long what she leaves in the rock takes to come down in blocks (slabs.tsx), ms at Normal: as the thing she took lands. */
export const CRUMBLES = 420;

/** The number a card offered is drawn under, and its partner's (views.tsx `rewardParts`). */
export const offerUid = (i: number): number => 1000 + i;

const offers = (o: DelveObs | null | undefined) => {
  const s = o?.inner.screen;
  return s?.view === "reward" && s.choice?.choice === "card" ? s.choice.options : null;
};

/** What a step took off a reward's page; null for any other step. */
export function tookOff(step: Pick<Committed<Shape>, "before" | "action">): Took | null {
  if (step.before.inner.screen.view !== "reward" || step.action.t !== "inner") return null;
  const a = step.action.action;
  if (a.t === "takeRelic") return { cards: [], relic: a.relic };
  if (a.t === "skipCard" || a.t === "leaveRelic") return { cards: [], relic: null };
  const options = a.t === "takeCard" ? offers(step.before) : null, i = options?.findIndex((x) => a.t === "takeCard" && x.card === a.card) ?? -1;
  if (options === null || i < 0) return null;
  return { cards: [offerUid(i), ...(options[i]!.partner === undefined ? [] : [offerUid(options.length + i)])], relic: null };
}

/** Whether a step passed what a reward offered: her deck and her keepsakes as they were, and that choice gone. */
export function leftAll(before: DelveObs, after: DelveObs): boolean {
  const s = before.inner.screen, now = after.inner.screen, a = before.inner.run, b = after.inner.run;
  // Dug on past, it goes with the fight that comes.
  if (s.view !== "reward" || s.choice === null || now.view === "encounter" || (now.view === "reward" && now.choice?.choice === s.choice.choice)) return false;
  return a.deck.length === b.deck.length && a.relics.length === b.relics.length;
}

/** What is passed slides away before the page goes on, one soft sound to it. In a won fight's room the slabs stand where they are, and only her steps are heard, out by the dark way (2026-12-23). */
export const leftBeats = (before: DelveObs | null | undefined, level: MotionLevel): readonly Beat[] => (level === "off" ? [] : [{ beat: "hold", ms: OUT, press: "ends" }, ...(before?.won !== undefined ? [] : [{ beat: "sound", sound: "card.pass" } as const]), { beat: "sound", sound: "walk.step", after: 60 }, { beat: "sound", sound: "walk.step", after: 210, rate: 0.92, gain: -1.5 }]);

/** The page waits while what was taken flies, and each is heard as it goes and as it lands. */
export function gainBeats(e: Extract<GameEvent, { readonly e: "cardGained" | "relic" }>, before: DelveObs | null | undefined, level: MotionLevel): readonly Beat[] {
  const lands = e.e === "relic" ? "keepsake.take" : "card.gain";
  if (level === "off" || before?.inner.screen.view !== "reward") return [{ beat: "sound", sound: lands }];
  const pair = e.e === "cardGained" ? offers(before)?.find((x) => x.partner !== undefined && (x.card === e.def || x.partner.card === e.def)) : undefined;
  if (e.e === "cardGained" && pair?.card === e.def) return [{ beat: "hold", ms: TAKE.apart }, { beat: "sound", sound: "card.take" }];
  return [
    { beat: "hold", ms: TAKE.ms + TAKE.lands, press: "ends" },
    { beat: "sound", sound: "card.take", ...(pair === undefined ? {} : { rate: 1.12 }) },
    // What stood beside it comes down.
    ...(before.inner.screen.opening !== true && before.inner.screen.choice !== null && before.inner.screen.choice.options.length > 1 ? [{ beat: "sound", sound: "course.broke", after: 60, gain: -5, rate: 1.15 } as const] : []),
    { beat: "sound", sound: lands, after: TAKE.ms - 30 },
  ];
}

const REWARD = `[data-region="reward"]`;
const from = (took: Took): readonly (Element | null)[] =>
  took.relic === null ? took.cards.map((uid) => document.querySelector(`${REWARD} [data-zone="${ZONE.reward}"] [data-card-uid="${uid}"]`)) : [document.querySelector(["data-offer", "data-offered"].map((at) => `${REWARD} [${at}="${keepsakeArt(took.relic!)}"] [data-art]`).join(", "))];
/** What is offered beside it, each a thing of its own (a phone's keepsake is three: phone/views.tsx `RelicRow`), and the button that passes them. */
const LEFT = [`[data-offered]`, `[data-zone="${ZONE.reward}"]>*`, `[data-region="options"]>*`, `[data-move-on="skip"]`].map((s) => `${REWARD} ${s}`).join(", ");

type Goal = { readonly x: number; readonly y: number; readonly h: number; /** What answers as it lands there. */ readonly answers: Element | null };

/** Where what was taken goes: a card into the deck, a keepsake to the next place in the row of those she carries, which the first one opens beside her gold. */
function goalOf(took: Took): Goal | null {
  const deck = document.querySelector(`[data-control="${CONTROL.deck}"]`), more = document.querySelector("[data-relic-more]"), row = document.querySelector("[data-keepsakes]"), gold = document.querySelector(`[data-value-of="${VALUE.gold}"]`);
  const el = took.relic === null ? deck : (more ?? row ?? gold), r = el?.getBoundingClientRect();
  if (el == null || r === undefined) return null;
  return took.relic === null || el === more ? { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height, answers: el } : { x: r.right + r.height, y: r.top + r.height / 2, h: r.height, answers: null };
}

/** A picture's own copy over the page, where it stands: a keepsake leaves the box it was offered in, whose words stay and sink. */
function liftedOff(picture: Element, app: HTMLElement, k: number): HTMLElement {
  const copy = picture.cloneNode(true) as HTMLElement, r = picture.getBoundingClientRect(), b = app.getBoundingClientRect();
  Object.assign(copy.style, { position: "absolute", left: `${(r.left - b.left) / k}px`, top: `${(r.top - b.top) / k}px`, width: `${r.width / k}px`, height: `${r.height / k}px`, margin: "0", pointerEvents: "none" });
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("data-flies", "");
  app.append(copy);
  return copy;
}

type Run = (el: Element, frames: Keyframe[], o: KeyframeAnimationOptions) => unknown;
/** The inks a slab breaks up in: its paper, and the stone it was cut from. */
const RUBBLE = ["var(--paper)", "var(--game-ink-slate-light)", "var(--game-ink-stone)", "var(--paper)", "var(--game-ink-slate)"] as const;
/** A slab comes down in square blocks, the lowest first, onto the ground before the rock, where they go. */
function crumbles(slab: Element, app: HTMLElement, k: number, run: Run): HTMLElement {
  const r = slab.getBoundingClientRect(), b = app.getBoundingClientRect(), w = r.width / k, h = r.height / k, across = 5, n = w / across, down = Math.round(h / n), over = document.createElement("div");
  Object.assign(over.style, { position: "absolute", left: `${(r.left - b.left) / k}px`, top: `${(r.top - b.top) / k}px`, width: `${w}px`, height: `${h}px`, pointerEvents: "none", zIndex: "8" });
  over.setAttribute("aria-hidden", "true");
  over.setAttribute("data-crumbles", "");
  app.append(over);
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) {
    const s = (i * 7 + j * 13 + ((i * j) % 5)) % 11, block = document.createElement("span"), size = n * (s % 3 === 0 ? 1 : s % 3 === 1 ? 0.8 : 0.62), falls = h - j * n + 34 + s * 5;
    Object.assign(block.style, { position: "absolute", left: `${i * n}px`, top: `${j * n}px`, width: `${size}px`, height: `${size}px`, background: RUBBLE[s % RUBBLE.length]!, borderStyle: "solid", borderColor: "var(--game-ink-coal)", borderWidth: "0 2px 3px 0", boxSizing: "border-box" });
    over.append(block);
    run(block, [{ transform: "none", opacity: 1, easing: "cubic-bezier(.5, 0, .9, .5)" }, { transform: `translate(${(s - 5) * 4}px, ${falls}px)`, opacity: 1, offset: 0.8, easing: "ease-out" }, { transform: `translate(${(s - 5) * 6}px, ${falls - 7}px)`, opacity: 1, offset: 0.9 }, { transform: `translate(${(s - 5) * 7}px, ${falls}px)`, opacity: 0 }], { duration: CRUMBLES - 110 + s * 9, delay: 40 + (down - 1 - j) * 9 });
  }
  return over;
}

/** Sends what was taken on its way, on the page it was offered on. The run bar's own place for it answers as it lands. */
export function Taken(props: { readonly model: Model }): null {
  const took = props.model.took ?? null, lively = useLively(), pace = speedFactor[useSnap().shell.settings.speed];
  useLayoutEffect(() => {
    if (took === null || !lively) return;
    const to = goalOf(took);
    const app = document.querySelector<HTMLElement>('[data-region="app"]'), taken = from(took).filter((el) => el !== null);
    if (to === null || app === null || typeof app.animate !== "function") return;
    const k = app.offsetWidth === 0 ? 1 : app.getBoundingClientRect().width / app.offsetWidth, runs: Animation[] = [];
    const run = (el: Element, frames: Keyframe[], o: KeyframeAnimationOptions) => runs.push(el.animate(frames, { fill: "both", ...o, duration: Number(o.duration) * pace, delay: (o.delay ?? 0) * pace }));
    const copies = took.relic === null ? [] : taken.map((el) => liftedOff(el, app, k)), things = took.relic === null ? taken : copies;
    if (copies.length > 0) for (const el of taken) run(el, [{ opacity: 0 }, { opacity: 0 }], { duration: LEAVE });
    things.forEach((el, i) => {
      // A card in the rock is drawn larger than it is laid out (views.tsx `SmallCard`), and flies in its own px.
      const r = el.getBoundingClientRect(), laid = (el as HTMLElement).offsetWidth, own = laid > 0 && r.width > 0 ? r.width / laid : k, dx = (to.x - r.left - r.width / 2) / own, dy = (to.y - r.top - r.height / 2) / own;
      const small = Math.max(0.08, to.h / r.height), turn = dx < 0 ? -9 : 9;
      (el as HTMLElement).style.zIndex = "9";
      const slab = el.closest<HTMLElement>("[data-slab]");
      if (slab !== null) slab.style.zIndex = "9";
      run(
        el,
        [
          { transform: "none", opacity: 1, easing: "cubic-bezier(.2, .7, .4, 1)" },
          { transform: `translate(${dx * 0.06}px, -16px) scale(1.07) rotate(${turn / 3}deg)`, offset: 0.24, easing: "cubic-bezier(.55, 0, .6, 1)" },
          { transform: `translate(${dx * 0.94}px, ${dy * 0.9}px) scale(${small * 1.5}) rotate(${turn}deg)`, opacity: 1, offset: 0.92 },
          { transform: `translate(${dx}px, ${dy}px) scale(${small})`, opacity: 0 },
        ],
        { duration: TAKE.ms, delay: i * TAKE.apart },
      );
    });
    const slabs = [...document.querySelectorAll(`${REWARD} [data-slab]`)], fallen: HTMLElement[] = [];
    // In a won fight's room she takes one and the others come down; where she takes none they stand, and she goes.
    if (slabs.length > 0 && things.length > 0) for (const el of slabs) if (!taken.some((t) => el.contains(t))) {
      run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 60, delay: 40, easing: "step-end" });
      fallen.push(crumbles(el, app, k, run));
    }
    if (slabs.length === 0) for (const el of document.querySelectorAll(LEFT)) if (!things.some((t) => el.contains(t))) run(el, [{ opacity: 1 }, { opacity: 0.12, transform: "translateY(10px)" }], { duration: LEAVE, easing: "ease-in" });
    if (things.length > 0 && to.answers !== null) run(to.answers, [{ transform: "scale(1)" }, { transform: "scale(1.35)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 260, delay: TAKE.ms + (things.length - 1) * TAKE.apart - 40, easing: "ease-out" });
    // Where another choice stands on the same page next, it is drawn on the same places.
    return () => {
      for (const a of runs) a.cancel();
      for (const el of things) (el as HTMLElement).style.zIndex = "";
      for (const el of [...copies, ...fallen]) el.remove();
    };
  }, [took]);
  return null;
}
