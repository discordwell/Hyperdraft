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

/** What is passed sinks away before the page goes on, one soft sound to it. */
export const leftBeats = (level: MotionLevel): readonly Beat[] => (level === "off" ? [] : [{ beat: "hold", ms: LEAVE, press: "ends" }, { beat: "sound", sound: "card.pass" }]);

/** The page waits while what was taken flies, and each is heard as it goes and as it lands. */
export function gainBeats(e: Extract<GameEvent, { readonly e: "cardGained" | "relic" }>, before: DelveObs | null | undefined, level: MotionLevel): readonly Beat[] {
  const lands = e.e === "relic" ? "keepsake.take" : "card.gain";
  if (level === "off" || before?.inner.screen.view !== "reward") return [{ beat: "sound", sound: lands }];
  const pair = e.e === "cardGained" ? offers(before)?.find((x) => x.partner !== undefined && (x.card === e.def || x.partner.card === e.def)) : undefined;
  if (e.e === "cardGained" && pair?.card === e.def) return [{ beat: "hold", ms: TAKE.apart }, { beat: "sound", sound: "card.take" }];
  return [
    { beat: "hold", ms: TAKE.ms + TAKE.lands, press: "ends" },
    { beat: "sound", sound: "card.take", ...(pair === undefined ? {} : { rate: 1.12 }) },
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
    const rubble: HTMLElement[] = [];
    const opening = (x: DelveObs | null): boolean => x?.inner.screen.view === "reward" && x.inner.screen.opening === true;
    const wasOpening = opening(props.model.shown) || opening(props.model.obs);
    if (took.relic === null && !wasOpening) {
      const chosen = new Set(taken);
      for (const card of document.querySelectorAll<HTMLElement>(`${REWARD} [data-zone="${ZONE.reward}"] [data-card-uid]`)) {
        if (chosen.has(card)) continue;
        const r = card.getBoundingClientRect(), host = document.createElement("span");
        Object.assign(host.style, { position: "absolute", left: `${(r.left - app.getBoundingClientRect().left) / k}px`, top: `${(r.top - app.getBoundingClientRect().top) / k}px`, width: `${r.width / k}px`, height: `${r.height / k}px`, pointerEvents: "none", zIndex: "8" });
        host.setAttribute("data-crumble", "");
        const colors = ["var(--paper)", "var(--board-lit)", "var(--stone)", "var(--board)"];
        for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) {
          const bit = document.createElement("span"), bw = r.width / 4 / k, bh = r.height / 3 / k;
          Object.assign(bit.style, { position: "absolute", left: `${x * bw}px`, top: `${y * bh}px`, width: `${bw + 1}px`, height: `${bh + 1}px`, background: colors[(x + y) % colors.length], border: "1px solid var(--ink)" });
          host.append(bit);
          run(bit, [{ transform: "none", opacity: 1 }, { transform: `translate(${(x - 1.5) * 16}px, ${32 + y * 18}px) rotate(${(x + y * 2 - 3) * 11}deg)`, opacity: 0 }], { duration: LEAVE + 120, easing: "cubic-bezier(.2,.7,.4,1)" });
        }
        app.append(host);
        rubble.push(host);
        run(card, [{ opacity: 1 }, { opacity: 0 }], { duration: 90 });
      }
    }
    if (copies.length > 0) for (const el of taken) run(el, [{ opacity: 0 }, { opacity: 0 }], { duration: LEAVE });
    things.forEach((el, i) => {
      const r = el.getBoundingClientRect(), dx = (to.x - r.left - r.width / 2) / k, dy = (to.y - r.top - r.height / 2) / k;
      const small = Math.max(0.08, to.h / r.height), turn = dx < 0 ? -9 : 9;
      (el as HTMLElement).style.zIndex = "9";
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
    for (const el of document.querySelectorAll(LEFT)) if (!things.some((t) => el.contains(t))) run(el, [{ opacity: 1 }, { opacity: 0.12, transform: "translateY(10px)" }], { duration: LEAVE, easing: "ease-in" });
    if (things.length > 0 && to.answers !== null) run(to.answers, [{ transform: "scale(1)" }, { transform: "scale(1.35)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 260, delay: TAKE.ms + (things.length - 1) * TAKE.apart - 40, easing: "ease-out" });
    // Where another choice stands on the same page next, it is drawn on the same places.
    return () => {
      for (const a of runs) a.cancel();
      for (const el of things) (el as HTMLElement).style.zIndex = "";
      for (const el of copies) el.remove();
      for (const el of rubble) el.remove();
    };
  }, [took]);
  return null;
}
