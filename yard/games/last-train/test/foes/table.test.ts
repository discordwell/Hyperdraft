// The Devil at his table (content/foes/act3.ts `devil_table`, mechanics/train/foe-words/beside.ts): only the carriages on her
// front places, as many as are beside him, can touch him; a Highball brings up one more and a turn without one loses one; and
// his dinner hits for each of those places. Once, at half his health, he drops back along the whole of hers instead of a move.
// Every end of a turn here is held to what the page said before it
// (helpers/ahead.ts), at the notch it is made at.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import { moveAhead, turnAhead } from "../../mechanics/train/forecast.ts";
import { linesNow } from "../../mechanics/train/lines-now.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { TRAIN, at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { edit, trainIn } from "../helpers/train-fixture.ts";

const HIGHBALL = ":hb";
const WIDE = ":wo";
/** His numbers on Hard: his dinner for each place, the blow at his table, the gravy, and the Strength each of his first moves brings. */
const [DINNER, FORK, GRAVY, GROWS] = [20, 50, 40, 3];
/** What a Slag Shot and a Headbutt deal as carriages. */
const [SLAG, BUTT] = [8, 2];

type Set = { readonly hand?: readonly CardKey[]; readonly difficulty?: Difficulty; readonly flatcars?: number; readonly foeHp?: number };

/** His fight as it opens, those carriages on their places from the front (null: an empty one), with a hand and Braces behind it. */
function table(cars: readonly (CardKey | null)[], { hand = [], difficulty = "hard", flatcars = 6, foeHp }: Set = {}): GameState {
  const kinds = cars.filter((c) => c !== null);
  const deck = [...hand, ...kinds, ...Array.from({ length: 24 }, () => "brace" as const)];
  const s = fightStart(game, { caseId: fight("a3_devil_table"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars, seed: 1, difficulty });
  return edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [held, on, rest] = [all.slice(0, hand.length), all.slice(hand.length, hand.length + kinds.length), all.slice(hand.length + kinds.length)];
    Object.assign(es.enc.piles, { hand: held.map((uid) => ({ ...es.enc.piles.hand[0], uid })), exhausted: [...on], discard: [], unseen: [], window: rest });
    const left = [...on];
    t.cars = Object.fromEntries(cars.flatMap((c, i) => (c === null ? [] : [[at(i + 1), left.shift()!]])));
    t.order = [...on];
    if (foeHp !== undefined) es.enc.enemies[0]!.hp = foeHp;
  }, game);
}

const end = (s: GameState, payload = "") => {
  const { said, state } = endsAsSaid(game, s, payload);
  return { act: said.acts[0], said, state };
};
/** The fight after so many turns only ended, or ended at the notches given. */
const after = (s: GameState, ...ends: readonly string[]): GameState => ends.reduce((x, p) => end(x, p).state, s);
const hits = (t: ReturnType<typeof end>): number[] => t.act?.hits.map((h) => h.amount) ?? [];
const foeHp = (s: GameState): number => encOf(s)!.enemies[0]!.hp;
const seen = (s: GameState): TrainView => (observe(game, s).screen as unknown as { mech: Record<string, TrainView> }).mech[TRAIN]!;
/** How many of her places are beside him. */
const beside = (s: GameState): number | null => seen(s).beside;
/** What his plate says his hits land for, as the turn stands. */
const plate = (s: GameState): number[] => {
  const v = observe(game, s).screen;
  return v.view !== "encounter" ? [] : (v.enemies[0]!.intent?.parts ?? []).flatMap((p) => (p.part === "hit" ? [p.perHit] : []));
};
const plays = (s: GameState, k: CardKey): string => legalActions(game, s).find((l) => l.key.startsWith("play:") && s.run.deck[Number(l.key.split(":")[1]) as never]!.card === k)!.key;
const inHand = (s: GameState, k: CardKey): number => encOf(s)!.piles.hand.find((h) => s.run.deck[h.uid]!.card === k)!.uid as number;
/** The same fight with that many places beside him, on the turn its opening pass has run. */
const abreast = (s: GameState, n: number): GameState => edit(s, (_es, t) => void (t.fight.notes["beside"] = n), game);
/** What the train takes of him in the pass a Highball makes. */
const dealt = (s: GameState, payload = HIGHBALL): number => end(s, payload).said.cars.filter((c) => c.when === "highball").reduce((n, c) => n + c.deals.reduce((m, d) => m + d.n, 0), 0);

