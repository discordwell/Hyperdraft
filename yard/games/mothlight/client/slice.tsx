import type { Committed, Delivered, Slice } from "../../../packages/shell/src/game.ts";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { buttons } from "../content/economy.ts";
import type { Comes, Local, Shape, Stood } from "./engine.tsx";
import { burntBy } from "./burnt.tsx";
import { playedBy } from "./flight.tsx";
import type { Gust } from "./line.ts";
import { NO_LOCKS, before, settled, told } from "./locks.tsx";
import { deedOf } from "./road/deed.ts";
import { NONE_ACTED, actedBy } from "./sign.ts";
import { say, struckOf } from "./skin/light.ts";
import { HEAVY } from "./skin/heft.ts";
import { HERO } from "./table.tsx";

const NONE: Local = { stood: null, burnt: [], crowded: 0, spends: 0, fired: null, paid: null, aim: null, rest: null, lit: null, scene: 0, locks: NO_LOCKS, won: false, played: null, waits: false, got: null, deed: null, landed: [], comes: null, flares: {}, gust: null, acted: NONE_ACTED };

export const cancel = (l: Local): Local | null => (l.aim === null ? null : { ...l, aim: null });

/** Gold won and health given back by the step that ended a fight: they lie on the page it leads to, and on no later one. */
export function paidBy(step: Committed<Shape>): Local["paid"] {
  if (step.after.screen.view !== "reward" || step.before.screen.view === "reward") return null;
  let gold = 0, health = 0;
  const read = (entries: Committed<Shape>["shown"]): void => {
    for (const x of entries) {
      if ("block" in x) read(x.children);
      else if (x.e === "gold") gold += x.delta;
      else if (x.e === "encounterEnded") health = 0;
      else if (x.e === "hp" && x.unit.unit === "player" && x.cause === "heal") health += x.delta;
    }
  };
  read(step.shown);
  return gold === 0 && health === 0 ? null : { gold, health };
}

/** What a step did to health and gold, to stand by Pip on the chart: a beacon lit, or an answer to the dark water (where that was not seen, road/deeds.tsx); null for nothing of either. */
function gotBy({ before, after }: Pick<Committed<Shape>, "before" | "after">): string | null {
  if (after.run.act > before.run.act) return after.run.hp > before.run.hp ? `+${after.run.hp - before.run.hp} health` : null;
  if (before.road.choice === null || after.road.choice !== null || after.screen.view !== "board") return null;
  const hp = after.run.hp - before.run.hp, paid = after.run.gold - before.run.gold;
  const said = (n: number, of: string): string[] => (n === 0 ? [] : [`${n > 0 ? "+" : "−"}${of}`]);
  return [...said(hp, `${Math.abs(hp)} health`), ...said(paid, buttons(Math.abs(paid)))].join(", ") || null;
}

/** Who was left standing by the step that lost the run; null for any other. */
export function stoodBy({ before, after, shown }: Pick<Committed<Shape>, "before" | "after" | "shown">): Stood | null {
  if (before.screen.view !== "encounter" || after.screen.view !== "over" || after.screen.result === "won") return null;
  const fell = new Set<number>();
  const read = (entries: Committed<Shape>["shown"]): void => { for (const x of entries) if ("block" in x) read(x.children); else if (x.e === "defeated" && x.up === undefined) fell.add(x.enemy); };
  read(shown);
  return before.screen.enemies.filter((e) => !fell.has(e.uid)).map(({ uid, enemy, maxHp }) => ({ uid, enemy, maxHp }));
}

/** A keeper on its way in, as the replay's own beats tell of it (beats.tsx). */
export function comesBy({ cue, beats, at }: Pick<Delivered<GameEvent>, "cue" | "beats" | "at">, was: Comes | null): Comes | null {
  const who = (move: string) => beats.flatMap((b) => (b.beat === "own" && b.move === move ? [b.who] : []));
  if (who(say.awaits).length > 0) return { who: [], hides: true, at };
  const up = who(say.rises);
  if (up.length > 0) return { who: up, hides: was?.hides ?? false, at };
  // What is told with it came in the same moment; what comes after it goes on without it.
  if (was === null || (was.hides ? cue.t === "block" && cue.edge === "end" && cue.block.block === "encounterStart" : at > was.at)) return null;
  return was;
}

