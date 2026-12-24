// The fittings, the game's relics: each a row of content/fittings.ts. What each says and how rare it is; each doing what it
// says in a real fight or on the road, beside the same fight without it, with every turn held to what the page said of it
// (helpers/ahead.ts); how a run is given them; and what they are worth to the sim's players. The words they are made of are
// tested one by one in test/family/.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { deckCards, legalAction, observe, relicPool, relicText } from "../../../packages/core/src/index.ts";
import { scoreRunActions } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { FITTINGS } from "../content/fittings.ts";
import { FLAGGED, RATTLED } from "../content/foes.ts";
import type { FoeRow } from "../content/foes/rows.ts";
import { drag, hit, move, onCar, word } from "../content/foes/rows.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { BUILDS, FITTING_KEYS, card, fitting } from "../content/keys.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { relicWords } from "../mechanics/train/words.ts";
import { fittingWorth } from "../mechanics/train/worth.ts";
import { fightTrain, take, winFight } from "./helpers/chart-walk.ts";
import { endsAsSaid, playsAsSaid } from "./helpers/ahead.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import type { Sides, Stands, Stood } from "./helpers/own-cards.ts";
import { fightWith, gameWith } from "./helpers/own-cards.ts";
import { between, choose, inFight, standing, wayOf } from "./helpers/road-stops.ts";
import { act, edit, fightOf, fixture, read, trainIn } from "./helpers/train-fixture.ts";

// ---- a fight with the fitting and the same one without --------------------------------------------------------------

/** Cards whose sides a test reads at a glance. Every other kind is the game's own. */
const OWN: Readonly<Partial<Record<CardKey, Sides>>> = {
  headbutt: { cost: 1, played: [{ do: "hit", n: 6 }], coupled: [{ do: "hit", n: 2 }] },
  brace: { cost: 1, played: [{ do: "block", n: 5 }], coupled: [{ do: "block", n: 2 }] },
  coal_shovel: { cost: 1, coupled: [{ do: "heat", n: 3 }] },
  steam_hammer: { cost: 1, coupled: [{ do: "spend", n: 6, then: [{ do: "hit", n: 10 }] }] },
  rivet_gun: { cost: 0, played: [{ do: "activate", who: "front", times: 4 }] },
  salvage_crew: { cost: 0, played: [{ do: "draw", n: 1 }] },
  buckshot: { cost: 0, played: [{ do: "destroy", who: "all" }] },
  ash_hopper: { cost: 0, played: [{ do: "highball" }] },
};
const IDLE = [drag(0)];
/** A foe that makes these moves in turn, with 200 health. */
const foe = (...moves: readonly (readonly ReturnType<typeof hit>[])[]): FoeRow => {
  const [one, ...rest] = moves.map((does, i) => move(`Move ${i + 1}`, "fist", does));
  return { name: "Hand", role: "regular", hp: 200, data: { at: "alongside" }, cycle: [one!, ...rest], apart: 0 };
};

type Side = Stood & { readonly game: Game };
type Bench = Omit<Stands, "fittings" | "foes" | "hand"> & { readonly hand?: Stands["hand"]; readonly foe?: FoeRow; readonly heat?: number; readonly block?: number; readonly hp?: number; readonly alight?: number };
/** A fight on its first turn: these cards, this foe (idle where it is not said), and the fitting or none. */
function fight(k: FittingKey | null, o: Bench): Side {
  const game = gameOfFoes({ own: o.foe ?? foe(IDLE) }, ["own"], gameWith(OWN));
  const stood = fightWith(game, { hand: [], energy: 5, ...o, foes: "second", ...(k === null ? {} : { fittings: [k] }) });
  const s = edit(stood.s, (es, t) => {
    if (o.heat !== undefined) t.heat = o.heat;
    if (o.block !== undefined) es.enc.player.block = o.block;
    if (o.hp !== undefined) es.run.hp = o.hp;
    if (o.alight !== undefined) for (const uid of stood.cars) t.alight[String(uid)] = o.alight;
  }, game);
  return { ...stood, s, game };
}
/** What a reading gives with the fitting, and without it. */
const beside = <T,>(k: FittingKey, o: Bench, reads: (f: Side) => T): [with_: T, without: T] => [reads(fight(k, o)), reads(fight(null, o))];