describe("how many of her places are beside him", () => {
  it("starts at 2, gains one with each Highball and loses one with a turn without, never under 1 nor past her last place", () => {
    const s = table(["brace"], { flatcars: 4 });
    expect(beside(s)).toBe(2);
    const by = [HIGHBALL, HIGHBALL, HIGHBALL, "", "", "", "", WIDE].reduce<{ s: GameState; n: (number | null)[] }>((a, p) => ((x) => ({ s: x, n: [...a.n, beside(x)] }))(end(a.s, p).state), { s, n: [] });
    expect(by.n).toEqual([3, 4, 4, 3, 2, 1, 1, 2]);
  });

  it("is said for each notch of the lever before it is pulled", () => {
    const s = table(["headbutt", "headbutt", "headbutt"]);
    expect(["", HIGHBALL, WIDE].map((p) => end(s, p).said.beside)).toEqual([1, 3, 3]);
  });

  it("counts a Highball made by a card at once, before its pass, and ending the turn then takes nothing", () => {
    const s = table(["slag_shot", "slag_shot", "slag_shot"], { hand: ["open_her_up"] });
    const played = playsAsSaid(game, s, plays(s, "open_her_up"));
    expect([beside(played), foeHp(s) - foeHp(played)]).toEqual([3, 3 * SLAG]);
    expect([beside(end(played).state), beside(end(played, HIGHBALL).state)]).toEqual([3, 4]);
    // And his plate says at once what his dinner comes to.
    expect([plate(s), plate(played), hits(end(played))]).toEqual([[DINNER], [3 * DINNER], [3 * DINNER]]);
  });

  it("the lever offers a Highball to a train with no carriage: it brings her up", () => {
    const s = table([]);
    expect(legalActions(game, s).map((l) => l.key)).toContain(`endTurn:${HIGHBALL}`);
    expect([hits(end(s)), hits(end(s, HIGHBALL))]).toEqual([[DINNER], [3 * DINNER]]);
  });
});

describe("only those can touch him", () => {
  it("a carriage further back deals him nothing, and one that comes up does, in the same turn's end", () => {
    const s = table(["slag_shot", "slag_shot", "slag_shot", "slag_shot"]);
    expect(dealt(s)).toBe(3 * SLAG);
    expect(dealt(end(s, HIGHBALL).state)).toBe(4 * SLAG);
    expect(seen(s).flatcars.map((f) => f.far === true)).toEqual([false, false, true, true, false, false]);
  });

  it("counts places, not carriages: a lone one at the back never reaches him, and at the front always does", () => {
    expect([dealt(table([null, null, null, "slag_shot"])), dealt(table(["slag_shot"]))]).toEqual([0, SLAG]);
  });

  it("a card laid behind him couples and can't hit; laid beside him it can", () => {
    const s = table([], { hand: ["headbutt"] });
    const fires = (place: number, lever = ""): number => foeHp(s) - foeHp(end(s, `${inHand(s, "headbutt")}@${place}${lever}`).state);
    // End turn leaves him one place, and the next turn's pass runs there too.
    expect([fires(1), fires(2), fires(2, HIGHBALL)]).toEqual([2 * BUTT, 0, 3 * BUTT]);
  });

  it("what a carriage out of reach would have paid for its hit, it keeps: Heat, Cinders, Block, the carriage it destroys, and the pass it sits out", () => {
    const far = (...cars: readonly (CardKey | null)[]): GameState => abreast(table([null, null, null, ...cars]), 1);
    const heated = (s: GameState): GameState => edit(s, (_es, t) => void (t.heat = 9), game);
    for (const k of ["steam_hammer", "firebox_blast", "steam_whistle", "scalding_jet"] as const) expect([k, trainIn(end(heated(far(k)), HIGHBALL).state, game).heat]).toEqual([k, 9]);
    // Beside him, the same ones pay.
    expect(trainIn(end(heated(table(["steam_hammer"])), HIGHBALL).state, game).heat).toBeLessThan(9);
    const crane = end(far("brace", "wrecking_crane"), HIGHBALL).state;
    expect(Object.keys(trainIn(crane, game).cars)).toEqual(["4", "5"]);
    expect(trainIn(end(far("buffalo_gun"), HIGHBALL).state, game).resting).toEqual([]);
    // Its hopper burns none of the Cinders the Highball before it dropped.
    const hopper = end(far("ash_hopper"), HIGHBALL);
    expect(end(hopper.state, HIGHBALL).said.pan.n).toBe(2);
  });

  it("does all else it does there: Block, Heat, cows", () => {
    const s = abreast(table([null, null, null, "coal_shovel", "brace"]), 1);
    const t = end(s, HIGHBALL);
    expect([t.said.cars.filter((c) => c.when === "highball").map((c) => [c.heat, c.block])]).toEqual([[[3, 0], [0, 2]]]);
  });

  it("a card from the hand reaches him whatever is beside him, and so does a carriage as it burns up", () => {
    const s = table([null, null, null, "brace"], { hand: ["headbutt"] });
    expect(foeHp(s) - foeHp(playsAsSaid(game, s, plays(s, "headbutt")))).toBe(6);
    const lit = end(s, WIDE).state;
    expect(foeHp(lit) - foeHp(end(lit).state)).toBeGreaterThan(0);
  });
});

