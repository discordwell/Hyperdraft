// What she takes at a reward is seen to go where it is kept, before the page turns (2026-12-23, as asked: "how one page
// becomes the next, the reward, the card in the hand"): the card taken, or the pair, flies to the deck on the run bar and
// a keepsake to the ones she carries, each heard as it is taken up and as it lands, and what she leaves fades where it lies.

import { useLayoutEffect } from "react";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import type { Beat, Committed, MotionLevel } from "../../../packages/shell/src/game.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import { useLively } from "./lively.ts";
import type { DelveObs, Model, Shape, Took } from "./shape.tsx";
import { CONTROL, ZONE } from "./shape.tsx";

/** How long a thing taken flies, how much later the second of a pair leaves, and how long the page stands once it has landed: ms at Normal. */
export const TAKE = { ms: 380, apart: 70, lands: 90 } as const;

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
  const options = a.t === "takeCard" ? offers(step.before) : null, i = options?.findIndex((x) => a.t === "takeCard" && x.card === a.card) ?? -1;
  if (options === null || i < 0) return null;
  return { cards: [offerUid(i), ...(options[i]!.partner === undefined ? [] : [offerUid(options.length + i)])], relic: null };
}

/** The page waits while what was taken flies, and each is heard as it goes and as it lands. Gained anywhere else it is heard at once. */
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
  took.relic === null ? took.cards.map((uid) => document.querySelector(`${REWARD} [data-zone="${ZONE.reward}"] [data-card-uid="${uid}"]`)) : [document.querySelector(`${REWARD} [data-region="options"] [data-action-key="takeRelic:${took.relic}"] [data-art]`)];
/** What is offered beside it, each a thing of its own. */
const LEFT = `${REWARD} [data-zone="${ZONE.reward}"]>*, ${REWARD} [data-region="options"]>*`;

/** Sends what was taken on its way, on the page it was offered on. The run bar's own place for it answers as it lands. */
export function Taken(props: { readonly model: Model }): null {
  const took = props.model.took ?? null, lively = useLively(), pace = speedFactor[useSnap().shell.settings.speed];
  useLayoutEffect(() => {
    if (took === null || !lively) return;
    const into = document.querySelector(took.relic === null ? `[data-control="${CONTROL.deck}"]` : "[data-relic-more], [data-keepsakes]") ?? document.querySelector(`[data-control="${CONTROL.deck}"]`);
    const app = document.querySelector<HTMLElement>('[data-region="app"]'), things = from(took).filter((el) => el !== null);
    if (into === null || app === null || things.length === 0 || typeof into.animate !== "function") return;
    const k = app.offsetWidth === 0 ? 1 : app.getBoundingClientRect().width / app.offsetWidth, to = into.getBoundingClientRect(), runs: Animation[] = [];
    const run = (el: Element, frames: Keyframe[], o: KeyframeAnimationOptions) => runs.push(el.animate(frames, { fill: "both", ...o, duration: Number(o.duration) * pace, delay: (o.delay ?? 0) * pace }));
    things.forEach((el, i) => {
      const r = el.getBoundingClientRect(), dx = (to.left + to.width / 2 - r.left - r.width / 2) / k, dy = (to.top + to.height / 2 - r.top - r.height / 2) / k;
      const small = Math.max(0.08, to.height / r.height), turn = dx < 0 ? -9 : 9;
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
    for (const el of document.querySelectorAll(LEFT)) if (!things.some((t) => el.contains(t))) run(el, [{ opacity: 1 }, { opacity: 0.12, transform: "translateY(10px)" }], { duration: 240, easing: "ease-out" });
    run(into, [{ transform: "scale(1)" }, { transform: "scale(1.35)", offset: 0.4 }, { transform: "scale(1)" }], { duration: 260, delay: TAKE.ms + (things.length - 1) * TAKE.apart - 40, easing: "ease-out" });
    // Where another choice stands on the same page next, it is drawn on the same places.
    return () => {
      for (const a of runs) a.cancel();
      for (const el of things) (el as HTMLElement).style.zIndex = "";
    };
  }, [took]);
  return null;
}
