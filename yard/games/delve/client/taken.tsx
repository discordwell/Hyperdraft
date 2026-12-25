// What she takes at a reward is seen to go where it is kept, before the page turns (2026-12-23, as asked: "how one page
// becomes the next, the reward, the card in the hand"): the card taken, or the pair, flies to the pack on her belt and
// a keepsake to the ones she carries, each heard as it is taken up and as it lands, and what she leaves sinks where it lies.

import { useLayoutEffect } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Beat, Committed, MotionLevel } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { NIGHT_MORE, nightIn, nightSteps, type Night } from "./first-night.ts";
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
export function tookOff(step: Pick<Committed<Shape>, "before" | "action"> & Partial<Pick<Committed<Shape>, "after">>): Took | null {
  const took = takenBy(step);
  return took === null || !intoFight(step.before, step.after) ? took : { ...took, ...(nightFalls(step.before, step.after) ? { night: true } : { on: true }) };
}
function takenBy(step: Pick<Committed<Shape>, "before" | "action">): Took | null {
  if (step.before.inner.screen.view !== "reward" || step.action.t !== "inner") return null;
  const a = step.action.action;
  if (a.t === "takeRelic") return { cards: [], relic: a.relic };
  if (a.t === "skipCard" || a.t === "leaveRelic") return { cards: [], relic: null };
  const options = a.t === "takeCard" ? offers(step.before) : null, i = options?.findIndex((x) => a.t === "takeCard" && x.card === a.card) ?? -1;
  if (options === null || i < 0) return null;
  return { cards: [offerUid(i), ...(options[i]!.partner === undefined ? [] : [offerUid(options.length + i)])], relic: null };
}
type Seen = DelveObs | null | undefined;
/** Whether a step off a reward's page goes straight into a fight. */
const intoFight = (before: Seen, after: Seen): boolean => before?.inner.screen.view === "reward" && after?.inner.screen.view === "encounter";
/** Whether it is the last of the first morning's, and the night of the first fight falls (first-night.ts). */
export const nightFalls = (before: Seen, after: Seen): boolean => intoFight(before, after) && before?.inner.screen.view === "reward" && before.inner.screen.opening === true;
const passed = (took: Took): boolean => took.relic === null && took.cards.length === 0;
/** How long the page stands for what she took, or passed. */
const stands = (took: Took): number => (passed(took) ? OUT : (took.cards.length > 1 ? TAKE.apart : 0) + TAKE.ms + TAKE.lands);
/** How that night goes, by what she took. */
export const nightOf = (took: Took): Night => nightIn(stands(took) + NIGHT_MORE);
/** How long she takes out by a won fight's dark way (slabs.tsx), ms at Normal; null where she stays till the page turns. Regression (the way into Act 2 filmed, 2026-12-24): with a card taken she stood there while the page closed in on the way, and slid out of it backwards. */
export const goesOutIn = (took: Took): number | null => (passed(took) || took.on === true ? stands(took) : null);
/** Her steps in it, heard from `from` ms into it on. */
const stepsOn = (night: Night, from: number): readonly Beat[] => nightSteps(night).map((at, i): Beat => ({ beat: "sound", sound: "walk.step", after: Math.max(0, at - from), ...(i % 2 === 0 ? {} : { rate: 0.92, gain: -1.5 }) }));

/** Whether a step passed what a reward offered: her deck and her keepsakes as they were, and that choice gone. */
export function leftAll(before: DelveObs, after: DelveObs): boolean {
  const s = before.inner.screen, now = after.inner.screen, a = before.inner.run, b = after.inner.run;
  // Dug on past, it goes with the fight that comes.
  if (s.view !== "reward" || s.choice === null || now.view === "encounter" || (now.view === "reward" && now.choice?.choice === s.choice.choice)) return false;
  return a.deck.length === b.deck.length && a.relics.length === b.relics.length;
}

/** What is passed slides away before the page goes on, one soft sound to it. In a won fight's room the slabs stand where they are, and only her steps are heard, out by the dark way (2026-12-23). */
export const leftBeats = (before: DelveObs | null | undefined, level: MotionLevel, falls = false): readonly Beat[] => (level === "off" ? [] : [{ beat: "hold", ms: OUT + (falls ? NIGHT_MORE : 0), press: "ends" }, ...(falls ? stepsOn(nightOf({ cards: [], relic: null }), 0) : []), ...(before?.won !== undefined ? [] : [{ beat: "sound", sound: "card.pass" } as const]), { beat: "sound", sound: "walk.step", after: 60 }, { beat: "sound", sound: "walk.step", after: 210, rate: 0.92, gain: -1.5 }]);