describe("a carriage moved, destroyed, or doing its card's Play line goes by its place too", () => {
  /** Moves what stands on one place to another, as the page said the turn's end then comes to. */
  const moved = (s: GameState, from: number, to: number): GameState => {
    const uid = trainIn(s, game).cars[at(from)]!;
    const said = moveAhead(game, s, { card: uid, flatcar: to }, "");
    const r = step(game, s, legalAction(game, s, `mech:train:move:${uid}@${to}`)!.action);
    if (!r.ok) throw new Error("the train refuses the move");
    expect(turnAhead(game, r.state, "")).toEqual(said);
    return r.state;
  };
  /** The places whose carriages did their Play line in that end, and what each dealt him. */
  const lines = (t: ReturnType<typeof end>): (readonly [number, number])[] => t.said.cars.flatMap((c) => (c.line === true ? [[c.flatcar, c.deals.reduce((n, d) => n + d.n, 0)] as const] : []));
  /** What a Headbutt deals played. */
  const PLAYED = 6;

  it("moved from beside him to the back it deals him nothing, and moved up again it does", () => {
    const s = table(["slag_shot", null, null, null, "moove_over"]);
    const back = moved(s, 1, 4);
    expect([dealt(s), dealt(back), dealt(moved(back, 4, 3)), dealt(moved(back, 4, 2))]).toEqual([SLAG, 0, SLAG, SLAG]);
    // Its place says so before the turn ends.
    expect([seen(s).flatcars[0], seen(back).flatcars[3]].map((f) => [f?.card?.name, f?.far === true])).toEqual([["Slag Shot", false], ["Slag Shot", true]]);
  });

  it("the carriage at his table is whoever stands there once she has moved them", () => {
    const s = abreast(after(table(["headbutt", "headbutt", "slag_shot", "moove_over"]), ""), 3);
    expect(seen(s).named).toEqual([2]);
    const goes = (x: GameState) => end(x).act!.hits.flatMap((h) => h.cars.map((c) => c.card));
    const [second, third] = [trainIn(s, game).cars[at(2)]!, trainIn(s, game).cars[at(3)]!];
    expect([goes(s), goes(moved(s, 3, 2))]).toEqual([[second], [third]]);
    // Off the place and nobody in its stead: he hits her.
    expect(end(moved(s, 2, 5)).act!.hits.map((h) => [h.cars.length, h.reached])).toEqual([[0, FORK + GROWS]]);
  });

  it("destroyed by a card, it does its Play line at him only from a place beside him, and the rest of its line from any", () => {
    const loses = (...cars: readonly (CardKey | null)[]): GameState => ((s) => playsAsSaid(game, s, plays(s, "go_down_swinging")))(table(cars, { hand: ["go_down_swinging"] }));
    const hp = foeHp(table([]));
    expect([loses(null, "headbutt"), loses(null, null, "headbutt")].map((s) => hp - foeHp(s))).toEqual([2 * PLAYED, 0]);
    expect([loses(null, "brace"), loses(null, null, "brace")].map((s) => encOf(s)!.player.block)).toEqual([10, 10]);
  });

  it("destroyed at his table, it does its Play line at him: it was beside him", () => {
    const s = after(table(["headbutt", "headbutt", "go_down_swinging"]), HIGHBALL);
    const t = end(s);
    expect([t.act!.hits.flatMap((h) => h.cars.map((c) => c.flatcar)), lines(t)]).toEqual([[2], [[2, PLAYED]]]);
  });

  it("a card laid that does its Play line too does it at the place it is laid on, once the lever has moved how many are beside him", () => {
    const laid = (place: number): GameState => {
      const s = table([], { hand: ["milk_it", "headbutt"] });
      const milk = playsAsSaid(game, s, plays(s, "milk_it"));
      const r = step(game, milk, legalAction(game, milk, `mech:train:lay:${inHand(milk, "headbutt")}@${place}`)!.action);
      if (!r.ok) throw new Error("the train refuses the lay");
      return r.state;
    };
    const does = (place: number, lever = "") => lines(end(laid(place), lever));
    expect([does(1), does(2), does(2, HIGHBALL), does(3, HIGHBALL), does(4, HIGHBALL)]).toEqual([[[1, PLAYED]], [[2, 0]], [[2, PLAYED]], [[3, PLAYED]], [[4, 0]]]);
    // What its mark says of it is the turn as it stands, which drops one back.
    expect([1, 2].map((place) => linesNow(game, laid(place)).map((l) => l.does))).toEqual([[[{ do: "hit", ns: [PLAYED] }]], [[]]]);
  });
});

