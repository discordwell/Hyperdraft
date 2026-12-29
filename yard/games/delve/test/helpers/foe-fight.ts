// A fight with one foe's question in it, set as the design writes it: the foes, the row with its empty blocks, what
// already stands (2026-12-22, the foes' round). `shown` is what the page is given before Work, `press` plays the turn
// with the step itself, and `asShown` holds the two to each other: every sign, every hit on a foe and what Wren loses.

import { expect } from "vitest";
import type { ActionDef, CardUid, EncSim, EnemyOrigin, EventBlock, Game, GameState, LogEntry } from "../../../../packages/core/src/index.ts";
import { addEnemy, enemyDef, enemyId, endTurnPlan } from "../../../../packages/core/src/index.ts";
import { encounterState, hpAfterFight } from "../../../../packages/sim/src/index.ts";
import { game as pack } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { foesReady } from "../../mechanics/course/foes/index.ts";
import { foesTurn, preview, turnSigns } from "../../mechanics/course/forecast.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import type { CourseState, FoeSign } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { alone } from "./alone.ts";
import { courseIn, edit, flat, noneSleeps, raise, read, work } from "./course-fixture.ts";

/** A foe by its key, with the move it makes this turn by name (its first when not given), and its health where the example gives one: `full` its whole health, where the example is worked at another than Hard's now. */
export type FoePut = { readonly key: string; readonly move?: string; readonly hp?: number; readonly full?: number; readonly stilled?: true };
/** A thing of hers: a kind at a tier (stone when not given) and, standing, its health. */
export type Thing = KindKey | { readonly kind: KindKey; readonly tier?: number; readonly health?: number };
/** The course from Wren's side to the foes': a card laid, `null` for a block left empty, `{ stands }` for what stands. A wide card is followed by nothing for its other blocks. */
export type Row = readonly (Thing | null | { readonly stands: Thing })[];

export type FoeFight = {
  readonly game: Game;
  readonly s: GameState;
  readonly payload: string;
  /** The uids of the row's cards and things, by their place in `row`; null for an empty block. */
  readonly uids: readonly (CardUid | null)[];
  readonly foes: readonly number[];
};

const kindOf = (t: Thing): KindKey => (typeof t === "string" ? t : t.kind);

