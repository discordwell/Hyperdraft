// A fight on the game's own cards at either tier, set up in a line and read in names, against foes of a test's own or in a
// fight of the game's, on Hard. "bull_bar+" is the upgraded card. Every card played and every turn ended is held to what the page said of it
// (`playsAsSaid`, `endsAsSaid`), so a test that reads what happened has read the forecast too.
//
//   const s = scene({ cars: ["brace", "bull_bar+"], foes: [hits(9)] }).end();   // the turn ended, the next one's pass made
//   expect([s.block, s.foes]).toEqual([4, [54]]);
//   scene({ hand: ["cowcatcher"] }).end({ lay: { 1: "cowcatcher" }, lever: "highball" });

import { expect } from "vitest";
import { legalAction, observe, step } from "../../../../packages/core/src/index.ts";
import type { CardUid, Game, GameState } from "../../../../packages/core/src/index.ts";
import { game as pack } from "../../content/index.ts";
import type { CardKey, FightKey, FittingKey } from "../../content/keys.ts";
import type { RiderKey } from "../../content/riders.ts";
import type { Does, FoeRow, Move } from "../../content/foes/rows.ts";
import { drag, hit, move, onCar } from "../../content/foes/rows.ts";
import type { TurnAhead } from "../../mechanics/train/forecast.ts";
import { layAhead, liftAhead, moveAhead, turnAhead } from "../../mechanics/train/forecast.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import type { FoeCar, FoeData, Lever } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { payloadOf } from "../../mechanics/train/payload.ts";
import { endsAsSaid, playsAsSaid } from "./ahead.ts";
import { fightWith } from "./own-cards.ts";
import { gameOfFoes } from "./own-foes.ts";
import { edit, read, trainIn, withRiders } from "./train-fixture.ts";

export type Held = CardKey | `${CardKey}+` | "cinder";
const kindOf = (k: Held): CardKey | "cinder" => k.replace("+", "") as CardKey | "cinder";

/** A foe that does these in turn, again and again. */
export function foe(moves: readonly (readonly Does[])[], hp = 200, data: Partial<FoeData> = {}): FoeRow {
  const [one, ...rest] = moves.map((does, i): Move => move(`Move ${i + 1}`, does.some((d) => "hit" in d) ? "fist" : null, does));
  return { name: "Hand", role: "regular", hp, data: { at: "alongside", ...data }, cycle: [one!, ...rest], apart: 0 };
}
/** A foe that does nothing. */
export const idle = (hp?: number): FoeRow => foe([[drag(0)]], hp);
/** One that hits Daisy each turn, and one that hits a carriage. */
export const hits = (n: number, hp?: number): FoeRow => foe([[hit(n)]], hp);
export const bites = (n: number, car: FoeCar = "rear", hp?: number): FoeRow => foe([[onCar(n, `car:${car}`)]], hp);

export type Setting = {
  readonly hand?: readonly Held[];
  /** The cards coupled, from the front carriage. */
  readonly cars?: readonly Held[];
  /** The top of the draw pile, over ten Braces. */
  readonly draw?: readonly Held[];
  readonly foes?: readonly FoeRow[] | FightKey;
  /** The health the first of them has left. */
  readonly foeHp?: number;
  readonly fittings?: readonly FittingKey[];
  readonly energy?: number;
  readonly health?: number;
  readonly block?: number;
  readonly heat?: number;
  readonly drag?: number;
  readonly flatcars?: number;
  /** The game has the riders' own carriages, and these are aboard, in this order: theirs are the last of the `flatcars` but one, which is Buck's. Against foes of the test's own. */
  readonly riders?: readonly RiderKey[];
  /** With `riders`: whose rule Buck's carriage has. */
  readonly bucks?: RiderKey;
  /** By carriage: the cows aboard, the ends of the turn a fire has left, and which foe stands there. */
  readonly cows?: Readonly<Record<number, number>>;
  readonly alight?: Readonly<Record<number, number>>;
  readonly aboard?: Readonly<Record<number, number>>;
};

