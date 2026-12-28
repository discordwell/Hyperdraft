// A fight with the things a design names in it, set as the design writes it (2026-12-22, the foes' round): the row front
// to back, who is in the cage, the bars, his hand. `shown` is what the page is given before he ends the turn, `press`
// ends it with the step itself, and `asShown` holds the two to each other: every sign, the door and the health he loses.

import { expect } from "vitest";
import type { CardUid, EncSim, EnemyId, EnemyOrigin, EnemyState, EventBlock, Game, GameState } from "../../../../packages/core/src/index.ts";
import { addEnemy, enemyDef, forecastTurn, observe, relicId } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game as pack } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { thingDataOf } from "../../mechanics/cage/data.ts";
import { signIn, signsAhead, signsUnseen } from "../../mechanics/cage/foes/forecast.ts";
import { foesEnter, keyOf, staysIn } from "../../mechanics/cage/foes/index.ts";
import { lights } from "../../mechanics/cage/off-air.ts";
import { at as points } from "../../mechanics/cage/ops/index.ts";
import { pointOf } from "../../mechanics/cage/point.ts";
import type { CageThing, CageView, DoorForecast } from "../../mechanics/cage/words.ts";
import { cageObserve, endForecast } from "../../mechanics/cage/words.ts";
import type { CageState, FoeSign, TrophyKey } from "../../mechanics/types.ts";
import { OUT_KINDS } from "../../mechanics/types.ts";
import type { Entry } from "./cage-fixture.ts";
import { act, cageIn, edit, flat, frighten, putIn, read } from "./cage-fixture.ts";

/** A thing by its key ("specimen"), loose with the Fright given or in the cage with the panic given, showing the move named (its first when none is). */
export type ThingPut = string | { readonly key: string; readonly fright?: number; readonly in?: true; readonly panic?: number; readonly move?: string };

export type FoeFight = {
  readonly game: Game;
  readonly s: GameState;
  /** The things' uids, front to back as they were given. */
  readonly things: readonly number[];
  /** The hand's cards, as they were given. */
  readonly hand: readonly CardUid[];
};

export type FoeFightOpts = {
  readonly hard?: boolean;
  readonly bars?: number;
  /** The draw pile, its next card first; ten Ducks when not given. */
  readonly pile?: readonly Entry[];
  readonly trophies?: readonly TrophyKey[];
  readonly hp?: number;
  readonly game?: Game;
  /** The room it is in, by its piece's key, for a rule one room has and another has not; Act 2's lab when not given. */
  readonly room?: string;
  /** Changes the fight before the things take up their rules. */
  readonly before?: (es: EncSim, c: CageState) => void;
};

/** The kind a key names, whichever act's it is: the first where two acts have one of it, and by its whole id for the second. */
export function thingId(key: string, game: Game = pack): EnemyId {
  const ids = Object.keys(game.content.enemies) as EnemyId[], id = ids.find((x) => x === key) ?? ids.find((x) => keyOf(x) === key);
  if (id === undefined) throw new Error(`no thing has the key ${key}`);
  return id;
}

/**
 * The key of a thing by the Fright it breaks at and the push it has, the first of the pack's that fits and is none of
 * `not`: for a test that needs one to stand there, whoever it is (2026-12-24). `plain` takes its own rule from it.
 */
export function keyBy(fits: (nerve: number, push: number) => boolean, ...not: readonly string[]): string {
  const found = Object.values(pack.content.enemies).find((e) => e.role !== "boss" && !not.includes(keyOf(e.id)) && e.pattern.actions[0]?.effect.some((op) => op.op === "attack") === true && fits(e.hp, thingDataOf(pack, e.id)?.push ?? 0));
  if (found === undefined) throw new Error("no thing of the pack fits");
  return keyOf(found.id);
}

/** A fight whose things ask nothing of their own and none winds up on turn one, for a test of the cage's plain numbers on the pack's rooms (2026-12-22). Those that come in later still ask. */
export function plain<S extends GameState>(state: S): S {
  const s = structuredClone(state);
  const c = cageIn(s);
  c.foes = Object.fromEntries(Object.keys(c.foes ?? {}).map((uid) => [uid, { ask: "nothing" }]));
  if (s.screen.screen === "encounter") s.screen.enc.enemies.forEach(ownMoves);
  return s;
}

/** A thing the room has wind up as it opens (core `EnemySlot.opensWith`) makes its own first move in place of that. */
export function ownMoves(e: EnemyState): void {
  const { opener, then } = pack.content.enemies[e.enemy]!.pattern;
  if (e.cursor.taken > 0 || then.kind !== "cycle") return;
  delete e.cursor.first;
  e.cursor.taken = 1;
  e.intent = { action: [...opener, ...then.order][0]!, hesitate: false };
}

/**
 * A room of the Yard where the D-Class slips a door, and the one SCP-1048 is in once it got out, where it does (content/act1 `out`). No room has had a D-Class at
 * its door since 2026-12-24: a run saved with one there has it on the man himself, so `foeFight` puts it there.
 */