/** Her steps out by the dark way under what she took on its way. */
const OUT_STEPS: readonly Beat[] = [60, 200, 340].map((after, i) => ({ beat: "sound", sound: "walk.step", after, ...(i % 2 === 0 ? {} : { rate: 0.92, gain: -1.5 }) }));
/** The page waits while what was taken flies, and each is heard as it goes and as it lands; and while the first night falls, with her steps in it. */
export function gainBeats(e: Extract<GameEvent, { readonly e: "cardGained" | "relic" }>, before: Seen, now: Seen, level: MotionLevel): readonly Beat[] {
  const lands = e.e === "relic" ? "keepsake.take" : "card.gain";
  if (level === "off" || before?.inner.screen.view !== "reward") return [{ beat: "sound", sound: lands }];
  const pair = e.e === "cardGained" ? offers(before)?.find((x) => x.partner !== undefined && (x.card === e.def || x.partner.card === e.def)) : undefined;
  if (e.e === "cardGained" && pair?.card === e.def) return [{ beat: "hold", ms: TAKE.apart }, { beat: "sound", sound: "card.take" }];
  const after = pair === undefined ? 0 : TAKE.apart, falls = nightFalls(before, now);
  return [
    { beat: "hold", ms: TAKE.ms + TAKE.lands + (falls ? NIGHT_MORE : 0), press: "ends" },
    ...(falls ? stepsOn(nightIn(after + TAKE.ms + TAKE.lands + NIGHT_MORE), after) : intoFight(before, now) ? OUT_STEPS : []),
    { beat: "sound", sound: "card.take", ...(pair === undefined ? {} : { rate: 1.12 }) },
    // What stood beside it comes down.
    ...(before.inner.screen.opening !== true && before.inner.screen.choice !== null && before.inner.screen.choice.options.length > 1 ? [{ beat: "sound", sound: "course.broke", after: 60, gain: -5, rate: 1.15 } as const] : []),
    { beat: "sound", sound: lands, after: TAKE.ms - 30 },
  ];
}

const REWARD = `[data-region="reward"]`;
/** A keepsake goes with the slab it is offered on, as a card goes whole. */
const slabOf = (el: Element | null): Element | null => el?.closest("[data-slab]") ?? el;
const from = (took: Took): readonly (Element | null)[] =>
  // A pair goes with the box it lies in and what that says of it (2026-12-24, as asked: "the box goes with its cards (and its sentence with the box)").
  took.relic === null ? pairsOr(took.cards.map((uid) => document.querySelector(`${REWARD} [data-zone="${ZONE.reward}"] [data-card-uid="${uid}"]`))) : [slabOf(document.querySelector(["data-offer", "data-offered"].map((at) => `${REWARD} [${at}="${keepsakeArt(took.relic!)}"]`).join(", ")))];
/** The boxes these cards lie in as pairs, each once; the cards by themselves where they lie in none. */
const pairsOr = (cards: readonly (Element | null)[]): readonly (Element | null)[] => [...new Set(cards.map((el) => el?.closest("[data-pair]") ?? el))];
/** What is offered beside it, each a thing of its own (a phone's keepsake is three: phone/views.tsx `RelicRow`), and the button that passes them. */
const LEFT = [`[data-offered]`, `[data-zone="${ZONE.reward}"]>*`, `[data-region="options"]>*`, `[data-move-on="skip"]`].map((s) => `${REWARD} ${s}`).join(", ");

type Goal = { readonly x: number; readonly y: number; readonly h: number; /** What answers as it lands there. */ readonly answers: Element | null };

/** Where what was taken goes: a card into her pack, a keepsake to the next loop on her belt, the first one's past her ore. */
function goalOf(took: Took): Goal | null {
  const deck = document.querySelector(`[data-control="${CONTROL.pack}"]`), row = document.querySelector("[data-keepsakes]"), ore = document.querySelector("[data-tin-of-ore]")?.parentElement;
  const el = took.relic === null ? deck : (row ?? ore), r = el?.getBoundingClientRect();
  if (el == null || r === undefined) return null;
  return { x: took.relic === null ? r.left + r.width / 2 : r.right + r.height * (el === row ? 0.6 : 1), y: r.top + r.height / 2, h: r.height, answers: took.relic === null ? el : null };
}