/** The fight in the caves, or on the meadow, at 70 health, the course as long as the row (the caves' five at least, the meadow's four), and nobody asleep by the seam but where `sleeps` says so, as Wren's turn has started. */
export function foeFight(foes: readonly FoePut[], row: Row, opts: { readonly hard?: boolean; readonly meadow?: true; /** The fight it is, by its id, where a room asks something of its own. */ readonly room?: string; readonly game?: Game; readonly len?: number; /** Every foe is lit, so the caves' dark adds nothing to a hit. */ readonly lit?: boolean; /** One sleeps by the seam, as in the game; else no noise wakes anyone. */ readonly sleeps?: true; readonly before?: (es: EncSim, c: CourseState) => void } = {}): FoeFight {
  const game = opts.game ?? pack;
  const cells = row.map((r) => (r === null ? null : typeof r === "object" && "stands" in r ? { thing: r.stands, stands: true } : { thing: r, stands: false }));
  const deck = cells.flatMap((x) => {
    if (x === null) return [];
    const tier = typeof x.thing === "string" ? 1 : (x.thing.tier ?? 1);
    return [{ card: kindId(kindOf(x.thing)), upgraded: tier > 0, tier }];
  });
  const spare = Array.from({ length: 6 }, () => ({ card: kindId("brace"), upgraded: true, tier: 1 }));
  const s0 = alone(encounterState(game, { caseId: opts.room === undefined ? fightId(opts.meadow === true ? 4 : 9) : (opts.room as ReturnType<typeof fightId>), difficulty: opts.hard === true ? "hard" : "regular", soured: false, deck: [...deck, ...spare], relics: [], flags: [], hp: 70 }, 1));
  const cards = (Object.keys(s0.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
  let k = 0;
  const uids = cells.map((x) => (x === null ? null : cards[k++]!));
  const pairs: string[] = [];
  const s = edit(
    s0,
    (es, c) => {
      c.foes = {};
      es.enc.enemies.splice(0);
      const p = es.enc.piles;
      p.window = [];
      p.discard = [];
      p.exhausted = [];
      p.hand = uids.flatMap((uid, i) => (uid !== null && cells[i]!.stands === false ? [{ uid, paired: false }] : []));
      p.unseen = cards.slice(k);
      let at = 0;
      cells.forEach((x, i) => {
        const width = x === null ? 1 : KINDS[kindOf(x.thing)].width;
        if (x !== null && x.stands) raise(es, c, uids[i]!, at, typeof x.thing === "object" && x.thing.health !== undefined ? { health: x.thing.health } : {});
        else if (x !== null) pairs.push(`${uids[i]!}@${at}`);
        at += width;
      });
      c.len = opts.len ?? Math.max(opts.meadow === true ? 4 : 5, at);
      for (const [i, f] of foes.entries()) {
        const id = enemyId(`delve_${f.key}`);
        // A place in the fight's own list, as core names it (`s0`, `s1`, ...).
        const uid = addEnemy(es, id, { origin: `s${i}` as EnemyOrigin, cast: null, ownStep: null, from: null });
        const e = es.enc.enemies.find((x) => x.uid === uid)!;
        e.justIn = false;
        if (f.full !== undefined) Object.assign(e, { hp: f.full, maxHp: f.full });
        if (f.hp !== undefined) e.hp = f.hp;
        const actions: readonly ActionDef[] = enemyDef(game.content, id).pattern.actions;
        const move = f.move === undefined ? actions[0] : actions.find((m) => m.name === f.move);
        if (move === undefined) throw new Error(`${f.key} has no move ${f.move}`);
        e.intent = { action: move.id, hesitate: f.stilled === true };
      }
      if (opts.lit === true) Object.assign(c, { litAlways: true });
      if (opts.sleeps !== true) noneSleeps(es.enc);
      opts.before?.(es, c);
      foesReady(es, c);
    },
    game,
  );
  return { game, s, payload: pairs.join(","), uids, foes: read(s, game).enc.enemies.map((e) => e.uid as number) };
}

export type Turn = {
  /** Every sign of the turn, the Work's and then the foes' turn's. */
  readonly signs: readonly FoeSign[];
  /** Every hit on a foe, in order: which foe, and its number before Guard. */
  readonly hits: readonly (readonly [number, number])[];
  /** The health each foe's Cracks take, in order. */
  readonly bites: readonly (readonly [number, number])[];
  /** The health Wren loses in the turn. */
  readonly lost: number;
  /** Each blow that lands as it is said: whose, of which kind, and the health it takes from her, which is the number its mark has in the colour of harm (2026-12-24). */
  readonly blows: readonly (readonly [foe: number, kind: FoeSign["kind"], lost: number])[];
};
const BLOWS: ReadonlySet<FoeSign["kind"]> = new Set(["spear", "jumps", "bite", "pick", "rolls", "treads", "erupts", "stretch", "answers"]);
/** Whether a sign is such a blow, and not a rock a wall of hers is there for. */
const isBlow = (s: FoeSign): boolean => BLOWS.has(s.kind) && (s.n ?? 0) > 0 && !(s.kind === "rolls" && "card" in s.on);
/** The health each such blow took in a turn as it was played: what she lost to the hits after it, up to its number. */
function blowsIn(all: ReturnType<typeof flat>, ends: readonly number[]): Turn["blows"] {
  // An eel's Shock is said as the Work ends and lands in its turn: the next hit of that size, each eel's its own.
  const shocks = new Set<number>();
  const shock = (from: number, n: number): number => {
    const at = all.findIndex((x, i) => i > from && !shocks.has(i) && x.e === "hit" && x.target.unit === "player" && x.amount === n);
    if (at < 0) return 0;
    shocks.add(at);
    const next = all.slice(at + 1).find((x) => (x.e === "hit" && x.target.unit === "player") || (x.e === "hp" && x.unit.unit === "player" && x.cause === "damage"));
    return next?.e === "hp" ? -next.delta : 0;
  };
  return all.flatMap((e, i): Turn["blows"] => {
    const s = e.e === "mech" && e.by === COURSE && e.ev === "sign" ? (e.about!.own as unknown as FoeSign) : null;
    if (s === null || !isBlow(s)) return [];
    if (s.kind === "stretch") return [[s.foe, s.kind, shock(i, s.n!)]];
    let left = s.n!, lost = 0;
    // One a wall takes leaves alone the hits of whoever strikes after it.
    for (const x of all.slice(i + 1, ends.find((end) => end > i))) {
      if (x.e === "mech" && x.by === COURSE && x.ev === "sign" && isBlow(x.about!.own as unknown as FoeSign)) break;
      if (x.e === "hit" && x.target.unit === "player") {
        if (left <= 0) break;
        left -= x.amount;
      } else if (x.e === "hp" && x.unit.unit === "player" && x.cause === "damage") lost -= x.delta;
    }
    return [[s.foe, s.kind, lost]];
  });
}

/** Where each block of the log ends among its events, the blocks inside it too. */
function endsOf(entries: readonly LogEntry[], from = 0): number[] {
  let at = from;
  return entries.flatMap((x) => {
    if (!("block" in x)) return (at++, []);
    const inside = endsOf(x.children, at);
    at += flat(x.children).length;
    return [...inside, at];
  });
}

const bitesIn = (all: ReturnType<typeof flat>): Turn["bites"] => all.flatMap((e) => (e.e === "hp" && e.unit.unit === "enemy" && e.cause === "bleeding" ? [[e.unit.uid as number, -e.delta] as const] : []));

/** What is shown before Work of the turn the row makes. */
export function shown(f: FoeFight, payload = f.payload): Turn {
  const p = preview(f.game, f.s, payload)!;
  const t = foesTurn(f.game, f.s, payload, p.after);
  const inWork = f.s.run.hp - p.after.run.hp;
  return {
    // The log's own sign says what the blow is, and not what will be left of it.
    signs: turnSigns(p, t).map(({ takes: _, ...s }) => s),
    blows: turnSigns(p, t).filter(isBlow).map((s) => [s.foe, s.kind, s.takes ?? s.n!] as const),
    hits: [...p.events.flatMap((b) => flat([b])).flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [[e.target.uid as number, e.amount] as const] : [])), ...t.hits.map((h) => [h.foe, h.amount] as const)],
    bites: [...bitesIn(p.events.flatMap((b) => flat([b]))), ...t.bites.map((b) => [b.foe, b.n] as const)],
    lost: inWork + (endTurnPlan(f.game, f.s, payload)?.afterBlock ?? 0),
  };
}