export const MOTH_SLIPS = "a3_pole";
export const BEARS_LET_OUT = "out_1048";

/**
 * A room's fight on his first turn as it really opens, his deck ten Ducks: for a thing that is another by then
 * (SCP-3199 on Hard, which has laid an egg; 2026-12-24). `foeFight` puts its things there in his turn, where one that
 * lays an egg has it come in as a new arrival.
 */
export function opened(room: string, opts: Pick<FoeFightOpts, "hard" | "hp" | "game"> = {}): FoeFight {
  const game = opts.game ?? pack;
  const deck = Array.from({ length: 10 }, () => ({ card: kindId("duck"), upgraded: false, tier: 0 }));
  const s = encounterState(game, { caseId: pieceCaseId({ key: room }), difficulty: opts.hard === true ? "hard" : "regular", soured: false, deck, relics: [], flags: [], hp: opts.hp ?? 70 }, 1);
  const { enemies, piles } = read(s, game).enc;
  return { game, s, things: enemies.map((e) => e.uid as number), hand: piles.hand.map((c) => c.uid) };
}

/** The fight on his first turn, his hand dealt, with nothing played yet. */
export function foeFight(row: readonly ThingPut[], hand: readonly Entry[] = [], opts: FoeFightOpts = {}): FoeFight {
  const game = opts.game ?? pack;
  const pile = opts.pile ?? Array.from({ length: 10 }, (): Entry => "duck");
  const deck = [...hand, ...pile].map((e) => (typeof e === "string" ? ([e, 0] as const) : e)).map(([k, tier]: readonly [KindKey, number]) => ({ card: kindId(k), upgraded: tier > 0, tier }));
  const relics = (opts.trophies ?? []).map((k) => relicId(trophyId(k)));
  const s0 = encounterState(game, { caseId: pieceCaseId({ key: opts.room ?? "a2_lab" }), difficulty: opts.hard === true ? "hard" : "regular", soured: false, deck, relics, flags: [], hp: opts.hp ?? 70 }, 1);
  const cards = (Object.keys(s0.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
  const s = edit(
    s0,
    (es, c) => {
      delete c.foes;
      es.enc.enemies.splice(0);
      es.enc.waves.splice(0);
      c.written = row.length;
      const p = es.enc.piles;
      p.discard = [];
      p.exhausted = [];
      p.window = [];
      p.hand = [];
      p.unseen = cards.slice(hand.length);
      c.bars = opts.bars ?? 0;
      for (const [i, put] of row.entries()) {
        const x = typeof put === "string" ? { key: put } : put;
        const id = thingId(x.key, game);
        // A place in the fight's own list, as core names it (`s0`, `s1`, ...).
        const uid = addEnemy(es, id, { origin: `s${i}` as EnemyOrigin, cast: null, ownStep: null, from: null });
        const e = es.enc.enemies.find((y) => y.uid === uid)!;
        e.justIn = false;
        const { actions } = enemyDef(game.content, id).pattern;
        const move = x.move === undefined ? actions[0] : actions.find((m) => m.name === x.move);
        if (move === undefined) throw new Error(`${x.key} has no move ${x.move}`);
        e.intent = { action: move.id, hesitate: false };
        if (x.fright !== undefined) {
          frighten(es, uid, x.fright);
          // At its nerve and past it, as one that waits stands: no nerve left, and the rest is panic.
          if (x.fright >= e.maxHp) e.hp = 0;
          if (x.fright > e.maxHp) c.panic[String(uid)] = x.fright - e.maxHp;
        }
        if (x.in === true) putIn(es, c, uid, x.panic ?? 0);
      }
      opts.before?.(es, c);
      const point = pointOf(es, c);
      // The things take up their rules as the fight opens, and then his hand is dealt.
      foesEnter(point);
      lights(es, c);
      if (opts.room === MOTH_SLIPS) for (const uid of Object.keys(c.foes ?? {})) if (c.foes![uid as never]!.ask === "moth") c.foes![uid as never]!.slips = true;
      p.hand = cards.slice(0, hand.length).map((uid) => ({ uid, paired: false }));
      points.afterDraw({ ...point, turn: 1 });
    },
    game,
  );
  return { game, s, things: read(s, game).enc.enemies.map((e) => e.uid as number), hand: cards.slice(0, hand.length) };
}

/** The fight after he plays a card of his hand (its place in it as it was given), on a thing of the row (its place) where it is aimed. */
export function playIn(f: FoeFight, card: number, on: number | null = null): FoeFight & Told {
  const { state, events } = act(f.s, on === null ? `play:${f.hand[card]}` : `play:${f.hand[card]}:e${f.things[on]}`, f.game);
  return { ...f, s: state, ...toldIn(events) };
}

/** The cage's view, as every screen reads it. */
export const viewOf = (f: FoeFight): CageView => cageObserve(read(f.s, f.game), cageIn(f.s, f.game)) as unknown as CageView;

/** A thing of the row as the screens read it, by its place; throws once it is off the board. */
export function lineOf(f: FoeFight, i: number): CageThing {
  const x = viewOf(f).things.find((t) => t.uid === f.things[i]);
  if (x === undefined) throw new Error(`thing ${i} is off the board`);
  return x;
}

/** What the sign over a thing of the row says of its next move, by its place, as every screen reads it ("Nip 3"). */
export function moveOf(f: FoeFight, i: number): string {
  const { screen } = observe(f.game, f.s);
  const e = screen.view === "encounter" ? screen.enemies.find((x) => (x.uid as number) === f.things[i]) : undefined;
  if (e?.intent == null) throw new Error(`thing ${i} shows no move`);
  return e.intent.text;
}

export type Told = { readonly signs: readonly FoeSign[]; readonly said: readonly string[]; readonly events: readonly EventBlock[] };

function toldIn(events: readonly EventBlock[]): Told {
  const signs = flat(events).flatMap((e) => (signIn(e) === null ? [] : [{ sign: signIn(e)!, told: (e as { readonly told?: string }).told ?? "" }]));
  return { events, signs: signs.map((x) => x.sign), said: signs.map((x) => x.told) };
}

/** What a turn's end does: the signs of the things' rules, what the door does and to how many, and the health he loses. */
export type End = { readonly signs: readonly FoeSign[]; readonly does: DoorForecast["press"]; readonly heads: number; readonly lost: number };

/** What the page is given before he ends the turn. */
export function shown(f: FoeFight, payload: "press" | "hold" = "press"): End {
  const es = read(f.s, f.game);
  const door = endForecast(es)!;
  let lost = 0;
  forecastTurn(es, { payload, listen: (e) => void (lost += e.e === "hp" && e.unit.unit === "player" ? -e.delta : 0) });
  const signs = signsAhead(es, payload);
  // The forecast's heads are the press's; a door he holds is judged by its own signs, as the page's offer reads it.
  const held = (door.then?.inside ?? cageIn(f.s, f.game).inCage).filter((uid) => uid !== door.stays?.uid);
  const heads = payload === "press" ? door.heads : held.length - signs.filter((x) => (OUT_KINDS as readonly string[]).includes(x.kind)).length;
  return { signs, does: payload === "press" ? door.press : held.length === 0 ? "holds" : "shut", heads, lost };
}

/** The step's events up to his next turn or the fight's end: what he is dealt then, or paid, or given as the next fight of a room starts, is no part of this turn's end. */
const thisTurn = (events: readonly EventBlock[]): EventBlock[] =>
  events.flatMap((b) => (b.block === "turnStart" || b.block === "encounterEnd" || b.block === "encounterStart" ? [] : [{ ...b, children: b.children.flatMap((x): EventBlock["children"] => ("block" in x ? thisTurn([x]) : [x])) }]));

/** The turn's end as the step plays it, and the fight after. Its signs are as they could be told before it: which card he draws on the way is in `said` alone. */
export function press(f: FoeFight, payload: "press" | "hold" = "press"): End & Told & { readonly after: FoeFight } {
  const { state, events } = act(f.s, `endTurn:${payload}`, f.game);
  const evs = flat(events).flatMap((e) => (e.e === "mech" && e.by === "cage" ? [e] : []));
  const [shut, burst, open] = (["shut", "burst", "build:waits"] as const).map((ev) => evs.find((e) => e.ev === ev));
  // What stays in the cage is held by its bars with no door shut on it.
  const stays = read(f.s, f.game).enc.enemies.some((e) => staysIn(e.enemy) && cageIn(f.s, f.game).inCage.includes(e.uid));
  const signOf = signsUnseen(), signs = flat(thisTurn(events)).flatMap((e) => signOf(e) ?? []);
  // A door that all in the cage slip shuts on nobody, and says so by their signs alone.
  const slipped = signs.some((x) => (OUT_KINDS as readonly string[]).includes(x.kind) && cageIn(f.s, f.game).inCage.includes(x.foe));
  const does = open !== undefined ? "open" : burst !== undefined ? "burst" : shut !== undefined || slipped || evs.some((e) => e.ev === "taken") ? "shut" : stays ? "holds" : "none";
  return { ...toldIn(thisTurn(events)), signs, does, heads: (open ?? shut ?? burst)?.n ?? 0, lost: flat(thisTurn(events)).reduce((n, e) => (e.e === "hp" && e.unit.unit === "player" ? n - e.delta : n), 0), after: { ...f, s: state } };
}

/** Ends the turn and holds it to what was shown before it; gives the turn. */
export function asShown(f: FoeFight, payload: "press" | "hold" = "press"): ReturnType<typeof press> {
  const before = shown(f, payload);
  const { signs, does, heads, lost, ...turn } = press(f, payload);
  expect({ signs, does, heads, lost }, "what is drawn is what happens").toEqual(before);
  return { signs, does, heads, lost, ...turn };
}