/** The inks a slab breaks up in: its own, and the stone it was cut from. */
const rubble = (own: string) => [own, "var(--game-ink-slate-light)", "var(--game-ink-stone)", own, "var(--game-ink-slate)"] as const;
/** How a block of one falls: its way down is `--fall`, and `--s` of it aside. One rule for all of them (2026-12-23): an animation made for each block held the press for 60 to 90 ms. */
const CRUMBLES_CSS = "@keyframes delve-crumbles{0%{transform:none;opacity:1;animation-timing-function:cubic-bezier(.5,0,.9,.5)}80%{transform:translate(calc(var(--s)*4px),var(--fall));opacity:1;animation-timing-function:ease-out}90%{transform:translate(calc(var(--s)*6px),calc(var(--fall) - 7px));opacity:1}100%{transform:translate(calc(var(--s)*7px),var(--fall));opacity:0}}[data-crumbles]>span{position:absolute;border:solid var(--game-ink-coal);border-width:0 2px 3px 0;box-sizing:border-box;animation:delve-crumbles linear both}";
/** A slab comes down in square blocks, the lowest first, onto the ground before the rock, where they go; `pace`: how long its ms are now. */
function crumbles(slab: Element, app: HTMLElement, k: number, pace: number): HTMLElement {
  const r = slab.getBoundingClientRect(), b = app.getBoundingClientRect(), w = r.width / k, h = r.height / k, across = 5, n = w / across, down = Math.round(h / n), over = document.createElement("div");
  // A phone's keepsakes stand on a plate; what stands on a slab with no ground of its own is paper.
  const ground = getComputedStyle(slab).backgroundColor, inks = rubble(ground === "rgba(0, 0, 0, 0)" ? "var(--paper)" : ground);
  Object.assign(over.style, { position: "absolute", left: `${(r.left - b.left) / k}px`, top: `${(r.top - b.top) / k}px`, width: `${w}px`, height: `${h}px`, pointerEvents: "none", zIndex: "8" });
  over.setAttribute("aria-hidden", "true");
  over.setAttribute("data-crumbles", "");
  const blocks = Array.from({ length: down * across }, (_, at) => {
    const i = at % across, j = Math.floor(at / across), s = (i * 7 + j * 13 + ((i * j) % 5)) % 11, size = n * (s % 3 === 0 ? 1 : s % 3 === 1 ? 0.8 : 0.62);
    return `<span style="left:${i * n}px;top:${j * n}px;width:${size}px;height:${size}px;background:${inks[s % inks.length]!};--s:${s - 5};--fall:${h - j * n + 34 + s * 5}px;animation-duration:${(CRUMBLES - 110 + s * 9) * pace}ms;animation-delay:${(40 + (down - 1 - j) * 9) * pace}ms"></span>`;
  });
  over.innerHTML = `<style>${CRUMBLES_CSS}</style>${blocks.join("")}`;
  app.append(over);
  return over;
}

/** Sends what was taken on its way, on the page it was offered on. Her pack answers as a card lands in it. */
export function Taken(props: { readonly model: Model }): null {
  const took = props.model.took ?? null, lively = useLively(), pace = speedFactor[useSnap().shell.settings.speed];
  useLayoutEffect(() => {
    if (took === null || !lively) return;
    const to = goalOf(took);
    const app = document.querySelector<HTMLElement>('[data-region="app"]'), taken = from(took).filter((el) => el !== null);
    if (to === null || app === null || typeof app.animate !== "function") return;
    const k = app.offsetWidth === 0 ? 1 : app.getBoundingClientRect().width / app.offsetWidth, runs: Animation[] = [];
    const run = (el: Element, frames: Keyframe[], o: KeyframeAnimationOptions) => runs.push(el.animate(frames, { fill: "both", ...o, duration: Number(o.duration) * pace, delay: (o.delay ?? 0) * pace }));
    // A box with two in it is as long on its way as they were one after the other.
    const lands = TAKE.ms + (took.cards.length - 1) * TAKE.apart * (took.cards.length > taken.length ? 1 : 0);
    taken.forEach((el, i) => {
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
        { duration: lands, delay: i * TAKE.apart },
      );
    });
    const slabs = [...document.querySelectorAll(`${REWARD} [data-slab]`)], fallen: HTMLElement[] = [];
    // In a won fight's room she takes one and the others come down; where she takes none they stand, and she goes.
    if (slabs.length > 0 && taken.length > 0) for (const el of slabs) if (!taken.some((t) => el.contains(t))) {
      run(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 60, delay: 40, easing: "step-end" });
      fallen.push(crumbles(el, app, k, pace));
    }
    if (slabs.length === 0) for (const el of document.querySelectorAll(LEFT)) if (!taken.some((t) => el.contains(t))) run(el, [{ opacity: 1 }, { opacity: took.night === true ? 0 : 0.12, transform: "translateY(10px)" }], { duration: LEAVE, easing: "ease-in" });
    // The first morning is over with it: what stood over the offers goes too.
    if (took.night === true) for (const el of document.querySelectorAll(`${REWARD} [data-over-offers]`)) run(el, [{ opacity: 1 }, { opacity: 0, transform: "translateY(-10px)" }], { duration: LEAVE, easing: "ease-in" });
    if (taken.length > 0 && to.answers !== null) run(to.answers, [{ transform: "scale(1)" }, { transform: "scale(1.35)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 260, delay: lands + (taken.length - 1) * TAKE.apart - 40, easing: "ease-out" });
    // Where another choice stands on the same page next, it is drawn on the same places.
    return () => {
      for (const a of runs) a.cancel();
      for (const el of taken) (el as HTMLElement).style.zIndex = "";
      for (const el of fallen) el.remove();
    };
  }, [took]);
  return null;
}
