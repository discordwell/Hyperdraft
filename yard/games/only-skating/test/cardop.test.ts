// A card's word to the line (unit line-turn; promise 26's spot bonus, promise 27): a trick joins the line with every
// bonus that holds as it is played, and the card acts (Wind Up, Bail Out, Scout the Spot, Crooked Grind's draw) do what
// section 8 says. Each promise's example is a function of the game it plays, so a break runs the same example on a
// planted copy and sees it fail.

import { describe, expect, it } from "vitest";
import type { Game, GameState, Mechanic } from "../../../packages/core/src/index.ts";
import { legalActions } from "../../../packages/core/src/index.ts";
import type { CardKey } from "../content/keys.ts";
import { STARTER, card } from "../content/keys.ts";
import { lineAfterDraw, lineCanPlay, lineDraw } from "../mechanics/line/cardop.ts";
import { line } from "../mechanics/line/index.ts";
import { lineCount } from "../mechanics/line/landing.ts";
import type { DebtRun, DebtState, LineState } from "../mechanics/types.ts";
import { DEBT, LINE } from "../mechanics/types.ts";
import { edit, endTurn, fightOf, lineIn, mechEvents, play, read } from "./helpers/fight.ts";
import { failsAsExample, fixture, foesOn, FX, handUid, plantHand, withLine, withTuning } from "./helpers/fixture.ts";

const fresh = (game: Game, key: string, deck: readonly CardKey[], hand: readonly CardKey[], opts: Parameters<typeof fightOf>[3] = {}): GameState => plantHand(game, fightOf(game, key, deck, opts), hand);
const playK = (game: Game, s: GameState, k: CardKey, at: number | null = null): GameState => play(game, s, handUid(game, s, k), at).state;
const addsOf = (game: Game, s: GameState): number[] => lineIn(game, s).tricks.map((t) => t.adds);
const handKeys = (game: Game, s: GameState): string[] => {
  const es = read(game, s);
  return es.enc.piles.hand.map((h) => es.run.deck[h.uid]!.card as string);
};
const blockOf = (game: Game, s: GameState): number => read(game, s).enc.player.block;
const lineOfState = (game: Game, s: GameState): LineState => lineIn(game, s);

/** Promise 26's bonus: a trick of the spot's own kind adds 2 more while the spot is open, and only then. */
function promise26(game: Game): void {
  const deck: CardKey[] = [...STARTER, "fifty_fifty", "kickflip"];
  let s = fresh(game, FX.rail, deck, ["fifty_fifty", "kickflip"]);
  s = playK(game, playK(game, s, "fifty_fifty"), "kickflip");
  expect(addsOf(game, s), "at a rail a grind adds 2 more, a flip none").toEqual([4 + 2, 7]);
  let shut = fresh(game, FX.rail, deck, ["fifty_fifty"]);
  shut = edit(game, shut, (es) => void ((es.enc.mech![LINE] as unknown as LineState).spot.open = false));
  expect(addsOf(game, playK(game, shut, "fifty_fifty")), "a closed spot adds nothing").toEqual([4]);
}

const SCOUT_DECK: readonly CardKey[] = [...STARTER, "scout_the_spot", "scout_the_spot", "five_forty"];

/** Promise 27: a Scout takes the best of the top three; scouting a second time in a turn takes all three. */
function promise27(game: Game): void {
  let s = fresh(game, FX.rail, SCOUT_DECK, ["scout_the_spot", "scout_the_spot"]);
  // The draw pile's top three: an Ollie, the 540 and a Brace.
  s = edit(game, s, (es) => {
    const p = es.enc.piles;
    const all = [...p.window, ...p.unseen];
    const of = (k: CardKey) => all.find((u) => es.run.deck[u]!.card === card(k))!;
    const top = [of("ollie"), of("five_forty"), of("brace")];
    p.window = [];
    p.unseen = [...top, ...all.filter((u) => !top.includes(u))];
  });
  s = playK(game, s, "scout_the_spot");
  expect(handKeys(game, s), "the first Scout takes the best: the rarest").toEqual([card("scout_the_spot"), card("five_forty")]);
  s = playK(game, s, "scout_the_spot");
  expect(handKeys(game, s).length, "the second takes all three of the top").toBe(1 + 3);
}