/** A blow heavy enough that all there is jolts with it (skin/theatre.tsx strikes its quake by the same rule) stirs the string of lights. */
export function gustBy(beats: Delivered<GameEvent>["beats"], was: Gust | null): Gust | null {
  const hard = Math.max(0, ...beats.flatMap((b) => { const blow = b.beat === "own" ? struckOf(b.move) : null; return blow === null || b.beat !== "own" || blow.heft < HEAVY ? [] : [(b.who === HERO ? 0.55 : 0.3) + 0.6 * blow.heft]; }));
  return hard === 0 ? was : { n: (was?.n ?? 0) + 1, hard: Math.min(1.3, hard) };
}

export const slice: Slice<Shape> = {
  init: () => NONE,
  model: (i) => ({ obs: i.obs, shown: i.shown, stood: i.local.stood, view: i.view, legal: i.legal, aim: i.local.aim, rest: i.local.rest, paid: i.local.paid, fired: i.local.fired, burnt: i.local.burnt, crowded: i.local.crowded, spends: i.local.spends, lit: i.local.lit, scene: i.local.scene, locks: i.local.locks, won: i.local.won, played: i.local.played, waits: i.local.waits, got: i.local.got, deed: i.local.deed, landed: i.local.landed, comes: i.local.comes, flares: i.local.flares, gust: i.local.gust, acted: i.local.acted, shell: i.shell }),
  update: (local, msg) => {
    switch (msg.t) {
      case "aim":
        return { ...local, aim: msg.card };
      case "drop":
        return { ...local, aim: null };
      case "rested":
        return { ...local, rest: { heal: msg.heal } };
      case "swept":
        return { ...local, lit: null };
      case "scene":
        return { ...local, scene: local.scene + 1 };
      case "landed":
        return { ...local, landed: [...local.landed, msg.part] };
    }
  },
  onStep: (step, local) => {
    const healed = (step.action.t === "offDuty" && step.action.what === "rest") || (step.action.t === "mech" && step.action.payload === "bed") ? step.after.run.hp - step.before.run.hp : null;
    return { ...NONE, stood: stoodBy(step), flares: local.flares, gust: local.gust, paid: paidBy(step), rest: healed === null ? null : { heal: healed }, lit: step.after.run.act > step.before.run.act ? step.before : null, locks: before(step), got: gotBy(step), deed: deedOf(step.before, step.after), waits: step.after.screen.view === "encounter" && (step.action.t === "endTurn" || step.before.screen.view !== "encounter") };
  },
  onCue: ({ cue, beats, at, dur }, was) => {
    const comes = comesBy({ cue, beats, at }, was.comes), gust = gustBy(beats, was.gust), acted = actedBy({ cue, beats, dur }, was.acted), local = comes === was.comes && gust === was.gust && acted === was.acted ? was : { ...was, comes, gust, acted };
    if (cue.t === "block" && cue.edge === "start" && cue.block.block === "encounterEnd") return { ...local, won: true };
    const played = playedBy(cue, local.played, beats);
    if (played !== local.played) return { ...local, played };
    if (cue.t !== "event") return local;
    if (cue.event.e === "handFull") return { ...local, crowded: local.crowded + 1 };
    if (cue.event.e === "mech" && cue.event.by === "wick" && cue.event.ev === "spends") return { ...local, spends: cue.event.n };
    const locks = told(cue.event, local.locks);
    if (locks !== local.locks) return { ...local, locks };
    const burnt = burntBy(cue.event, local.burnt);
    if (burnt !== local.burnt) return { ...local, burnt };
    // One that works by a rule of its own says so too: the Black Candle hung still while a card happened twice (filmed 2026-12-24).
    const relic = cue.event.e === "mech" ? cue.event.about?.relic : cue.event.e === "triggered" && cue.event.by.src === "relic" ? cue.event.by.relic : undefined;
    if (relic !== undefined) return { ...local, flares: { ...local.flares, [relic]: (local.flares[relic] ?? 0) + 1 } };
    if (cue.event.e !== "triggered") return local;
    const { by } = cue.event;
    if (by.src !== "habit") return local;
    return { ...local, fired: { uid: by.card as number, n: (local.fired?.n ?? 0) + 1 } };
  },
  onSettle: (obs, local) => ({ ...local, won: false, waits: false, deed: null, comes: null, acted: NONE_ACTED, locks: settled(local.locks), aim: local.aim !== null && obs.screen.view === "encounter" && obs.screen.hand.some((h) => h.uid === local.aim) ? local.aim : null }),
  cancel,
};