export type Scene = {
  readonly s: GameState;
  readonly game: Game;
  /** What the page said of the turn just ended; null before any has. */
  readonly said: TurnAhead | null;
  /** What the page shows of the train. */
  readonly shown: TrainView;
  /** Each foe's health in the order they stood at first, 0 once it has fallen. */
  readonly foes: readonly number[];
  readonly health: number;
  readonly block: number;
  readonly energy: number;
  readonly heat: number;
  readonly cab: number;
  /** The coupled cards from the front, a "+" for an upgraded one, null for an empty carriage between them. */
  readonly train: readonly (string | null)[];
  /** The cows aboard each of those. */
  readonly cows: readonly number[];
  readonly hand: readonly string[];
  readonly discard: readonly string[];
  /** Plays the first card of a kind in the hand, at the foe of this place if it is aimed. */
  readonly play: (card: Held, at?: number) => Scene;
  /** Lays a card of the hand in the turn, takes one back, and moves a coupled carriage: each held to what the page said the turn would come to with it. */
  readonly lay: (card: Held, on: number) => Scene;
  readonly lift: (card: Held) => Scene;
  readonly move: (card: Held, to: number) => Scene;
  /** Ends the turn, laying cards of the hand on carriages by number. */
  readonly end: (o?: { readonly lay?: Readonly<Record<number, Held>>; readonly lever?: Lever }) => Scene;
  readonly change: (o: Pick<Setting, "block" | "heat" | "energy" | "foeHp">) => Scene;
};

/** A fight set so, on its first turn. */
export function scene(o: Setting): Scene {
  const { foes = [idle()] } = o;
  const { hand = [], cars = [], draw = [], riders } = o;
  const game = typeof foes === "string" ? pack : gameOfFoes(Object.fromEntries(foes.map((f, i) => [`own_${i}`, f])), undefined, riders === undefined ? undefined : withRiders());
  const stood = fightWith(game, { hand: hand.map(kindOf), cars: cars.map(kindOf) as CardKey[], draw: draw.map(kindOf), foes: typeof foes === "string" ? foes : "second", energy: o.energy ?? 9, ...(o.fittings === undefined ? {} : { fittings: o.fittings }), ...(riders === undefined ? {} : { run: (r) => ({ ...r, riders, flatcars: o.flatcars ?? r.flatcars, ...(o.bucks === undefined ? {} : { bucks: o.bucks }) }) }) });
  const s = edit(
    stood.s,
    (es, t) => {
      const better = (keys: readonly Held[], uids: readonly CardUid[]): void => keys.forEach((k, i) => void (k.endsWith("+") && Object.assign(es.run.deck[uids[i]!]!, { upgraded: true, tier: 1 })));
      better(hand, stood.hand);
      better(cars, stood.cars);
      better(draw, stood.draw);
      if (o.foeHp !== undefined) es.enc.enemies[0]!.hp = o.foeHp;
      if (o.health !== undefined) es.run.hp = o.health;
      es.enc.player.block = o.block ?? 0;
      t.heat = o.heat ?? 0;
      t.drag = o.drag ?? 0;
      t.flatcars = o.flatcars ?? Math.max(t.flatcars, cars.length + 1);
      const by = (x: Readonly<Record<number, number>> = {}): Record<string, number> => Object.fromEntries(Object.entries(x).map(([f, n]) => [String(stood.cars[Number(f) - 1]), n]));
      Object.assign(t.cows, by(o.cows));
      Object.assign(t.alight, by(o.alight));
      for (const [f, i] of Object.entries(o.aboard ?? {})) t.boarders[f] = es.enc.enemies[i]!.uid as number;
    },
    game,
  );
  return view(game, s, read(s, game).enc.enemies.map((e) => e.uid as number), null);
}

/** The fight once an act in the turn is taken, its end then what the page said with the act only thought of. */
function acted(game: Game, s: GameState, key: string, said: TurnAhead | null): GameState {
  const l = legalAction(game, s, key);
  const r = l === null ? null : step(game, s, l.action);
  if (r === null || !r.ok) throw new Error(`the engine refuses ${key}`);
  if (r.state.screen.screen === "encounter") expect(turnAhead(game, r.state, "")).toEqual(said);
  return r.state;
}

