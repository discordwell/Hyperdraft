// Who calls at the office of a morning (docs/yard/four-dollars/fights.md 9; content `Callers`), before a lead is picked:
// two mornings an act somebody is in the chair with a choice of answers, and an answer can come back days or acts later as
// another caller. Which of an act's callers come, and in what order, is the run's deal (core run/deal.ts), the ones the
// last run met last. The acts are the case module's between fights (core mechanic.ts HubActs): given, so the morning
// waits for an answer, and none of them takes the day.

import type { CallerDef, CallerGift, CallerPrice, CallerWay } from "../content.ts";
import type { HubActs } from "../mechanic.ts";
import type { Game, Sim } from "../rules.ts";
import type { CardInstance, RewardRoll, RunState } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import { drawFrom } from "../rng.ts";
import { cardDef, createCard, deckCards, gainPlace, relicDef } from "../engine/lookup.ts";
import { removable, removableAt } from "./fence.ts";
import { setFlag } from "./flags.ts";
import { lowerMostHealth, raiseMostHealth } from "./most-health.ts";
import { gainGold, healRun, openGifts, takeRelicAway } from "./rewards.ts";

// ---- who is in the chair --------------------------------------------------------------------------------------------

/** The relic he has his eye on: the last you got. */
const wanted = (run: RunState) => run.relics.at(-1);

/** The two cards the barber would take: the oldest you may lose, and the newest you may once it is gone. */
function oldAndNew(game: Game, run: RunState): readonly CardInstance[] {
  const old = removable(game, run)[0];
  const rest = deckCards(run).filter((c) => c !== old);
  const may = removableAt(game, rest);
  const newest = rest.filter((_, i) => may[i]).at(-1);
  return old === undefined || newest === undefined ? [] : [old, newest];
}

function comes(run: RunState, c: CallerDef): boolean {
  const n = c.needs;
  if (n === undefined) return true;
  if ("relic" in n) return run.relics.length > 0;
  if ("card" in n) return Object.values(run.deck).some((x) => x.card === n.card);
  return !run.closed.includes(n.open);
}

const reached = (run: RunState, act: number, day: number): boolean => run.act > act || (run.act === act && run.day >= day);

/** Who is in the chair this morning and has had no answer yet, or null. One sent for by an earlier answer comes first. */
export function callerNow(game: Game, run: RunState): CallerDef | null {
  const callers = game.content.callers;
  if (callers === undefined) return null;
  const met = run.called ?? [];
  const fresh = callers.list.filter((c) => !met.some((m) => m.id === c.id) && comes(run, c));
  const due = fresh.find((c) => c.on !== undefined && reached(run, c.on.act, c.on.day) && (c.on.answered === undefined || met.some((m) => m.id === c.on!.answered!.caller && m.way === c.on!.answered!.way)));
  if (due !== undefined) return due;
  const byDay = (id: string): boolean => callers.list.find((c) => c.id === id)?.on === undefined;
  if (!callers.days.includes(run.day) || met.some((m) => m.act === run.act && m.day === run.day && byDay(m.id))) return null;
  const mine = fresh.filter((c) => c.on === undefined && c.act === run.act);
  const order = run.deal?.places[run.act]?.callers ?? [];
  const place = (c: CallerDef): number => (order.includes(c.id) ? order.indexOf(c.id) : order.length + mine.indexOf(c));
  return [...mine].sort((a, b) => place(a) - place(b))[0] ?? null;
}

/** Nobody else comes in this run: everybody who might has been. For an example that is about the board itself. */
export function nobodyCalls(game: Game, run: RunState): void {
  run.called = (game.content.callers?.list ?? []).map((c) => ({ id: c.id, way: "", act: c.act, day: 0 }));
}

// ---- the answers ----------------------------------------------------------------------------------------------------

function canPay(game: Game, run: RunState, p: CallerPrice): boolean {
  if ("gold" in p) return run.gold >= p.gold;
  if ("maxHp" in p) return run.maxHp > p.maxHp;
  if ("relic" in p) return run.relics.length > 0;
  return true;
}
const canTake = (game: Game, run: RunState, w: CallerWay): boolean => (w.pays ?? []).every((p) => canPay(game, run, p));

