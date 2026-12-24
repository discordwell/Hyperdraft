// The Copy Works (content/foes/act2.ts, mechanics/train/foe-words/copies.ts): every second turn it casts a copy of each
// carriage that has none, and on the turn after, the copies hit with half of what their carriages have dealt in it. Every
// end of a turn here is held to what the page said before it (helpers/ahead.ts), at the notch it is made at. Its place in
// the deal is held with the act's other bosses' (bessemer.test.ts).

import { describe, expect, it } from "vitest";
import type { Difficulty, EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import { legalActions, observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { card, fight } from "../../content/keys.ts";
import type { CardKey } from "../../content/keys.ts";
import type { TrainView } from "../../mechanics/train/view.ts";
import { at } from "../../mechanics/types.ts";
import { fightStart } from "../../players/record.ts";
import { encOf, endsAsSaid, playsAsSaid } from "../helpers/ahead.ts";
import { edit, trainIn } from "../helpers/train-fixture.ts";

const HIGHBALL = ":hb";
const WIDE = ":wo";
/** Its numbers on Hard: the hit it casts with, and what the copies' own hit begins at. */
const [CASTS, STRIKES] = [20, 14];

type Set = { readonly hand?: readonly CardKey[]; readonly difficulty?: Difficulty };

/** Its fight as it opens, those carriages coupled from the front, with a hand and Braces behind it. */
function works(cars: readonly CardKey[], { hand = [], difficulty = "hard" }: Set = {}): GameState {
  const deck = [...hand, ...cars, ...Array.from({ length: 24 }, () => "brace" as const)];
  const s = fightStart(game, { caseId: fight("a2_copies"), deck: deck.map((c) => ({ card: card(c), tier: 0 })), hp: 900, maxHp: 900, flatcars: 6, seed: 1, difficulty });
  return edit(s, (es, t) => {
    const all = Object.values(es.run.deck).map((c) => c.uid);
    const [held, on, rest] = [all.slice(0, hand.length), all.slice(hand.length, hand.length + cars.length), all.slice(hand.length + cars.length)];
    Object.assign(es.enc.piles, { hand: held.map((uid) => ({ ...es.enc.piles.hand[0], uid })), exhausted: [...on], discard: [], unseen: [], window: rest });
    t.cars = Object.fromEntries(on.map((uid, i) => [at(i + 1), uid]));
    t.order = [...on];
  }, game);
}

/** What the page shows of its hit as the turn stands: its own number on its plate, then what each copy adds, the share of the damage its carriage has dealt. */
const shown = (s: GameState): readonly [number[], number[]] => {
  const v = observe(game, s).screen as unknown as { enemies: readonly EnemyView[]; mech: { train: TrainView } };
  return [(v.enemies[0]!.intent?.parts ?? []).flatMap((p) => (p.part === "hit" ? [p.perHit] : [])), v.mech.train.flatcars.flatMap((x) => (x.copied === undefined ? [] : [Math.floor(x.copied / 2)]))];
};
const end = (s: GameState, payload = "") => {
  const { said, state } = endsAsSaid(game, s, payload);
  return { act: said.acts[0], said, state };
};
const hits = (t: ReturnType<typeof end>): number[] => t.act!.hits.map((h) => h.amount);
/** The flatcars whose carriages have a copy. */
const copied = (s: GameState): number[] => Object.entries(trainIn(s, game).cars).flatMap(([f, uid]) => (trainIn(s, game).fight.notes[`copy:${uid}`] === undefined ? [] : [Number(f)])).sort();
const plays = (s: GameState, k: CardKey, target = ""): string => legalActions(game, s).find((l) => l.key.startsWith("play:") && l.key.endsWith(target) && s.run.deck[Number(l.key.split(":")[1]) as never]!.card === k)!.key;
/** The same fight with those cards for a hand, out of whichever piles they lie in. */
const holding = (s: GameState, ...cards: readonly CardKey[]): GameState =>
  edit(s, (es) => {
    const uids = cards.map((k) => Object.values(es.run.deck).find((c) => c.card === k)!.uid);
    es.enc.piles.hand = uids.map((uid) => ({ ...es.enc.piles.hand[0]!, uid }));
    for (const p of ["discard", "window", "unseen"] as const) es.enc.piles[p] = es.enc.piles[p].filter((u) => !uids.includes(u));
  }, game);
const inHand = (s: GameState, k: CardKey): number => encOf(s)!.piles.hand.find((h) => s.run.deck[h.uid]!.card === k)!.uid as number;
/** The fight on the turn its copies hit. */
const cast = (cars: readonly CardKey[], more: Set = {}): GameState => end(works(cars, more)).state;

describe("the copies hit for half of what their carriages deal", () => {
  it("casts one of each carriage on turn 1, and each adds half its carriage's damage, rounded down, to one hit on turn 2", () => {
    const first = end(works(["slag_shot", "headbutt", "slag_shot"]));
    expect([hits(first), first.act!.casts.length, copied(first.state)]).toEqual([[CASTS], 3, [1, 2, 3]]);
    const second = end(first.state);
    // 1 Strength from its first move, once: 4, 1 and 4.
    expect([hits(second), Object.values(second.act!.gives)]).toEqual([[STRIKES + 1 + 4 + 1 + 4], [4, 1, 4]]);
  });

  it("gives back nothing for a carriage that deals nothing, and with no carriages casts nothing", () => {
    expect(hits(end(cast(["brace", "coal_shovel", "mail_car"])))).toEqual([STRIKES + 1]);
    const none = end(works([]));
    expect([none.act!.casts, hits(end(none.state))]).toEqual([[], [STRIKES + 1]]);
  });

  it("adds what the lever makes them deal, and what a repeat does", () => {
    const s = cast(["slag_shot", "slag_shot"]);
    // Each deals 16 in the two passes of a Highball.
    expect([hits(end(s)), hits(end(s, HIGHBALL))]).toEqual([[STRIKES + 1 + 8], [STRIKES + 1 + 16]]);
    expect(hits(end(cast(["slag_shot", "double_shift"])))).toEqual([STRIKES + 1 + 8]);
  });

  it("counts what a carriage has dealt already this turn, under its copy too, and no card played from the hand", () => {
    const s = holding(cast(["slag_shot"], { hand: ["double_shift", "headbutt"] }), "double_shift", "headbutt");
    // The train has worked as the turn began.
    expect(shown(s)).toEqual([[STRIKES + 1], [4]]);
    const again = playsAsSaid(game, s, plays(s, "double_shift"));
    expect(shown(again)).toEqual([[STRIKES + 1], [8]]);
    const last = playsAsSaid(game, again, plays(again, "headbutt"));
    expect([shown(last), hits(end(last))]).toEqual([[[STRIKES + 1], [8]], [STRIKES + 1 + 8]]);
  });
});

describe("which carriages have one", () => {
  it("leaves out one coupled since the last cast, until the next", () => {
    const s = holding(cast(["slag_shot"], { hand: ["slag_shot"] }), "slag_shot");
    const uid = inHand(s, "slag_shot");
    const t = end(s, `${uid}@2`);
    expect([hits(t), copied(t.state)]).toEqual([[STRIKES + 1 + 4], [1]]);
    const again = end(t.state);
    expect([again.act!.casts, copied(again.state)]).toEqual([[uid], [1, 2]]);
  });

  it("casts those laid in the same turn too", () => {
    const s = works(["slag_shot"], { hand: ["headbutt"] });
    expect(copied(end(s, `${inHand(s, "headbutt")}@2`).state)).toEqual([1, 2]);
  });

  it("loses one with its carriage, and what that has dealt this turn with it", () => {
    const s = holding(cast(["slag_shot", "slag_shot"], { hand: ["double_shift", "loose_coupling"] }), "double_shift", "loose_coupling");
    // The back carriage has worked twice, half of its 16 to come back, and then it is destroyed.
    const worked = playsAsSaid(game, s, plays(s, "double_shift"));
    expect(shown(worked)).toEqual([[STRIKES + 1], [4, 8]]);
    const lost = playsAsSaid(game, worked, plays(worked, "loose_coupling"));
    expect([shown(lost), copied(lost)]).toEqual([[[STRIKES + 1], [4]], [1]]);
    expect(hits(end(lost))).toEqual([STRIKES + 1 + 4]);
  });

  it("keeps each with its card when two carriages change places", () => {
    const s = cast(["slag_shot", "coupling_rod", "headbutt"]);
    const t = end(s);
    expect(copied(t.state)).toEqual([1, 2, 3]);
    expect(hits(t)[0]).toBeGreaterThan(STRIKES + 1);
  });

  it("loses them all to a Wide open pulled as it casts: the train burns up before they hit", () => {
    const s = end(cast(["slag_shot", "slag_shot"])).state;
    // Turn 3, which casts; the train is alight and gone at the end of turn 4.
    const lit = end(s, WIDE);
    expect(copied(lit.state)).toEqual([1, 2]);
    const gone = end(lit.state);
    expect([copied(gone.state), Object.values(gone.act!.gives)]).toEqual([[], []]);
    expect(hits(gone)).toEqual([STRIKES + 3]);
  });
});

describe("a fight of any length has to do with it", () => {
  // 2026-12-24: a train that ends the fight in three turns has had to do with what is the boss's own.
  it("has cast and struck by the end of its second turn", () => {
    const first = end(works(["slag_shot"]));
    expect([first.act!.casts.length, hits(end(first.state))]).toEqual([1, [STRIKES + 1 + 4]]);
  });

  it("hits harder by the turn, so nobody waits behind Block for ever", () => {
    let s = works(["brace"]);
    const all: number[] = [];
    for (let i = 0; i < 9; i++) {
      const t = end(s);
      all.push(hits(t)[0]!);
      s = t.state;
    }
    // Each move brings it 1 Strength, and 1 more for each 6 it has.
    expect(all).toEqual([20, 15, 22, 17, 24, 19, 26, 22, 30]);
  });

  it("begins lower on Regular, where the half stays a half", () => {
    const s = cast(["slag_shot"], { difficulty: "regular" });
    expect([encOf(s)!.enemies[0]!.maxHp, hits(end(works(["brace"], { difficulty: "regular" }))), hits(end(s))]).toEqual([368, [17], [12 + 1 + 4]]);
  });
});