const ends = (f: Side, payload = "", s: GameState = f.s): GameState => endsAsSaid(f.game, s, payload).state;
const plays = (f: Side, i: number, s: GameState = f.s): GameState => {
  const uid = f.hand[i]!;
  const aimed = `play:${uid}:e${read(s, f.game).enc.enemies[0]!.uid}`;
  return playsAsSaid(f.game, s, legalAction(f.game, s, aimed) === null ? `play:${uid}` : aimed);
};
const may = (f: Side, key: string, s: GameState = f.s): boolean => legalAction(f.game, s, key) !== null;
const enc = (f: Side, s: GameState) => read(s, f.game).enc;
const foeHp = (f: Side, s: GameState): number => enc(f, s).enemies[0]?.hp ?? 0;
const energy = (f: Side, s: GameState): number => enc(f, s).player.energy;
const block = (f: Side, s: GameState): number => enc(f, s).player.block;
const handOf = (f: Side, s: GameState): string[] => enc(f, s).piles.hand.map((h) => s.run.deck[h.uid]!.card as string);
const train = (f: Side, s: GameState) => trainIn(s, f.game);
/** The train as the page is shown it. */
const trainSeen = (f: Side, s: GameState): TrainView => (observe(f.game, s).screen as unknown as { mech: { train: TrainView } }).mech.train;
/** The kinds on the train, by carriage. */
const riding = (f: Side, s: GameState): string[] => Object.entries(train(f, s).cars).map(([n, uid]) => `${n}:${s.run.deck[uid as never]!["card"]}`);

/** A fight as it starts, its hand dealt and nothing moved. */
const dealt = (k: FittingKey | null, o: Parameters<typeof fightOf>[2] = {}): GameState => fightOf("first", Array.from({ length: 14 }, (): CardKey => "brace"), k === null ? o : { ...o, fittings: [k] });
const opens = <T,>(k: FittingKey, reads: (s: GameState) => T): [with_: T, without: T] => [reads(dealt(k)), reads(dealt(null))];
const first = (s: GameState) => read(s, fixture).enc;
/** Turns ended with nothing done, each held to what was said: the state after each. */
const idly = (s: GameState, turns: number): GameState[] => {
  const all = [s];
  for (let i = 0; i < turns; i++) all.push(endsAsSaid(fixture, all.at(-1)!).state);
  return all;
};

// ---- each does what it says ------------------------------------------------------------------------------------------