/** The turn as the step plays it, and the fight after. */
export function press(f: FoeFight, payload = f.payload): Turn & { readonly next: GameState; readonly said: readonly string[]; readonly events: readonly EventBlock[] } {
  const { state, events } = work(f.s, payload, f.game);
  // What comes as her next turn starts is no part of this one, but for what strikes from behind them then: that is before
  // any Cracks that hurt them there.
  const all = flat(events), turn = flat(events.filter((b) => b.block !== "turnStart"));
  const hurts = all.flatMap((e, i) => (i >= turn.length && e.e === "hp" && e.cause === "bleeding" ? [i] : [])), [first] = hurts;
  // Each whom a keepsake's Cracks fell there goes over onto the King before them, and the page shows that too.
  const fell = first !== undefined && all[first - 1]!.e === "triggered" ? hurts.findLast((i) => all[i + 1]?.e === "defeated") : undefined;
  const till = all.slice(0, fell === undefined ? first : hurts.find((i) => i > fell));
  return {
    events,
    signs: (fell === undefined ? turn : till).flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "sign" ? [e.about!.own as unknown as FoeSign] : [])),
    blows: blowsIn(turn, endsOf(events)),
    said: all.flatMap((e) => (e.e === "mech" && e.by === COURSE && e.ev === "sign" ? [e.told ?? ""] : [])),
    hits: till.flatMap((e) => (e.e === "hit" && e.target.unit === "enemy" ? [[e.target.uid as number, e.amount] as const] : [])),
    bites: bitesIn(turn),
    // Before what a won fight mends.
    lost: f.s.run.hp - hpAfterFight(all, f.s.run.hp),
    next: state,
  };
}

/** Presses Work and holds the turn to what was shown before it; gives the turn. */
export function asShown(f: FoeFight, payload = f.payload): ReturnType<typeof press> {
  const before = shown(f, payload);
  const turn = press(f, payload);
  expect({ signs: turn.signs, hits: turn.hits, bites: turn.bites, lost: turn.lost, blows: turn.blows }, "what is drawn is what happens").toEqual(before);
  return turn;
}

/** The same fight a turn on, with the hand the example gives that turn: cards of the deck that do not stand, made the row's. `null` for a block left empty or not free. */
export function nextTurn(f: FoeFight, s0: GameState, row: readonly (Thing | null)[]): FoeFight {
  const uids: (CardUid | null)[] = [];
  const pairs: string[] = [];
  const s = edit(
    s0,
    (es, c) => {
      const up = new Set(c.built.map((b) => b.uid as CardUid));
      const free = (Object.keys(es.run.deck).map(Number) as CardUid[]).filter((uid) => !up.has(uid)).sort((a, b) => a - b);
      let at = 0;
      for (const t of row) {
        const uid = t === null ? null : free.shift()!;
        uids.push(uid);
        if (t !== null && uid !== null) {
          const tier = typeof t === "string" ? 1 : (t.tier ?? 1);
          es.run.deck[uid] = { ...es.run.deck[uid]!, card: kindId(kindOf(t)), tier };
          pairs.push(`${uid}@${at}`);
        }
        at += t === null ? 1 : KINDS[kindOf(t)].width;
      }
      const p = es.enc.piles;
      p.window = [];
      p.discard = [];
      p.hand = uids.flatMap((uid) => (uid === null ? [] : [{ uid, paired: false }]));
      p.unseen = free;
    },
    f.game,
  );
  return { ...f, s, payload: pairs.join(","), uids };
}

/** The move a foe's head shows with the row laid, as the page draws it. */
export const headOf = (f: FoeFight, foe = f.foes[0]!, payload = f.payload) => endTurnPlan(f.game, f.s, payload)!.actors.find((a) => (a.uid as number | null) === foe)!.intent;

/** What the page is told of the foes' questions: a foe's entry in the course's view. */
export const stateOfFoe = (s: GameState, uid: number, game: Game = pack) => courseIn(s, game).foes?.[String(uid)];
