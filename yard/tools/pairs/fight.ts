// fight.ts: one fight of Harrow on Hard from the board of a real run, with relics and cards put in by hand: what the pairs
// (pairs.ts) are counted with.
//
// Two fights that differ in one relic are dealt the same: a relic that does nothing leaves the fight as it was to the
// last card, because an idle relic (one that works only between fights) lies in its place in the other.

import { readFileSync } from "node:fs";
import type { CardDef, CardId, CaseId, GameEvent, GameState, RelicDef, RelicId, RunState } from "../../packages/core/src/index.ts";
import { SCHEMA, caseDef, contentHash, createLog, finishEndedEncounters, legalAction, observe, seed, startEncounter, step } from "../../packages/core/src/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";
import { parseFlags } from "../../packages/sim/src/cli.ts";
import { hpAfterFight } from "../../packages/sim/src/harness.ts";
import { publicModel } from "../../packages/sim/src/model.ts";
import type { Bot } from "../../packages/sim/src/bots.ts";
import { makeBot } from "../../packages/sim/src/task.ts";

export { noir };
export type Kind = "opening" | "midpoint" | "late" | "ordinary" | "hard" | "boss";
/** A run as one of its fights starts (tools/level/bench.ts take). */
export type Board = { readonly s: number; readonly row: string; readonly act: number; readonly day: number; readonly c: string; readonly kind: Kind; readonly run: RunState };
/** Which of an act's fights a case is (as bench.ts reads it). */
export function kindOf(id: string): Kind {
  const { acts, leads } = noir.content;
  const c = caseDef(noir.content, id as CaseId);
  if (c.tier === "boss") return "boss";
  if (c.tier === "elite") return "hard";
  const act = acts.find((a) => a.act === c.act)!;
  if (act.lateCase === id || act.others?.lateCases?.some((x) => x === id) === true) return "late";
  const kind = Object.values(leads).filter((l) => l.target.kind === "case" && l.target.case === id).map((l) => l.kind);
  if (act.coldOpens.includes(id as CaseId) || act.opensOn?.some((x) => leads[x]?.target.kind === "case" && leads[x].target.case === id) === true) return "opening";
  return kind.includes("midpoint") ? "midpoint" : "ordinary";
}
export const boardsIn = (file: string): Board[] => readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l) as Board);

/** The build's turn search, narrow enough to play a thousand fights: it finds a card's combination, and it is quick. */
export const QUICK = (process.env["PLAYER"] ?? "--bot t2 --beam 5 --max-nodes 40 --samples 1 --habit-samples 1 --probes 1 --distinct 1 --max-steps 4000").split(" ");
export const player = (): Bot => makeBot(noir, parseFlags(QUICK).spec);

/** Relics that do nothing in a fight, to lie where another is counted. */
export const IDLE = ["wanted_poster", "pullman_ticket", "forged_library_card", "pawnbrokers_loupe"] as const;
/** The card that lies where another is counted. */
export const PLAIN = "duck";

const PUT_HABIT = "put/habit#0";

export type Put = {
  /** Beside the board's own relics, or with `only` in place of them. */
  readonly relics: readonly string[];
  readonly only?: boolean;
  /** Cards added to the deck. */
  readonly cards?: readonly string[];
  /** Habits he has played before the first turn. */
  readonly habits?: readonly string[];
  /** Relics of the board's own to leave out. */
  readonly less?: readonly string[];
  readonly hp?: number;
  /** All the health he has, in place of the run's. */
  readonly maxHp?: number;
};

const hash = (id: string): number => [...id].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 1);