const DOES: Readonly<Record<FittingKey, () => void>> = {
  big_stack: () => {
    expect(beside("big_stack", { cars: ["coal_shovel", "coal_shovel"] }, (f) => train(f, ends(f)).heat)).toEqual([7, 6]);
    expect(beside("big_stack", { hp: 50, foe: foe([hit(9), hit(9)]) }, (f) => ends(f).run.hp), "the first hit of a turn alone").toEqual([50 - 8 - 9, 50 - 9 - 9]);
  },
  brass_boiler: () => {
    expect(beside("brass_boiler", { hand: ["runaway_boiler"], heat: 10, hp: 50 }, (f) => ends(f, "", plays(f, 0)).run.hp)).toEqual([48, 46]);
    expect(opens("brass_boiler", (s) => idly(s, 5).map((x) => first(x).player.energy)), "every third turn").toEqual([[3, 3, 4, 3, 3, 4], [3, 3, 3, 3, 3, 3]]);
  },
  pressure_gauge: () => {
    expect(beside("pressure_gauge", { cars: ["headbutt", "brace", "coal_shovel"] }, (f) => energy(f, ends(f)))).toEqual([4, 3]);
    expect(beside("pressure_gauge", { cars: ["headbutt", "brace", "headbutt"] }, (f) => energy(f, ends(f))), "two colours").toEqual([3, 3]);
    expect(beside("pressure_gauge", { cars: ["headbutt", "headbutt", "coal_shovel"] }, (f) => block(f, ends(f))), "a Block for two colours").toEqual([1, 0]);
    // The turn's own pass, on a train still empty, was the one that gave the Block.
    expect(beside("pressure_gauge", { cars: ["headbutt", "brace", "coal_shovel"], hand: ["ash_hopper", "ash_hopper"] }, (f) => [energy(f, plays(f, 1, plays(f, 0))), block(f, plays(f, 1, plays(f, 0)))]), "once a turn, whatever its passes").toEqual([[6, 4], [5, 4]]);
  },
  spark_arrestor: () => {
    expect(beside("spark_arrestor", { cars: ["headbutt", "headbutt", "headbutt"] }, (f) => endsAsSaid(f.game, f.s, ":hb").said.cinders.n)).toEqual([2, 3]);
    expect(beside("spark_arrestor", { hand: ["salvage_crew", "salvage_crew"] }, (f) => foeHp(f, plays(f, 1, plays(f, 0)))), "the first card alone").toEqual([197, 200]);
  },
  asbestos_gloves: () => {
    expect(opens("asbestos_gloves", (s) => first(s).piles.hand.map((h) => s.run.deck[h.uid]!.card as string).filter((c) => c === "cinder").length)).toEqual([1, 0]);
    expect(beside("asbestos_gloves", { hand: ["cinder"], energy: 0 }, (f) => may(f, `play:${f.hand[0]}`) || may(f, `play:${f.hand[0]}:e${enc(f, f.s).enemies[0]!.uid}`))).toEqual([true, false]);
    const f = fight("asbestos_gloves", { hand: ["cinder"], energy: 0 });
    expect([foeHp(f, plays(f, 0)), handOf(f, plays(f, 0))]).toEqual([196, []]);
  },
  coal_scuttle: () => {
    expect(beside("coal_scuttle", { energy: 2 }, (f) => foeHp(f, ends(f))), "2, and 2 for each energy left").toEqual([194, 200]);
    expect(beside("coal_scuttle", { energy: 0 }, (f) => foeHp(f, ends(f))), "nothing left, and still 2").toEqual([198, 200]);
    expect(beside("coal_scuttle", { energy: 2 }, (f) => foeHp(f, ends(f, ":hb"))), "the lever takes the one it costs").toEqual([196, 200]);
  },
  loose_screw: () => expect(beside("loose_screw", { cars: ["headbutt"], hand: ["rivet_gun"] }, (f) => foeHp(f, plays(f, 0)))).toEqual([200 - 4 * 2 - 3, 200 - 4 * 2]),
  dinner_triangle: () => {
    expect(opens("dinner_triangle", (s) => first(s).piles.hand.length)).toEqual([8, 5]);
    expect(opens("dinner_triangle", (s) => first(idly(s, 1)[1]!).piles.hand.length)).toEqual([5, 5]);
  },
  fire_bucket: () => {
    expect(beside("fire_bucket", { cars: ["headbutt", "headbutt", "headbutt"], alight: 1 }, (f) => riding(f, ends(f)).length)).toEqual([2, 0]);
    // A quarter less, for the first turn alone.
    expect(opens("fire_bucket", (s) => first(s).enemies.every((e) => e.statuses[RATTLED] === 1))).toEqual([true, false]);
  },
  nose_ring: () => expect(opens("nose_ring", (s) => first(s).player.block)).toEqual([8, 0]),
  crash_helmet: () => expect(beside("crash_helmet", { cars: ["headbutt", "headbutt"], hand: ["buckshot"] }, (f) => block(f, plays(f, 0)))).toEqual([8, 0]),
  salt_lick: () => expect(beside("salt_lick", { hand: ["headbutt"] }, (f) => train(f, ends(f, `${f.hand[0]}@1`)).cows[String(f.hand[0])] ?? 0)).toEqual([2, 0]),
  sand_dome: () => {
    // The fixture's gang lays 1 Drag on every second turn.
    const drags = (k: FittingKey | null): number[] => idly(dealt(k), 6).map((s) => trainIn(s).drag);
    expect([drags("sand_dome"), drags(null)]).toEqual([[0, 0, 0, 0, 0, 0, 1], [0, 0, 1, 1, 2, 2, 3]]);
    // The first card of a fight activates once more as it couples; a second one does not.
    const o: Bench = { hand: ["headbutt", "headbutt"] };
    expect(beside("sand_dome", o, (f) => foeHp(f, ends(f, `${f.hand[0]}@1`)))).toEqual([194, 196]);
    expect(beside("sand_dome", o, (f) => foeHp(f, ends(f, `${f.hand[0]}@1,${f.hand[1]}@2`)))).toEqual([190, 192]);
  },
  hay_bale: () => {
    const healed = (fittings: FittingKey[]): number => {
      const s = inFight(between({ hp: 30, fittings }), "a1_gate");
      return winFight(s).state.run.hp;
    };
    expect(healed(["hay_bale"]) - healed([])).toBe(4);
  },
  turnstile: () => {
    const boards = foe([word("board:rear")], IDLE);
    expect(beside("turnstile", { cars: ["brace"], foe: boards }, (f) => [foeHp(f, ends(f)), Object.keys(train(f, ends(f)).boarders)])).toEqual([[188, []], [200, ["1"]]]);
    const f = fight("turnstile", { cars: ["brace"], foe: boards });
    const again = ends(f, "", ends(f, "", ends(f)));
    expect([foeHp(f, again), Object.keys(train(f, again).boarders)], "the next one stays").toEqual([188, ["1"]]);
  },
  ticket_roll: () => {
    const offered = (fittings: FittingKey[]): number => observe(pack, winFight(inFight(between({ fittings }), "a1_gate")).state).legal.filter((l) => l.action.t === "takeCard").length;
    expect([offered(["ticket_roll"]), offered([])]).toEqual([4, 3]);
  },
  cab_lantern: () => {
    expect(opens("cab_lantern", (s) => first(s).player.energy)).toEqual([4, 3]);
    expect(opens("cab_lantern", (s) => first(idly(s, 1)[1]!).player.energy)).toEqual([3, 3]);
  },
  brass_bell: () => expect(beside("brass_bell", { cars: ["headbutt", "coal_shovel"] }, (f) => [foeHp(f, ends(f)), train(f, ends(f)).heat])).toEqual([[196, 3], [198, 3]]),
  breakfast_shovel: () => {
    expect(beside("breakfast_shovel", { cars: ["headbutt"] }, (f) => [train(f, ends(f)).heat, train(f, ends(f, ":hb")).heat]), "a Heat a pass, the first turn's with them, which finds no carriage").toEqual([[2, 3], [0, 0]]);
    const healed = (heat: number): number => {
      const [w, o] = (["breakfast_shovel", null] as const).map((k) => {
        const s = inFight(between({ hp: 30, fittings: k === null ? [] : [k] }), "a1_gate");
        return winFight(edit(s, (_es, t) => void (t.heat = heat), pack)).state.run.hp;
      });
      return w! - o!;
    };
    expect([healed(5), healed(0)]).toEqual([5, 0]);
  },
  knuckle_coupler: () => {
    // The first burns up as the turn ends, and its card costs nothing to lay on the next: the Brace beside it does.
    const lays = (f: Side): [number, number] => {
      const s = ends(f, "", edit(f.s, (_es, t) => void (t.alight = { [String(f.cars[0])]: 1 }), f.game));
      const left = (uid: number): number => energy(f, s) - energy(f, act(s, `mech:train:lay:${uid}@1`, f.game).state);
      return [left(f.cars[0]!), left(enc(f, s).piles.hand.at(-1)!.uid)];
    };
    expect(beside("knuckle_coupler", { cars: ["headbutt", "headbutt"] }, lays)).toEqual([[0, 1], [1, 1]]);
  },
  swing_coupling: () => {
    const o: Bench = { cars: ["headbutt"], hand: ["brace"] };
    expect(beside("swing_coupling", o, (f) => may(f, `endTurn:${f.hand[0]}@1`))).toEqual([true, false]);
    const f = fight("swing_coupling", o);
    const s = act(f.s, `mech:train:lay:${f.hand[0]}@1`, f.game).state;
    expect([riding(f, s), handOf(f, s), energy(f, s)]).toEqual([["1:brace"], ["headbutt"], 4]);
    expect(beside("swing_coupling", { hand: ["brace", "brace"] }, (x) => foeHp(x, ends(x, `${x.hand[0]}@1,${x.hand[1]}@2`))), "1 damage a card coupled").toEqual([198, 200]);
  },
  flying_switch: () => {
    const o: Bench = { hand: ["headbutt", "headbutt"], energy: 1 };
    const both = (f: Side): string => `endTurn:${f.hand[0]}@1,${f.hand[1]}@2`;
    expect(beside("flying_switch", o, (f) => [train(f, f.s).flatcars, may(f, both(f))])).toEqual([[2, true], [3, false]]);
    expect(beside("flying_switch", { ...o, energy: 0 }, (f) => [may(f, `endTurn:${f.hand[0]}@1`), may(f, both(f))]), "the first alone costs nothing").toEqual([[true, false], [false, false]]);
  },
  bigger_whistle: () => {
    expect(beside("bigger_whistle", { cars: ["headbutt"], energy: 0 }, (f) => may(f, "endTurn::hb"))).toEqual([true, false]);
    const o: Bench = { cars: ["headbutt"], hp: 50, foe: foe([hit(8)]) };
    expect(beside("bigger_whistle", o, (f) => [ends(f, ":hb").run.hp, ends(f).run.hp]), "Rattled by the turn's second pass, a foe deals a quarter less").toEqual([[44, 42], [42, 42]]);
  },
  ash_pan: () => {
    expect(beside("ash_pan", { hand: ["cinder"] }, (f) => train(f, ends(f, `${f.hand[0]}@1`)).heat)).toEqual([2, 0]);
    expect(opens("ash_pan", (s) => idly(s, 5).map((x) => first(x).enemies.every((e) => e.statuses[FLAGGED] === 1))), "every third turn").toEqual([[false, false, true, false, false, true], Array(6).fill(false)]);
  },
  calf_bell: () => {
    expect(beside("calf_bell", { cars: ["coal_shovel", "headbutt"] }, (f) => [foeHp(f, ends(f)), train(f, ends(f)).heat])).toEqual([[196, 3], [198, 3]]);
    expect(beside("calf_bell", { cars: ["headbutt"] }, (f) => foeHp(f, ends(f))), "a carriage that is the front one too").toEqual([198, 198]);
  },
  steam_dome: () => {
    const gained = (heat: number): number => {
      const [w, o] = beside("steam_dome", { cars: ["steam_hammer"], heat }, (f) => energy(f, ends(f)));
      return w - o;
    };
    expect([gained(6), gained(5)]).toEqual([1, 0]);
    const hand: CardKey[] = Array.from({ length: 6 }, () => "salvage_crew");
    const played = (n: number) => beside("steam_dome", { hand }, (f) => energy(f, Array.from({ length: n }).reduce<GameState>((s, _x, i) => plays(f, i, s), f.s)));
    expect([played(3), played(4)], "the fourth card played").toEqual([[5, 5], [6, 5]]);
  },
  time_clock: () => {
    // Each Rivet Gun activates the front carriage four times: the first of a turn is no repeat.
    const o: Bench = { cars: ["headbutt"], hand: ["rivet_gun", "rivet_gun", "rivet_gun"] };
    expect(beside("time_clock", o, (f) => energy(f, plays(f, 0))), "three repeats").toEqual([5, 5]);
    expect(beside("time_clock", o, (f) => energy(f, plays(f, 2, plays(f, 1, plays(f, 0))))), "eleven").toEqual([6, 5]);
    const f = fight("time_clock", { cars: ["headbutt", "headbutt"] });
    const turns = [f.s];
    for (let i = 0; i < 5; i++) turns.push(ends(f, "", turns.at(-1)!));
    expect(turns.map((s) => foeHp(f, s)), "the whole train again as the fourth turn ends").toEqual([200, 196, 192, 188, 180, 176]);
  },
  clinkers_cap: () => {
    expect(beside("clinkers_cap", { hand: ["salvage_crew"], draw: ["cinder", "headbutt"] }, (f) => handOf(f, plays(f, 0)).length)).toEqual([2, 1]);
    expect(beside("clinkers_cap", { hand: ["ram", "ram", "ram"], energy: 9 }, (f) => train(f, ends(f, `${f.hand[0]}@1,${f.hand[1]}@2,${f.hand[2]}@3`)).fight.tuned.length), "the first two cards coupled alone").toEqual([2, 0]);
  },
  shock_absorber: () => {
    expect(beside("shock_absorber", { block: 12 }, (f) => block(f, ends(f)))).toEqual([8, 0]);
    expect(beside("shock_absorber", { block: 5 }, (f) => block(f, ends(f)))).toEqual([5, 0]);
  },
  horn_caps: () => {
    expect(beside("horn_caps", { block: 9, foe: foe([hit(9)]) }, (f) => foeHp(f, ends(f)))).toEqual([195, 200]);
    expect(beside("horn_caps", { block: 8, foe: foe([hit(9)]) }, (f) => foeHp(f, ends(f))), "a hit that gets through").toEqual([200, 200]);
  },
  salvage_hook: () => {
    expect(beside("salvage_hook", { cars: ["headbutt", "brace"], hand: ["buckshot"] }, (f) => handOf(f, plays(f, 0)).length)).toEqual([1, 0]);
    expect(opens("salvage_hook", (s) => idly(s, 2).map((x) => Object.keys(trainIn(x).cars).length)), "a card out of the discard pile on the second turn").toEqual([[0, 1, 1], [0, 0, 0]]);
  },
  iron_couplings: () => {
    expect(beside("iron_couplings", { hand: ["headbutt", "headbutt"], hp: 50, foe: foe([hit(9)]) }, (f) => ends(f, `${f.hand[0]}@1,${f.hand[1]}@2`).run.hp), "a Block a card coupled").toEqual([43, 41]);
    expect(beside("iron_couplings", { cars: ["brace"], hp: 50, foe: foe([onCar(18, "car:rear")]) }, (f) => ends(f).run.hp)).toEqual([50, 42]);
  },
  old_flatcar: () => expect(opens("old_flatcar", (s) => trainIn(s).flatcars)).toEqual([4, 3]),
  cow_magnet: () => {
    const paid = (fittings: FittingKey[]): number => winFight(inFight(between({ fittings }), "a1_gate")).state.run.gold;
    expect(paid(["cow_magnet"]) - paid([])).toBe(3);
  },
  grease_gun: () => {
    const better = (fittings: FittingKey[]): number => deckCards(take(standing("water", { fittings, hp: 40 }), "offDuty:rest").state.run).filter((c) => c.tier > 0).length;
    expect([better(["grease_gun"]), better([])]).toEqual([1, 0]);
  },
  superheater: () => {
    const o: Bench = { cars: ["headbutt", "headbutt"], heat: 3 };
    expect(beside("superheater", o, (f) => [foeHp(f, ends(f)), train(f, ends(f)).heat]), "2 Heat of its own, and 5 are enough").toEqual([[200 - 2 * 5, 0], [200 - 2 * 2, 3]]);
    expect(beside("superheater", { ...o, heat: 2 }, (f) => [foeHp(f, ends(f)), train(f, ends(f)).heat]), "a pass that finds 4").toEqual([[196, 4], [196, 2]]);
  },
  mailbag: () => expect(opens("mailbag", (s) => idly(s, 2).map((x) => first(x).piles.hand.length))).toEqual([[6, 6, 6], [5, 5, 5]]),
  fireproof_paint: () => {
    expect(beside("fireproof_paint", { cars: ["headbutt", "brace"], alight: 1 }, (f) => riding(f, ends(f)))).toEqual([["1:headbutt"], []]);
    const lit = beside("fireproof_paint", { cars: ["headbutt", "brace"] }, (f) => {
      const turns = [f.s];
      for (let i = 0; i < 3; i++) turns.push(ends(f, "", turns.at(-1)!));
      return turns.map((s) => [Object.keys(train(f, s).alight).length, foeHp(f, s)]);
    });
    // Alight from the second turn on, it activates twice a pass until the fire is out.
    expect(lit).toEqual([[[0, 200], [1, 196], [1, 192], [0, 190]], [[0, 200], [0, 198], [0, 196], [0, 194]]]);
    // Regression (a player's run, 2026-12-23): the front carriage wore the same "this turn" as those that burn up.
    expect(beside("fireproof_paint", { cars: ["headbutt", "brace"], alight: 1 }, (f) => trainSeen(f, f.s).flatcars.slice(0, 2).map((c) => c.goesOut))).toEqual([[true, false], [false, false]]);
  },
  open_gate: () => expect(beside("open_gate", { cars: ["brace", "headbutt"] }, (f) => train(f, ends(f, "", ends(f))).cows[String(f.cars[1])] ?? 0)).toEqual([2, 0]),
  fourth_stomach: () => {
    const o: Bench = { hp: 3, foe: foe([hit(9)]) };
    expect(beside("fourth_stomach", o, (f) => endsAsSaid(f.game, f.s).state.run.hp)).toEqual([25, 0]);
    const f = fight("fourth_stomach", o);
    const saved = edit(ends(f), (es) => void (es.run.hp = 3), f.game);
    expect(endsAsSaid(f.game, saved).state.screen, "once a run").toMatchObject({ screen: "over" });
    // Regression (random trains, 2026-12-22): a Cinder burned in the hand took her last health, and the turn threw: the
    // core read what kept her up as the Cinders' module writing the train's state.
    expect(beside("fourth_stomach", { hp: 1, hand: ["cinder"] }, (f) => ends(f).run.hp)).toEqual([25, 0]);
  },
  first_class_berth: () => {
    const s = between({ fittings: ["first_class_berth"] });
    const uid = Object.values(s.run.deck).find((c) => c!.card === card("cowhand"))!.uid;
    const set = take(take(s, `mech:train:berth:${uid}`).state, `mech:train:berth_2:${uid}`).state;
    for (const at of ["a1_gate", "a1_rustlers"] as const) expect(fightTrain(inFight(set, at)).cars).toEqual({ "2": uid });
    expect(read(inFight(set, "a1_gate"), pack).enc.piles.hand, "beside a whole first hand").toHaveLength(5);
  },
  long_siding: () => {
    const game = gameOfFoes({ own: foe([onCar(9, "car:rear")]) }, ["own"]);
    const snapped = (o: Parameters<typeof fightOf>[2]) => {
      const s = fightOf("second", ["headbutt", "brace"], { game, hp: 50, ...o });
      const after = endsAsSaid(game, s).state;
      return [s, after].map((x) => [Object.keys(trainIn(x, game).cars), x.run.hp]);
    };
    expect(snapped({ fittings: ["long_siding"] })).toEqual([[["4", "5"], 50], [["4"], 50]]);
    expect(beside("long_siding", { cars: ["headbutt", "headbutt"], hand: ["buckshot"] }, (f) => foeHp(f, plays(f, 0))), "a carriage lost hits every foe").toEqual([200 - 2 * 4, 200]);
    expect(snapped({})).toEqual([[[], 50], [[], 41]]);
  },
  straight_through_firebox: () => expect(opens("straight_through_firebox", (s) => idly(s, 1).map((x) => [first(x).player.energy, first(x).piles.hand.length]))).toEqual([[[4, 6], [4, 6]], [[3, 5], [3, 5]]]),
  company_time: () => {
    expect(opens("company_time", (s) => idly(s, 1).map((x) => first(x).player.energy))).toEqual([[4, 4], [3, 3]]);
    const mayRest = (fittings: FittingKey[]): boolean => legalAction(pack, standing("water", { fittings, hp: 40 }), "offDuty:rest") !== null;
    expect([mayRest(["company_time"]), mayRest([])]).toEqual([false, true]);
  },
  gravity_yard: () => {
    const o: Parameters<typeof fightOf>[2] = { run: (r) => ({ ...r, flatcars: 6 }) };
    const s = dealt("gravity_yard", o);
    const hand = first(s).piles.hand.map((h) => h.uid);
    expect([trainIn(s).flatcars, trainIn(dealt(null, o)).flatcars]).toEqual([5, 6]);
    const broke = edit(s, (es) => void (es.enc.player.energy = 0));
    expect(Object.keys(trainIn(endsAsSaid(fixture, broke, `${hand[0]}@1,${hand[1]}@2,${hand[2]}@3`).state).cars)).toHaveLength(3);
  },
  devils_own_coal: () => {
    expect(opens("devils_own_coal", (s) => idly(s, 2).map((x) => trainIn(x).heat))).toEqual([[4, 8, 16], [0, 0, 0]]);
    expect(beside("devils_own_coal", { heat: 45, hp: 50 }, (f) => [ends(f).run.hp, foeHp(f, ends(f))])).toEqual([[48, 200 - 9], [50, 200]]);
  },
  express_ticket: () => {
    expect(opens("express_ticket", (s) => idly(s, 4).map((x) => first(x).piles.hand.length))).toEqual([[6, 5, 5, 4, 4], [5, 5, 5, 5, 5]]);
    const s = edit(dealt("express_ticket"), (es) => void (es.enc.player.energy = 0));
    const hand = first(s).piles.hand.map((h) => h.uid);
    const next = endsAsSaid(fixture, s, `${hand[0]}@1,${hand[1]}@2`).state;
    expect(Object.keys(trainIn(next).cars)).toHaveLength(2);
    const later = edit(next, (es) => void (es.enc.player.energy = 0));
    expect(legalAction(fixture, later, `endTurn:${first(later).piles.hand[0]!.uid}@3`), "only on the first turn").toBeNull();
  },
  herd_bull: () => {
    const cow = (k: FittingKey | null): number => {
      const f = fight(k, { cars: ["headbutt"] });
      return foeHp(f, ends(f, "", edit(f.s, (_es, t) => void (t.cows[String(f.cars[0])] = 2), f.game)));
    };
    expect([cow("herd_bull"), cow(null)]).toEqual([200 - 2 - 4, 200 - 2 - 2]);
    expect(opens("herd_bull", (s) => trainIn(s).cab)).toEqual([1, 0]);
    // Regression: the carriage's tooltip said "2 more" with a Herd Bull too, the cows aboard and not what they count for.
    const says = (k: FittingKey | null): number => {
      const f = fight(k, { cars: ["headbutt"] });
      const s = edit(f.s, (_es, t) => void (t.cows[String(f.cars[0])] = 2), f.game);
      return trainSeen(f, s).flatcars[0]!.herd;
    };
    expect([says("herd_bull"), says(null)]).toEqual([4, 2]);
    expect(beside("herd_bull", { cars: ["headbutt"], energy: 9 }, (f) => [may(f, "endTurn::wo"), may(f, "endTurn::hb")])).toEqual([[false, true], [true, true]]);
  },
};