describe("his three moves", () => {
  it("his dinner hits for each place beside him, an empty one too, with his Strength once", () => {
    const s = table(["brace"]);
    expect([hits(end(s)), hits(end(s, HIGHBALL)), hits(end(s, WIDE))]).toEqual([[DINNER], [3 * DINNER], [3 * DINNER]]);
    // Turn 4: 3 from each of three moves, and 1 more for the third.
    const fourth = abreast(after(s, "", "", ""), 3);
    expect(hits(end(fourth))).toEqual([2 * DINNER + 3 * GROWS + 1]);
    expect(hits(end(fourth, HIGHBALL))).toEqual([4 * DINNER + 3 * GROWS + 1]);
  });

  it("then he hits the carriage at his table, the last place beside him, which the lever moves", () => {
    const s = abreast(after(table(["headbutt", "headbutt", "headbutt", "headbutt"]), ""), 3);
    const takes = (payload: string) => end(s, payload).act!.hits.map((h) => [h.amount, ...h.cars.map((c) => c.flatcar)]);
    expect([takes(""), takes(HIGHBALL)]).toEqual([[[FORK + GROWS, 2]], [[FORK + GROWS, 4]]]);
    // What his plate brackets is what goes if she only ends the turn.
    expect(seen(s).named).toEqual([2]);
  });

  it("hits Daisy where nobody stands at his table, and where the one there has just burned up", () => {
    const s = after(table(["headbutt", null, "headbutt"]), HIGHBALL);
    const struck = (t: ReturnType<typeof end>) => t.act!.hits.map((h) => [h.cars.length, h.reached]);
    expect(struck(end(s))).toEqual([[0, FORK + GROWS]]);
    const lit = after(table(["headbutt", "headbutt"]), WIDE);
    expect(struck(end(lit))).toEqual([[0, FORK + GROWS]]);
  });

  it("takes a Cowlossus in place of the one at his table, as every foe does", () => {
    const s = after(table(["headbutt", "headbutt", "headbutt", "cowlossus"]), HIGHBALL);
    expect(end(s).act!.hits.flatMap((h) => h.cars.map((c) => c.flatcar))).toEqual([4]);
  });

  it("spills the gravy on her on turn 3, wherever she is, and begins again", () => {
    let s = table([]);
    const all: number[] = [];
    for (let i = 0; i < 7; i++) {
      const t = end(s);
      all.push(hits(t)[0]!);
      s = t.state;
    }
    // Each move brings him 3 Strength, and 1 more for each 6 he has.
    expect(all).toEqual([DINNER, FORK + 3, GRAVY + 6, DINNER + 10, FORK + 14, GRAVY + 19, DINNER + 25]);
  });

  it("begins lower on Regular, his dinner's number too", () => {
    const s = table([], { difficulty: "regular" });
    expect([foeHp(s), hits(end(s)), hits(end(s, HIGHBALL))]).toEqual([825, [14], [42]]);
  });
});