function view(game: Game, s: GameState, room: readonly number[], said: TurnAhead | null): Scene {
  const fight = s.screen.screen === "encounter" ? read(s, game) : null;
  const t = fight === null ? null : trainIn(s, game);
  const named = (uid: number): string => {
    const c = s.run.deck[uid as CardUid];
    return c === undefined ? "gone" : `${(c.card as string).split(".").at(-1)!}${c.tier > 0 ? "+" : ""}`;
  };
  const last = t === null ? 0 : Math.max(0, ...Object.keys(t.cars).map(Number));
  const cars = Array.from({ length: last }, (_, i) => t!.cars[String(i + 1)] ?? null);
  const inHand = (k: Held): number => {
    const at = fight!.enc.piles.hand.find((h) => named(h.uid) === k || (k === "cinder" && named(h.uid).includes("cinder")));
    if (at === undefined) throw new Error(`no ${k} in the hand: ${fight!.enc.piles.hand.map((h) => named(h.uid)).join(", ")}`);
    return at.uid;
  };
  return {
    s,
    game,
    said,
    get shown() {
      return (observe(game, s).screen as unknown as { readonly mech: Readonly<Record<typeof TRAIN, TrainView>> }).mech[TRAIN];
    },
    foes: room.map((uid) => fight?.enc.enemies.find((e) => (e.uid as number) === uid)?.hp ?? 0),
    health: s.run.hp,
    block: fight?.enc.player.block ?? 0,
    energy: fight?.enc.player.energy ?? 0,
    heat: t?.heat ?? 0,
    cab: t?.cab ?? 0,
    train: cars.map((uid) => (uid === null ? null : named(uid))),
    cows: cars.map((uid) => (uid === null ? 0 : (t!.cows[String(uid)] ?? 0))),
    hand: (fight?.enc.piles.hand ?? []).map((h) => named(h.uid)),
    discard: (fight?.enc.piles.discard ?? []).map(named),
    play: (k, at = 0) => {
      const uid = inHand(k);
      const aimed = `play:${uid}:e${room[at]}`;
      return view(game, playsAsSaid(game, s, legalAction(game, s, aimed) === null ? `play:${uid}` : aimed), room, said);
    },
    lay: (k, on) => {
      const card = inHand(k);
      return view(game, acted(game, s, `mech:train:lay:${card}@${on}`, layAhead(game, s, { card, flatcar: on }, "")), room, said);
    },
    lift: (k) => {
      const card = t?.laid.find((l) => named(l.card) === k)?.card;
      if (card === undefined) throw new Error(`no ${k} is laid`);
      return view(game, acted(game, s, `mech:train:lift:${card}`, liftAhead(game, s, card, "")), room, said);
    },
    move: (k, to) => {
      const card = Object.values(t?.cars ?? {}).find((uid) => named(uid) === k);
      if (card === undefined) throw new Error(`no ${k} on the train`);
      return view(game, acted(game, s, `mech:train:move:${card}@${to}`, moveAhead(game, s, { card, flatcar: to }, "")), room, said);
    },
    end: ({ lay = {}, lever = "end" } = {}) => {
      const r = endsAsSaid(game, s, payloadOf({ lays: Object.entries(lay).map(([f, k]) => ({ card: inHand(k), flatcar: Number(f) })), lever }));
      return view(game, r.state, room, r.said);
    },
    change: (c) =>
      view(
        game,
        edit(
          s,
          (es, x) => {
            if (c.block !== undefined) es.enc.player.block = c.block;
            if (c.energy !== undefined) es.enc.player.energy = c.energy;
            if (c.heat !== undefined) x.heat = c.heat;
            if (c.foeHp !== undefined) es.enc.enemies[0]!.hp = c.foeHp;
          },
          game,
        ),
        room,
        said,
      ),
  };
}