describe("each fitting does what it says, beside the same fight without it", () => {
  for (const k of FITTING_KEYS) it(`${FITTINGS[k].name}: ${relicWords(pack, pack.content.relics[fitting(k)]!)}`, () => DOES[k]());
});

// ---- the rows ---------------------------------------------------------------------------------------------------------

describe("the fittings", () => {
  const c = pack.content;
  const of = (rarity: string): FittingKey[] => FITTING_KEYS.filter((k) => FITTINGS[k].rarity === rarity);

  it("are the rows' and no other, each with its name, its rarity, the train's words and no passives", () => {
    expect(Object.keys(c.relics).sort()).toEqual(FITTING_KEYS.map(fitting).sort());
    for (const k of FITTING_KEYS) {
      const r = c.relics[fitting(k)]!;
      expect([k, r.name, r.rarity, relicText({ game: pack, combat: null }, r), r.passives]).toEqual([k, FITTINGS[k].name, FITTINGS[k].rarity, relicWords(pack, r), { triggers: [], statics: [] }]);
    }
  });

  it("are 48: 18 common, 17 uncommon, 5 rare and a boss's 8", () => {
    expect(["common", "uncommon", "rare", "boss"].map((r) => of(r).length)).toEqual([18, 17, 5, 8]);
  });
});