describe("a card's word to the line", () => {
  it("promise 26: a trick of the spot's own kind adds 2 more while the spot is open", () => {
    promise26(fixture);
  });

  it("break: a spot that pays every kind, caught by promise 26", () => {
    const everyKind: Mechanic = {
      ...(line as unknown as Mechanic),
      cardOp: {
        ...line.cardOp!,
        apply(es, s, ev, n, at) {
          const st = s as unknown as LineState;
          line.cardOp!.apply(es, st, ev, ev === "trick" && st.spot.open && st.tricks.length > 0 ? n + 2 : n, at);
        },
      },
    };
    failsAsExample(() => promise26(withLine(everyKind)));
  });

  it("promise 27: scouting a second time in a turn takes all three cards", () => {
    promise27(fixture);
  });

  it("break: a Scout that forgets the first of the turn, caught by promise 27", () => {
    const forgets: Mechanic = {
      ...(line as unknown as Mechanic),
      cardOp: {
        ...line.cardOp!,
        apply(es, s, ev, n, at) {
          const st = s as unknown as LineState;
          if (ev === "scout") st.scouted = false;
          line.cardOp!.apply(es, st, ev, n, at);
        },
      },
    };
    failsAsExample(() => promise27(withLine(forgets)));
  });

  it("fork scout-twice's other arm: the second Scout takes the best and one card more", () => {
    const game = withTuning({ scoutTwice: "drawOne" });
    let s = fresh(game, FX.rail, SCOUT_DECK, ["scout_the_spot", "scout_the_spot"]);
    s = playK(game, playK(game, s, "scout_the_spot"), "scout_the_spot");
    expect(handKeys(game, s).length).toBe(1 + 2);
  });

  it("a Scout on an empty draw pile takes the discard pile in first", () => {
    let s = fresh(fixture, FX.rail, SCOUT_DECK, ["scout_the_spot"]);
    s = edit(fixture, s, (es) => {
      const p = es.enc.piles;
      p.discard = [...p.window, ...p.unseen];
      p.window = [];
      p.unseen = [];
    });
    s = playK(fixture, s, "scout_the_spot");
    expect(handKeys(fixture, s).length).toBe(1);
  });

  it("a trick says the line's count as it joins it", () => {
    let s = fresh(fixture, FX.rail, [...STARTER, "kickflip"], ["ollie", "kickflip"]);
    const first = play(fixture, s, handUid(fixture, s, "ollie"));
    s = first.state;
    const second = play(fixture, s, handUid(fixture, s, "kickflip"));
    expect([...mechEvents(first.events), ...mechEvents(second.events)].filter((e) => e.by === LINE)).toEqual([
      { by: LINE, ev: "trick", n: 6 },
      { by: LINE, ev: "trick", n: 13 },
    ]);
  });

  it("a grab gives the line its Hold", () => {
    const s = playK(fixture, fresh(fixture, FX.boss, [...STARTER, "stalefish", "tail_grab"], ["stalefish", "tail_grab"]), "stalefish");
    expect(lineOfState(fixture, playK(fixture, s, "tail_grab")).hold).toBe(3);
  });

  it("Bail Out takes half the line out as Block, from the newest trick, and needs a line", () => {
    const deck: CardKey[] = [...STARTER, "bail_out", "kickflip", "pop_out", "fifty_fifty"];
    const empty = fresh(fixture, FX.boss, deck, ["bail_out"]);
    const es = read(fixture, empty);
    const bailOut = handUid(fixture, empty, "bail_out");
    expect(lineCanPlay(es, lineIn(fixture, empty), bailOut as never, null as never)).toBe("your line is empty: there is nothing to take out of it");
    expect(legalActions(fixture, empty).some((l) => l.action.t === "play" && l.action.card === bailOut)).toBe(false);
    // 6 + 7 = 13: 6 comes out, from the Kickflip, which stays worth 1.
    let s = fresh(fixture, FX.boss, deck, ["ollie", "kickflip", "bail_out"]);
    s = playK(fixture, playK(fixture, playK(fixture, s, "ollie"), "kickflip"), "bail_out");
    expect([addsOf(fixture, s), blockOf(fixture, s)]).toEqual([[6, 1], 6]);
    // 50-50 4 and Pop Out 3 + 6 = 13: Pop Out's number goes below 0 and its grind still adds at the landing: 7 left.
    let r = fresh(fixture, FX.boss, deck, ["fifty_fifty", "pop_out", "bail_out"]);
    r = playK(fixture, playK(fixture, playK(fixture, r, "fifty_fifty"), "pop_out"), "bail_out");
    expect([lineCount(read(fixture, r), lineIn(fixture, r)), blockOf(fixture, r) - 4]).toEqual([7, 6]);
    // A trick worth no more than what is left to take is taken out whole.
    let w = fresh(fixture, FX.boss, deck, ["ollie", "ollie", "bail_out"]);
    w = playK(fixture, playK(fixture, playK(fixture, w, "ollie"), "ollie"), "bail_out");
    expect([addsOf(fixture, w), blockOf(fixture, w)]).toEqual([[6], 6]);
  });

  it("Crooked Grind draws only when the line has ridden", () => {
    const deck: CardKey[] = [...STARTER, "crooked_grind"];
    const s = fresh(fixture, FX.boss, deck, ["crooked_grind"]);
    expect(handKeys(fixture, playK(fixture, s, "crooked_grind")).length).toBe(0);
    const rode = edit(fixture, s, (es) => Object.assign(es.enc.mech![LINE] as unknown as LineState, { ridden: 1 }));
    expect(handKeys(fixture, playK(fixture, rode, "crooked_grind")).length).toBe(1);
  });

  it("a grind cannot be played while Roped, and that is said", () => {
    const s = edit(fixture, fresh(fixture, FX.boss, [...STARTER, "fifty_fifty"], ["fifty_fifty", "ollie"]), (es) => void ((es.enc.mech![LINE] as unknown as LineState).roped = true));
    const grind = handUid(fixture, s, "fifty_fifty");
    expect(lineCanPlay(read(fixture, s), lineIn(fixture, s), grind as never, null as never)).toBe("you are Roped: no grinds this turn");
    const plays = legalActions(fixture, s).flatMap((l) => (l.action.t === "play" ? [l.action.card as number] : []));
    expect(plays).toEqual([handUid(fixture, s, "ollie")]);
  });

  it("the parts the line reads as a trick is played: Shrine Nose, Trench Wheels, Brass Kicktail, Organ-Pipe Trucks", () => {
    // T5 r3 (LN139): Shrine Nose lifts a first trick of a kind, and the starter's plain Ollie is none.
    const shrine = fresh(fixture, FX.boss, [...STARTER, "kickflip"], ["kickflip", "ollie"], { parts: ["shrine_nose"] });
    expect(addsOf(fixture, playK(fixture, playK(fixture, shrine, "kickflip"), "ollie"))).toEqual([10, 6]);
    const plainFirst = fresh(fixture, FX.boss, [...STARTER, "kickflip"], ["kickflip", "ollie"], { parts: ["shrine_nose"] });
    expect(addsOf(fixture, playK(fixture, playK(fixture, plainFirst, "ollie"), "kickflip"))).toEqual([6, 7]);
    const wheels = fresh(fixture, FX.boss, STARTER, ["ollie", "ollie"], { parts: ["trench_wheels"] });
    expect(addsOf(fixture, playK(fixture, playK(fixture, wheels, "ollie"), "ollie")), "not while the line has not ridden").toEqual([6, 6]);
    const ridden = edit(fixture, wheels, (es) => void ((es.enc.mech![LINE] as unknown as LineState).ridden = 1));
    expect(addsOf(fixture, playK(fixture, playK(fixture, ridden, "ollie"), "ollie"))).toEqual([8, 6]);
    const kick = fresh(fixture, FX.boss, [...STARTER, "kick_turn", "five_forty"], ["kick_turn", "five_forty"], { parts: ["brass_kicktail"] });
    const k1 = playK(fixture, kick, "kick_turn");
    expect(blockOf(fixture, k1), "Kick Turn's 3 Block and 1 for its half turn").toBe(4);
    expect(blockOf(fixture, playK(fixture, k1, "five_forty")), "and 3 for the 540's").toBe(7);
    const trucks = fresh(fixture, FX.boss, [...STARTER, "fifty_fifty", "crooked_grind"], ["fifty_fifty", "crooked_grind"], { parts: ["organ_pipe_trucks"] });
    const t1 = playK(fixture, trucks, "fifty_fifty");
    expect(blockOf(fixture, t1)).toBe(4 + 2);
    expect(blockOf(fixture, playK(fixture, t1, "crooked_grind")), "a grind with no Block gets none").toBe(6);
  });

  it("the parts that read the gods' gifts: Cracked Deck adds 1 a working gift to every trick, Hook Bearings 2 while a Bailiff stands", () => {
    const owes = (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, gift: "nerve", from: "rest" }, { id: 2, gift: "luck", from: "rest" }], nextId: 3 });
    const cracked = fresh(fixture, FX.rail, STARTER, ["ollie"], { parts: ["cracked_deck"], debt: owes });
    expect(addsOf(fixture, playK(fixture, cracked, "ollie"))).toEqual([8]);
    const hook = fresh(fixture, FX.rail, STARTER, ["ollie", "ollie"], { parts: ["hook_bearings"] });
    expect(addsOf(fixture, playK(fixture, hook, "ollie"))).toEqual([6]);
    // A Bailiff on the board, a debt's or one a fight places (T5 finding 8: Hook Bearings read the debt's alone).
    const owing = fresh(fixture, FX.boss, STARTER, ["ollie", "ollie"], { parts: ["hook_bearings"], debt: (r: DebtRun): DebtRun => ({ ...r, owed: [{ id: 1, gift: null, from: "card" }], nextId: 2 }) });
    expect(addsOf(fixture, playK(fixture, owing, "ollie"))).toEqual([8]);
  });

  it("a new line starts with Slate Grip Tape's Hold and Grip's, in the first fight's line and after a landing", () => {
    const tape = fresh(fixture, FX.carry, STARTER, ["ollie"], { parts: ["slate_grip_tape"] });
    expect(lineIn(fixture, tape).hold).toBe(1);
    const landed = endTurn(fixture, playK(fixture, tape, "ollie"), `land:${foesOn(fixture, tape)[0]}`).state;
    expect(lineIn(fixture, landed).hold).toBe(1);
    const grip = fightOf(fixture, FX.rail, STARTER, { parts: ["slate_grip_tape"], debt: (r) => ({ ...r, owed: [{ id: 1, gift: "grip", from: "rest" }], nextId: 2 }) });
    expect(lineIn(fixture, grip).hold).toBe(2);
  });

  it("fork draw-grows' other arm draws one more for each four cards past ten; fork ride-pays' other arm an energy on a turn the line came through", () => {
    const deck18: CardKey[] = [...STARTER, ...Array.from({ length: 8 }, () => "kickflip" as const)];
    const s = fightOf(fixture, FX.rail, deck18);
    const es = read(fixture, s);
    expect(lineDraw(es, lineIn(fixture, s), 5)).toBe(5);
    expect(lineDraw(read(withTuning({ drawGrows: "perFour" }), s), lineIn(fixture, s), 5)).toBe(7);
    const came = edit(fixture, s, (x) => void ((x.enc.mech![LINE] as unknown as LineState).cameThrough = true));
    for (const [game, more] of [
      [fixture, 0],
      [withTuning({ ridePays: "energy" }), 1],
    ] as const) {
      const x = read(game, came);
      const before = x.enc.player.energy;
      lineAfterDraw(x, x.enc.mech![LINE] as unknown as LineState);
      expect(x.enc.player.energy - before).toBe(more);
    }
  });
});