function drop(sim: Sim, cards: readonly CardInstance[]): void {
  for (const c of cards) {
    delete sim.state.run.deck[c.uid];
    sim.log.emit({ e: "cardRemoved", card: c.uid });
  }
}

function pay(sim: Sim, p: CallerPrice): void {
  const run = sim.state.run;
  if ("gold" in p) gainGold(sim, -p.gold);
  else if ("maxHp" in p) lowerMostHealth(sim, p.maxHp);
  else if ("relic" in p) takeRelicAway(sim, wanted(run)!);
  else if ("holds" in p) {
    const uid = createCard(run, p.holds, 0, "run", gainPlace(sim.state));
    sim.log.emit({ e: "cardGained", card: uid, def: p.holds, tier: 0, lifetime: "run" });
  } else drop(sim, Object.values(run.deck).filter((x) => x.card === p.opens));
}

/** What is given on the spot; what has to be picked is a choice to come. */
function give(sim: Sim, id: string, g: CallerGift): readonly RewardRoll[] {
  const run = sim.state.run;
  if ("gold" in g) gainGold(sim, g.gold);
  else if ("heal" in g) healRun(sim, g.heal);
  else if ("maxHp" in g) raiseMostHealth(sim, g.maxHp);
  else if ("exhibit" in g) setFlag(sim, g.exhibit);
  else if ("cuts" in g) drop(sim, oldAndNew(sim.game, run));
  else if ("sends" in g) run.sent = { act: run.act, enemy: g.sends };
  else if ("work" in g) return [{ choice: "deck", does: g.work, n: 1 }];
  else if ("cards" in g) return [{ choice: "card", key: rngKeys.caller(id, "cards"), tier: g.cards === "rare" ? "rare" : "normal", ...(g.better === true ? { upgraded: 3 } : {}) }];
  else if ("relics" in g) return [{ choice: "prizeRelic", key: rngKeys.caller(id, "relics"), count: g.relics }];
  else if ("bossRelics" in g) return [{ choice: "bossRelic", key: rngKeys.caller(id, "relics") }];
  else {
    const favor = drawFrom(run.seed, rngKeys.caller(id, "favor"), 0, g.favors, (f) => f);
    return favor === undefined ? [] : [{ choice: "favor", favor }];
  }
  return [];
}

// ---- words ----------------------------------------------------------------------------------------------------------

const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const a = (name: string): string => `${"AEIOU".includes(name.charAt(0)) ? "an" : "a"} ${name}`;
const WORK = { upgrade: "upgrade a card", remove: "remove a card", copy: "a second copy of a card" } as const;

function priceWords(game: Game, run: RunState | null, p: CallerPrice): string {
  if ("gold" in p) return `${p.gold} gold`;
  if ("maxHp" in p) return `${p.maxHp} of your max health`;
  if ("relic" in p) return run === null || wanted(run) === undefined ? "the relic you got last" : `your ${relicDef(game.content, wanted(run)!).name}`;
  return "holds" in p ? `a dead card in your deck (${cardDef(game.content, p.holds).name})` : "";
}

function giftWords(game: Game, run: RunState | null, g: CallerGift): string {
  if ("cuts" in g) return `remove ${run === null ? "the oldest card in your deck and the newest" : and(oldAndNew(game, run).map((c) => a(cardDef(game.content, c.card).name)))}`;
  if ("gold" in g) return `${g.gold} gold`;
  if ("heal" in g) return `heal ${g.heal}`;
  if ("maxHp" in g) return `${g.maxHp} more max health`;
  if ("exhibit" in g) return `an exhibit, ${game.content.flags[g.exhibit]?.name ?? g.exhibit}`;
  if ("sends" in g) return `${a(game.content.enemies[g.sends]?.name ?? g.sends)} in this act's boss fight`;
  if ("work" in g) return WORK[g.work];
  if ("cards" in g) return `1 of 3 ${g.cards === "rare" ? "rare " : ""}cards${g.better === true ? ", upgraded" : ""}`;
  if ("relics" in g) return `1 of ${g.relics} relics`;
  return "bossRelics" in g ? "1 of 3 boss relics" : "somebody owes you one";
}