// ---- how a run is given them --------------------------------------------------------------------------------------------

describe("a run is given fittings", () => {
  /** The fittings the page after a won fight offers. */
  const offered = (fight: Parameters<typeof inFight>[1], x: Parameters<typeof between>[0] = {}): FittingKey[] =>
    observe(pack, winFight(inFight(between(x), fight)).state).legal.flatMap((l) => (l.action.t === "takeRelic" ? [l.action.relic as string as FittingKey] : []));
  const rarities = (keys: readonly FittingKey[]): string[] => [...new Set(keys.map((k) => FITTINGS[k].rarity))].sort();
  const SEEDS = Array.from({ length: 24 }, (_, i) => i + 1);

  it("one of two after a hard fight, none of them a boss's", () => {
    const all = SEEDS.map((n) => offered("a1_inspector", { seed: n }));
    expect(new Set(all.map((x) => x.length))).toEqual(new Set([2]));
    expect(rarities(all.flat())).toEqual(["common", "rare", "uncommon"]);
  });

  it("one of three at the bosses of Acts 1 and 2, every one a boss's own, the First-Class Berth among them", () => {
    const all = SEEDS.flatMap((n) => [offered("a1_hangman", { seed: n }), offered("a2_town", { seed: n, act: 2 })]);
    expect(new Set(all.map((x) => new Set(x).size))).toEqual(new Set([3]));
    expect(rarities(all.flat())).toEqual(["boss"]);
    expect([...new Set(all.flat())].sort()).toEqual(FITTING_KEYS.filter((k) => FITTINGS[k].rarity === "boss").sort());
  });

  it("three for sale in a shop, none of them a boss's: a common one for 20, and two at their rarity's price", () => {
    const all = SEEDS.map((n) => {
      const { screen } = observe(pack, standing("shop", { seed: n }));
      return screen.view === "fence" ? screen.relics.map((r) => ({ key: r.relic as string as FittingKey, price: r.price })) : [];
    });
    expect(new Set(all.map((x) => x.length))).toEqual(new Set([3]));
    expect(rarities(all.flat().map((r) => r.key))).toEqual(["common", "rare", "uncommon"]);
    const price: Readonly<Record<string, number>> = { common: 30, uncommon: 44, rare: 56 };
    for (const [cheap, ...others] of all) {
      expect([FITTINGS[cheap!.key].rarity, cheap!.price]).toEqual(["common", 20]);
      for (const r of others) expect([r.key, r.price]).toEqual([r.key, price[FITTINGS[r.key].rarity]]);
    }
  });

  it("a rider's help holds beside a fitting that says the same, and nobody sells it", () => {
    const s = inFight(between({ fittings: ["salt_lick", "nose_ring"], train: { riders: ["top_pen", "cow_on_the_line"] } }), "a1_gate");
    expect([fightTrain(s).cab, read(s, pack).enc.player.block]).toEqual([2 + 2, 8 + 5]);
    expect(Object.keys(pack.content.relics)).not.toEqual(expect.arrayContaining(["top_pen"]));
  });

  it("the Auction gives a rare one's price for a boss's, which no shop sells", () => {
    const at = choose(standing("unknown", { act: 3, stands: "a3-auction", fittings: ["herd_bull"] }), "sell").state;
    expect(wayOf(at, "it/herd_bull").gives).toBe(`Get ${pack.content.economy.relicPrice.rare} money.`);
  });
});