describe("at half his health", () => {
  const HALF = 550;
  /** So many turns only ended, him at that health in the last of them. */
  const at = (hp: number, turns: number): GameState => edit(after(table([]), ...Array.from({ length: turns }, () => "")), (es) => void (es.enc.enemies[0]!.hp = hp), game);
  const run = (s: GameState, n: number) => Array.from({ length: n }).reduce<{ s: GameState; did: unknown[] }>(({ s: x, did }) => { const t = end(x); return { s: t.state, did: [...did, t.act!.comesBack === undefined ? hits(t)[0] : { back: t.act!.comesBack, hits: hits(t) }] }; }, { s, did: [] }).did;

  it("he makes no move, once: all her places are beside him, and his dinner is three turns off whichever move it stood for", () => {
    const said = end(at(HALF, 0));
    expect([said.act!.comesBack, hits(said), beside(said.state), foeHp(said.state)]).toEqual([6, [], 6, HALF]);
    // He takes no Strength for it either; the places go one a turn from then on, as ever.
    expect(run(at(HALF, 0), 5)).toEqual([{ back: 6, hits: [] }, FORK, GRAVY + 3, 3 * DINNER + 6, FORK + 10]);
    // In place of the fork, and of the gravy.
    expect(run(at(HALF, 1), 4)).toEqual([{ back: 6, hits: [] }, FORK + 3, GRAVY + 6, 3 * DINNER + 10]);
    expect(run(at(HALF, 2), 4)).toEqual([{ back: 6, hits: [] }, FORK + 6, GRAVY + 10, 3 * DINNER + 14]);
  });

  it("is no move to do again: one asked for on that turn is his next", () => {
    const s = at(HALF, 0);
    expect(run(edit(s, (es, t) => void (t.again = { [String(es.enc.enemies[0]!.uid)]: 1 }), game), 4)).toEqual([{ back: 6, hits: [] }, FORK, FORK + 3, GRAVY + 6]);
  });

  it("waits for half, and comes on the turn whose damage takes him there, by whichever notch", () => {
    expect(hits(end(at(HALF + 1, 0)))).toEqual([DINNER]);
    const s = table(["slag_shot"], { foeHp: HALF + SLAG });
    const now = (p: string) => { const t = end(s, p); return [t.said.beside, t.act!.comesBack ?? null, beside(t.state)]; };
    // Before he moves the train runs beside him as the lever has it.
    expect([now(""), now(HIGHBALL)]).toEqual([[1, null, 1], [3, 6, 6]]);
  });

  it("lets every carriage hit him in the pass after it", () => {
    const s = table(["slag_shot", "slag_shot", "slag_shot", "slag_shot", "slag_shot", "slag_shot"], { foeHp: HALF });
    const there = end(s).state;
    expect([dealt(s), foeHp(s) - foeHp(there), dealt(there)]).toEqual([3 * SLAG, 6 * SLAG, 6 * SLAG]);
    expect(seen(there).flatcars.filter((f) => f.far === true)).toEqual([]);
  });

  it("is at half of what he starts with on Regular too", () => {
    const s = table([], { difficulty: "regular" });
    const half = Math.floor(foeHp(s) / 2);
    const back = (hp: number): number | undefined => end(edit(s, (es) => void (es.enc.enemies[0]!.hp = hp), game)).act!.comesBack;
    expect([back(half + 1), back(half)]).toEqual([undefined, 6]);
  });
});

describe("a fight of any length has to do with it", () => {
  // 2026-12-24: what is a boss's own is seen by turn 2, and a train that ends him in three turns has had to do with it once.
  it("has fed at the end of turn 1, and her back carriages have missed him in the first pass there is", () => {
    const s = table(["slag_shot", "slag_shot", "slag_shot", "slag_shot"]);
    const first = end(s, WIDE);
    expect([first.act!.hits[0]!.amount, first.said.cars.filter((c) => c.when === "highball" && c.deals.length === 0).map((c) => c.flatcar)]).toEqual([3 * DINNER, [4, 4]]);
  });

  it("ends with the blow that fells him: he does not move after it, and nothing of him comes back", () => {
    const s = table(["slag_shot"], { foeHp: SLAG });
    const t = end(s, HIGHBALL);
    expect([t.said.won, t.act, encOf(t.state)]).toEqual([true, undefined, null]);
  });
});