/** An answer's price and what it brings, in words; `run` null: for a page that is about nobody's run. */
export function wayWords(game: Game, run: RunState | null, w: CallerWay): { readonly pays: string; readonly gets: string } {
  const has = (xs: readonly string[]): string => and(xs.filter((x) => x !== ""));
  return { pays: has((w.pays ?? []).map((p) => priceWords(game, run, p))), gets: has(w.gets.map((g) => giftWords(game, run, g))) };
}

// ---- about what it is worth, for the test players: in gold, 6 to a point of health ----------------------------------

const HEALTH = 6;

/** What healing `n` is worth today: no more than is missing, and twice that below half. */
const healWorth = (run: RunState, n: number): number => HEALTH * Math.min(n, run.maxHp - run.hp) * (run.hp * 2 < run.maxHp ? 2 : 1);

function giftWorth(game: Game, run: RunState, g: CallerGift): number {
  if ("gold" in g) return g.gold;
  if ("heal" in g) return healWorth(run, g.heal);
  if ("maxHp" in g) return HEALTH * g.maxHp;
  // The oldest is a starting card, better gone; the newest may be one you picked.
  if ("cuts" in g) return oldAndNew(game, run).reduce((t, c) => t + (game.content.starterDeck.includes(c.card) ? 48 : -54), 0);
  if ("work" in g) return g.work === "remove" ? 48 : 54;
  if ("cards" in g) return (g.cards === "rare" ? 72 : 36) + (g.better === true ? 24 : 0);
  if ("relics" in g) return 54 + 6 * g.relics;
  if ("bossRelics" in g) return 144;
  if ("exhibit" in g) return 30;
  return "sends" in g ? -84 : 54;
}

function priceWorth(p: CallerPrice): number {
  if ("gold" in p) return p.gold;
  if ("maxHp" in p) return HEALTH * p.maxHp;
  if ("relic" in p) return 78;
  return "holds" in p ? 48 : 0;
}

/** An answer's worth, what it brings back later at three fifths of it: the run may be over by then. */
function worth(game: Game, run: RunState, c: CallerDef, w: CallerWay): number {
  const sum = (x: CallerWay): number => x.gets.reduce((t, g) => t + giftWorth(game, run, g), 0) - (x.pays ?? []).reduce((t, p) => t + priceWorth(p), 0);
  const back = (game.content.callers?.list ?? []).filter((x) => x.on?.answered?.caller === c.id && x.on.answered.way === w.id);
  return 5 * sum(w) + 3 * back.reduce((t, x) => t + Math.max(...x.ways.map(sum)), 0);
}

// ---- the acts between fights ----------------------------------------------------------------------------------------

/** The act an answer is, as its module lists it. */
export const callerAct = (c: CallerDef, w: CallerWay): string => `caller:${c.id}:${w.id}`;

export const callersHub: HubActs = {
  menu: (game, run, _r, at) => {
    const c = at === undefined || at.screen === "board" ? callerNow(game, run) : null;
    if (c === null) return [];
    return c.ways
      .filter((w) => canTake(game, run, w))
      .map((w) => ({ w, n: worth(game, run, c, w) }))
      .sort((x, y) => y.n - x.n)
      .map(({ w }) => {
        const { pays, gets } = wayWords(game, run, w);
        const gives = [gets, w.later ?? ""].filter((x) => x !== "").join(". ");
        return { payload: callerAct(c, w), name: `${c.name}: ${w.label}`, price: pays === "" ? "free" : pays, ...(gives === "" ? {} : { gives }), forced: true as const };
      });
  },
  apply: (sim, r, payload) => {
    const run = sim.state.run;
    const c = callerNow(sim.game, run);
    const w = c?.ways.find((x) => callerAct(c, x) === payload);
    if (c === null || w === undefined || !canTake(sim.game, run, w)) throw new Error(`nobody in the chair takes ${payload} now`);
    for (const p of w.pays ?? []) pay(sim, p);
    run.called = [...(run.called ?? []), { id: c.id, way: w.id, act: run.act, day: run.day }];
    const later = w.gets.flatMap((g) => give(sim, c.id, g));
    if (later.length > 0) openGifts(sim, later);
    return r;
  },
};