/** The run stands at this board with those put in, and the case begins. `deal`: another shuffle of the same board. */
export function begun(b: Board, put: Put, deal = 0, c = b.c): GameState {
  const run = structuredClone(b.run) as { -readonly [K in keyof RunState]: RunState[K] };
  run.seed = seed((b.s * 7919 + b.day * 131 + hash(c) + deal * 104729) >>> 0);
  run.lastEncounter = null;
  run.difficulty = "hard";
  if (put.maxHp !== undefined) run.maxHp = put.maxHp;
  if (put.hp !== undefined) run.hp = Math.min(run.maxHp, put.hp);
  run.relics = [...(put.only === true ? [] : run.relics.filter((r) => !put.relics.includes(r) && put.less?.includes(r) !== true)), ...(put.relics as readonly RelicId[])];
  const deck = run.deck as Record<string, unknown>;
  // The shuffle reads where a card came from (core rng.ts itemRoll), so the card put in a place lies where the one it stands for did.
  (put.cards ?? []).forEach((card, i) => {
    const uid = run.nextCardUid; run.nextCardUid = (uid + 1) as typeof uid;
    deck[String(uid)] = { uid, card: card as CardId, tier: 0, lifetime: "run", origin: `put/${i}#0` };
  });
  const state = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } } as unknown as GameState;
  const sim = { game: noir, state, log: createLog(false) } as Parameters<typeof startEncounter>[0];
  const def = caseDef(noir.content, c as CaseId);
  startEncounter(sim, { caseId: def.id, soured: false, street: def.street ? { act: run.act, day: run.day } : null });
  finishEndedEncounters(sim as never);
  if (state.screen.screen === "encounter") {
    const { enc } = state.screen;
    // Their numbers are far past the run's own, so a fight with none is dealt and counted alike.
    (put.habits ?? []).forEach((card, i) => {
      const uid = (900000 + i) as typeof run.nextCardUid;
      (state.run.deck as Record<string, unknown>)[String(uid)] = { uid, card: card as CardId, tier: 0, lifetime: "encounter", origin: PUT_HABIT };
      (enc.piles.habits as (typeof uid)[]).push(uid);
    });
  }
  return state;
}

export type Fought = {
  /** Health lost; all he had, and as much again as was left to do, is not known: a lost fight counts what he brought. */
  readonly cost: number; readonly lost: boolean; readonly turns: number;
  /** The fight's own trace, to say whether two went alike. */
  readonly trace: number;
  /** How often each relic's trigger went off. */
  readonly fires: Readonly<Record<string, number>>;
  /** How often the Habits put in play did. */
  readonly habits: number;
  /** What each relic and Habit did by its trigger, in health (PRICE), by its id. */
  readonly did: Readonly<Record<string, number>>;
  readonly plays: number; readonly most: number;
};

const flat = (xs: readonly unknown[], out: GameEvent[] = []): GameEvent[] => { for (const x of xs as { children?: unknown[] }[]) if (x.children !== undefined) flat(x.children, out); else out.push(x as GameEvent); return out; };

/**
 * What a relic's or a Habit's own words did, in health: a rough price for each thing done, for weighing one pair against
 * another. A hard fight of 180 health takes five or six turns and costs 40, so a damage is worth a quarter.
 */
const PRICE = { damage: 0.25, block: 0.6, heal: 1, grit: 2, energy: 3, card: 2, exposed: 1.5, shaken: 1, bleeding: 0.5, fill: 3 } as const;
function priceOf(e: GameEvent): number {
  switch (e.e) {
    case "hp": return e.unit.unit === "enemy" ? (e.delta < 0 ? -e.delta * PRICE.damage : 0) : e.delta > 0 ? e.delta * PRICE.heal : 0;
    case "block": return e.unit.unit === "player" && e.delta > 0 ? e.delta * PRICE.block : 0;
    case "energy": return e.delta > 0 ? e.delta * PRICE.energy : 0;
    case "cardMoved": return e.to === "hand" ? PRICE.card : 0;
    case "status": return e.delta <= 0 ? 0 : e.unit.unit === "player" ? (e.status === "grit" ? e.delta * PRICE.grit : 0) : e.status === "exposed" || e.status === "shaken" || e.status === "bleeding" ? e.delta * PRICE[e.status] : 0;
    case "placed": return e.n * PRICE.fill;
    default: return 0;
  }
}