// ---- what they are worth to the sim's players ----------------------------------------------------------------------------

describe("a fitting's worth to a player who measures", () => {
  type Build = keyof typeof BUILDS;
  /** Eight starters and the first eight cards of a build. */
  const deckOf = (b: Build): CardKey[] => ["headbutt", "headbutt", "headbutt", "headbutt", "brace", "brace", "brace", "brace", ...(Object.keys(BUILDS[b]) as CardKey[]).slice(0, 8)];
  const worth = (k: FittingKey, b: Build): number => fittingWorth(pack, fitting(k), deckOf(b).map((c) => ({ card: card(c), upgraded: false })));
  const BY_BUILD = Object.keys(BUILDS) as Build[];

  it("is above nothing for every deck, and no two are worth the same to one", () => {
    for (const b of BY_BUILD) for (const k of FITTING_KEYS) expect(worth(k, b), `${k} for ${b}`).toBeGreaterThan(0);
    const all = FITTING_KEYS.map((k) => worth(k, "herd"));
    expect(new Set(all).size).toBeGreaterThan(all.length * 0.8);
  });

  it("is more in the deck a fitting is for", () => {
    const FOR: readonly (readonly [FittingKey, Build])[] = [
      ["asbestos_gloves", "ash"], ["ash_pan", "ash"], ["steam_dome", "firebox"], ["devils_own_coal", "firebox"], ["loose_screw", "works"], ["time_clock", "works"],
      ["herd_bull", "herd"], ["open_gate", "herd"], ["horn_caps", "bullbar"], ["shock_absorber", "bullbar"], ["fire_bucket", "wreckers"], ["crash_helmet", "wreckers"],
    ];
    for (const [k, b] of FOR) expect(worth(k, b), `${k} for ${b}`).toBe(Math.max(...BY_BUILD.map((x) => worth(k, x))));
  });

  // Regression: a module that prices a relic by the deck was asked only where it priced the whole deck too, so every
  // fitting was worth nothing to the run policy and it took the first in the list.
  it("is what the run policy chooses by: a herd takes the Open Gate, a train of plain cards does not", () => {
    const s = winFight(inFight(between({ cards: [] }), "a1_hangman")).state;
    const best = (cards: readonly CardKey[]): string => {
      const offers = ["open_gate", "long_siding"] as const;
      const deck = between({ cards }).run.deck;
      const obs = observe(pack, { ...s, run: { ...s.run, deck }, screen: { ...s.screen, queue: [{ choice: "bossRelic", options: offers.map(fitting) }] } } as GameState);
      return scoreRunActions(pack, obs).filter((x) => x.legal.action.t === "takeRelic").sort((a, b) => b.score - a.score)[0]!.legal.key;
    };
    expect(best(deckOf("herd"))).toBe("takeRelic:open_gate");
    expect(best(["headbutt", "brace"])).toBe("takeRelic:long_siding");
  });
});