/** The same of what its trigger puts off to the next turn, which comes then with no word of whose it was. */
const later = new Map<string, number>();
function putOff(id: string): number {
  let v = later.get(id);
  if (v === undefined) {
    v = 0;
    const def = noir.content.relics[id as never] as RelicDef | undefined; const card = noir.content.cards[id as never] as CardDef | undefined;
    for (const t of def?.passives.triggers ?? (card?.type === "habit" ? card.base.passives.triggers : [])) for (const o of t.effect) if (o.op === "delay") for (const x of o.effect) v += x.op === "gainEnergy" ? Number(x.n) * PRICE.energy : x.op === "draw" ? Number(x.n) * PRICE.card : 0;
    later.set(id, v = Number.isFinite(v) ? v : 0);
  }
  return v;
}

/** Plays the fight to its end, or to turn `TURNS`. `sees`: what the player is shown of it, where that is not all. */
const TURNS = 20;
export function fight(from: GameState, bot: Bot, sees: (s: GameState) => GameState = (s) => s): Fought {
  let state = from;
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  const id = state.screen.enc.caseId; const hp0 = state.run.hp;
  let hp = hp0, turns = 1, trace = 7, plays = 0, most = 0, turnPlays = 0;
  const fires: Record<string, number> = {}; let habits = 0; const did: Record<string, number> = {};
  bot.reset();
  for (let i = 0; i < 4000; i++) {
    if (state.screen.screen !== "encounter" || state.screen.enc.caseId !== id) break;
    const { enc } = state.screen;
    turns = enc.turn;
    if (turns > TURNS) break;
    const seen = sees(state);
    const legal = legalAction(noir, state, bot.decide(observe(noir, seen), publicModel(noir, seen)).key);
    if (legal === null) throw new Error("not legal");
    const a = legal.action;
    if (a.t === "play") { plays++; turnPlays++; most = Math.max(most, turnPlays); }
    if (a.t === "endTurn") turnPlays = 0;
    const r = step(noir, state, a, { events: true });
    if (!r.ok) throw new Error("rejected");
    const events = flat(r.events);
    for (const e of events) if (e.e === "triggered" && e.by.src === "relic") fires[e.by.relic] = (fires[e.by.relic] ?? 0) + 1;
    for (const e of events) if (e.e === "triggered" && e.by.src === "habit" && state.run.deck[e.by.card]?.origin === PUT_HABIT) habits++;
    // A trigger's own events stand after it, up to the next trigger or to where the card played is put away.
    let by: string | null = null;
    for (const e of events) {
      if (e.e === "triggered") {
        by = e.by.src === "relic" ? e.by.relic : e.by.src === "habit" ? state.run.deck[e.by.card]?.card ?? null : null;
        const v = by === null ? 0 : putOff(by);
        if (v !== 0) did[by!] = (did[by!] ?? 0) + v;
      }
      else if (e.e === "cardMoved" && e.from === "resolving") by = null;
      else if (by !== null) { const v = priceOf(e); if (v !== 0) did[by] = (did[by] ?? 0) + v; }
    }
    hp = hpAfterFight(events, hp);
    state = r.state;
    const s = state.screen;
    const now = s.screen === "encounter" ? `${JSON.stringify(a)}|${state.run.hp}|${s.enc.player.block}|${s.enc.player.energy}|${s.enc.piles.hand.map((h) => h.uid).join()}|${s.enc.enemies.map((e) => `${e.uid}:${e.hp}:${JSON.stringify(e.statuses ?? null)}`).join()}` : `${hp}`;
    trace = (Math.imul(trace, 31) + hash(now)) >>> 0;
  }
  const lost = state.screen.screen === "over" && state.run.hp <= 0;
  return { cost: lost ? hp0 : hp0 - hp, lost, turns, trace, fires, habits, did, plays, most };
}
