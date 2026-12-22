// The clean break (2026-12-22, the Beast's cards round, Part 2b). A thing brought exactly to its nerve runs in with no
// panic; the owner calls it "a state worth steering for". Each card here is played in a fight at both faces and the board
// is read: what runs in, with what panic, what stops short, and what the cage pays and pushes. The caps are held over
// every road Fright takes in a card (Megaphone, Jittery, Creeped Out, the trophies, the echo), not only its own words'.

import { describe, expect, it } from "vitest";
import { cardFaults, plays, says, wordsOf } from "./kit.ts";
import type { CardUid, EncSim, EnemyUid, GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { halvedNow, stoppedNow } from "../../mechanics/cage/ops/clean.ts";
import { creepOf } from "../../mechanics/cage/ops/dread.ts";
import { famOf } from "../../mechanics/cage/ops/index.ts";
import { cagePush } from "../../mechanics/cage/rules.ts";
import { cagePort } from "../../mechanics/cage/port.ts";
import type { CageView } from "../../mechanics/cage/words.ts";
import { cageObserve } from "../../mechanics/cage/words.ts";
import { dare } from "../../mechanics/dare/index.ts";
import type { CageState, DareState, TrophyKey } from "../../mechanics/types.ts";
import { DARE, POOL_WORDS, key } from "../../mechanics/types.ts";
import { ruleCtx } from "../../mechanics/cage/index.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageEvents, cageIn, edit, endTurn, fightOf, fixture, frightOf, inHand, play, putIn, read, thingAt, toHand, withRisk } from "../helpers/cage-fixture.ts";

const TIERS = [0, 1] as const;
type Tier = (typeof TIERS)[number];

/** Things of the fixture: a Hall Moth takes 8 Fright and pushes 4, the Eyes 29 and 11, a Night Guard 14 and 5. */
const MOTH = { nerve: 8, push: 4 } as const;
const EYES = { nerve: 29, push: 11 } as const;

/** What stands as a card is played: each thing's Fright by its place, and what is in the cage at what panic. */
type Stand = { readonly loose?: Readonly<Record<number, number>>; readonly caged?: Readonly<Record<number, number>>; readonly change?: (es: EncSim, c: CageState) => void; readonly trophies?: readonly TrophyKey[] };

/** A fight with exactly these cards in the hand and spare Ducks in the pile. */
function stand(room: string, hand: readonly Entry[], o: Stand = {}, game = fixture): GameState {
  const s = fightOf(room, [...hand, ...Array.from({ length: 12 }, (): Entry => "duck")], { trophies: o.trophies ?? [], game });
  return edit(s, (es, c) => {
    const p = es.enc.piles;
    for (const h of [...p.hand]) p.unseen.push(h.uid);
    p.hand = [];
    for (let i = 0; i < hand.length; i++) toHand(es, uidOf(s, i));
    const at = (i: number) => es.enc.enemies[i]!;
    for (const [i, fright] of Object.entries(o.loose ?? {})) at(Number(i)).hp = at(Number(i)).maxHp - fright;
    for (const [i, panic] of Object.entries(o.caged ?? {})) putIn(es, c, at(Number(i)).uid, panic);
    o.change?.(es, c);
  }, game);
}
/** The deck's card at a place, as the fight was given it. */
const uidOf = (s: GameState, i: number): CardUid => (Object.keys(s.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b)[i]!;

/** Plays the hand's first card of a kind, on the thing that stood at a place as `of` stood. */
function put(s: GameState, k: KindKey, at?: EnemyUid, game = fixture) {
  return play(s, inHand(s, k, game)[0]!, at ?? null, game);
}
/** The things in the cage, each with its panic, by its place on the board. */
const cagedOf = (s: GameState, game = fixture): Readonly<Record<number, number>> =>
  Object.fromEntries(read(s, game).enc.enemies.flatMap((e, i) => (cageIn(s, game).inCage.includes(e.uid) ? [[i, cageIn(s, game).panic[key(e.uid)] ?? 0]] : [])));
const frights = (s: GameState, game = fixture): number[] => read(s, game).enc.enemies.map((e) => frightOf(s, e.uid, game));
const pushIn = (s: GameState, game = fixture): number => {
  const es = read(s, game);
  return cagePush(cageIn(s, game), cagePort(es, null), ruleCtx(es));
};
const blockIn = (s: GameState): number => read(s).enc.player.block;
const viewIn = (s: GameState, game = fixture): CageView => cageObserve(read(s, game), cageIn(s, game)) as unknown as CageView;

/** Puts Creeped Out on a thing, there from an earlier turn, so it lands with his first card. */
function creepOn(c: CageState, uid: EnemyUid, n: number): void {
  const d = famOf(c, "dread");
  d.creep[key(uid)] = { "-": n };
}

describe("P-clean", () => {
  it("builds every word of its family, each plays and says itself in words of its own, and has no card file of its own", () => {
    expect([...wordsOf("P-clean")].sort()).toEqual([...POOL_WORDS.clean].sort());
    for (const w of wordsOf("P-clean")) expect([w, plays(w), says(w) === w]).toEqual([w, null, false]);
    expect(cardFaults("P-clean")).toEqual([]);
  });
});

// ---- exactly at its nerve --------------------------------------------------------------------------------------------

/** What makes a later card louder, or its noise land more: `quiet` is the noise a quiet card then makes. */
const LOUD_UP: Readonly<Record<string, { readonly down: (es: EncSim, c: CageState) => void; readonly quiet: number }>> = {
  "nothing down": { down: () => {}, quiet: 0 },
  "Make Some Noise! down": { down: (_es, c) => void (c.powers.amp = 1), quiet: 0 },
  "Louder! played": { down: (_es, c) => void (c.louder = 1), quiet: 0 },
  // It makes a quiet card Loud 3, and what stood in the cage hears that as it hears any noise.
  "Up to Eleven down": { down: (_es, c) => void (famOf(c, "volume").loudUp = 3), quiet: 3 },
  "every one of them": {
    down: (_es, c) => {
      c.powers.amp = 2;
      c.louder = 1;
      famOf(c, "volume").loudUp = 3;
    },
    // The counts add (rules.ts `noise`): its own landing, two of Make Some Noise! and one of Louder!.
    quiet: 3 * (1 + 2 + 1),
  },
};

describe("a card on a thing it brings exactly to its nerve, with and without another in the cage, under what makes noise more", () => {
  /** The cards that break a thing clean whatever is down: each with the Fright that leaves the moth just what the card gives it. */
  const CLEAN: readonly (readonly [KindKey, Tier, number])[] = [
    ["surprise", 1, 0],
    ["bump", 0, 3],
    ["bump", 1, 3],
    ["stage_dive", 0, 4],
    ["stage_dive", 1, 4],
    ["lights_out", 1, 1],
  ];
  for (const [k, tier, fright] of CLEAN)
    for (const [name, { down, quiet }] of Object.entries(LOUD_UP))
      it(`${k}${tier > 0 ? "+" : ""}, ${name}: it runs in with no panic`, () => {
        const aimed = k === "surprise" || k === "stage_dive";
        const alone = stand("three", [[k, tier]], { loose: { 0: fright }, change: down });
        expect(cagedOf(put(alone, k, aimed ? thingAt(alone, 0) : undefined).state)[0]).toBe(0);
        const full = stand("three", [[k, tier]], { loose: { 0: fright }, caged: { 2: 0 }, change: down });
        const after = put(full, k, aimed ? thingAt(full, 0) : undefined).state;
        expect([cagedOf(after)[0], cagedOf(after)[2]]).toEqual([0, k === "bump" || k === "stage_dive" ? quiet : 0]);
      });

  it("the plain Surprise! brought to 8 by its own 5 is panicked by its own Loud, which is what its better face takes away", () => {
    const s = stand("three", [["surprise", 0]], { loose: { 0: 3 }, caged: { 2: 0 } });
    expect(cagedOf(put(s, "surprise", thingAt(s, 0)).state)).toEqual({ 0: 1, 2: 1 });
  });
});

// ---- never past its nerve, by every road -----------------------------------------------------------------------------

/** Every road Fright takes in one card beside the card's own words, each at a number no moth can take. */
const ROADS: Readonly<Record<string, Stand>> = {
  Jittery: { change: (es, c) => es.enc.enemies.forEach((e) => (famOf(c, "marks").jittery[key(e.uid)] = 9)) },
  "Jittery under The Seeker's Lamp": { trophies: ["seekers_lamp"], change: (es, c) => es.enc.enemies.forEach((e) => (famOf(c, "marks").jittery[key(e.uid)] = 9)) },
  "Megaphone on 20 Hype": { change: (_es, c) => void ((c.megaphone = 1), (c.hype = 20)) },
  "Creeped Out's landing": { change: (es, c) => es.enc.enemies.forEach((e) => creepOn(c, e.uid, 9)) },
  "Creeped Out's landing under Found Footage": { trophies: ["found_footage"], change: (es, c) => es.enc.enemies.forEach((e) => creepOn(c, e.uid, 9)) },
  "The Stick of Chalk": { change: (_es, c) => void (c.chalk.ready = 20) },
  "the run-in echo": { change: (_es, c) => void (c.powers.echo = 100) },
  "Cornered twice": { change: (es, c) => es.enc.enemies.forEach((e) => (c.cornered[key(e.uid)] = 2)) },
  "all of them": {
    trophies: ["seekers_lamp", "bullhorn"],
    change: (es, c) => {
      for (const e of es.enc.enemies) {
        famOf(c, "marks").jittery[key(e.uid)] = 9;
        creepOn(c, e.uid, 9);
        c.cornered[key(e.uid)] = 2;
      }
      c.megaphone = 2;
      c.hype = 20;
      c.chalk.ready = 20;
      c.powers.echo = 100;
    },
  },
};

describe("a cap holds for every road Fright takes in its card, not only the card's own words", () => {
  for (const [road, o] of Object.entries(ROADS)) {
    for (const [k, tier] of [["bump", 0], ["bump", 1], ["stage_dive", 0], ["stage_dive", 1], ["surprise", 1]] as const)
      it(`${k}${tier > 0 ? "+" : ""} takes nothing past its nerve by ${road}`, () => {
        const s = stand("three", [[k, tier]], { loose: { 0: 7, 1: 2 }, ...o, change: (es, c) => (o.change?.(es, c), void (c.noise = 9)) });
        const after = put(s, k, k === "bump" ? undefined : thingAt(s, 0)).state;
        expect(cagedOf(after)[0]).toBe(0);
        // Whatever else it ran in stands at its nerve too, and nothing loose is past one.
        expect(Object.values(cagedOf(after)).every((p) => p === 0)).toBe(true);
        expect(frights(after).every((f) => f <= MOTH.nerve)).toBe(true);
      });

    it(`Cut to Black leaves a thing 1 short of its nerve by ${road}`, () => {
      const s = stand("three", ["cut_to_black", "surprise"], { loose: { 0: 4 }, ...o });
      const cut = put(s, "cut_to_black").state;
      const after = put(cut, "surprise", thingAt(cut, 0)).state;
      expect([frights(after)[0], cagedOf(after)]).toEqual([MOTH.nerve - 1, {}]);
      expect(frights(after).every((f) => f < MOTH.nerve)).toBe(true);
    });
  }
});

// ---- the cards -------------------------------------------------------------------------------------------------------

describe("Surprise!+: what is past its nerve lands on the loose thing furthest from its nerve", () => {
  it("goes to the one with the most nerve left, and that one takes its Loud beside it", () => {
    const s = stand("three", [["surprise", 1]], { loose: { 0: 4, 1: 2, 2: 0 } });
    const r = put(s, "surprise", thingAt(s, 0));
    // 8 on a thing 4 from its nerve: 4 land there, 4 on the third moth; the card's Loud 1 is on both that are loose.
    expect([cagedOf(r.state), frights(r.state)]).toEqual([{ 0: 0 }, [8, 3, 5]]);
    expect(cageEvents(r.events)).toContain("clean:over:4");
  });

  it("goes on again from a thing it fills, and brings each in with no panic; what no loose thing can take is lost", () => {
    const s = stand("three", [["surprise", 1]], { loose: { 0: 7, 1: 5, 2: 6 } });
    expect(cagedOf(put(s, "surprise", thingAt(s, 0)).state)).toEqual({ 0: 0, 1: 0, 2: 0 });
  });

  it("with no other loose thing, what is past is lost, and none of it reaches the cage", () => {
    const s = stand("moths", [["surprise", 1]], { loose: { 0: 5 }, caged: { 1: 2 } });
    expect(cagedOf(put(s, "surprise", thingAt(s, 0)).state)).toEqual({ 0: 0, 1: 2 });
  });

  it("Megaphone's Fright goes on with the card's own: 12 Hype and 8 on a thing 1 from its nerve", () => {
    const s = stand("eyes", [["surprise", 1]], { loose: { 1: 7 }, change: (_es, c) => void ((c.megaphone = 1), (c.hype = 12)) });
    const after = put(s, "surprise", thingAt(s, 1)).state;
    expect([cagedOf(after), frights(after)]).toEqual([{ 1: 0 }, [12 + 8 - 1 + 1, 8]]);
  });

  it("its noise is still noise: under Up to Eleven its Loud 4 is in the big noise and frightens what is loose", () => {
    const s = stand("eyes", [["surprise", 1]], { caged: { 1: 0 }, change: (_es, c) => void (famOf(c, "volume").loudUp = 3) });
    const after = put(s, "surprise", thingAt(s, 0)).state;
    expect([cageIn(after).noise, frights(after)]).toEqual([4, [8 + 4, 8]]);
  });
});

describe("Put Up Bars+ and Duck+ read the cage as it stands", () => {
  it("Put Up Bars+ puts up 3 more for each thing in the cage with no panic, and none for one that has some", () => {
    for (const [caged, bars] of [[{}, 6], [{ 0: 0 }, 9], [{ 0: 0, 1: 0 }, 12], [{ 0: 0, 1: 1 }, 9], [{ 0: 3, 1: 1 }, 6]] as const) {
      const s = stand("three", [["put_up_bars", 1]], { caged });
      expect([caged, cageIn(put(s, "put_up_bars").state).bars]).toEqual([caged, bars]);
    }
  });

  it("Duck+ halves each thing's panic and gains 2 Block for each it took, on top of its 5", () => {
    for (const [caged, left, block] of [[{}, {}, 5], [{ 0: 0 }, { 0: 0 }, 5], [{ 0: 1 }, { 0: 0 }, 7], [{ 0: 5, 1: 2 }, { 0: 2, 1: 1 }, 5 + 2 * 4]] as const) {
      const s = stand("three", [["duck", 1]], { caged });
      const after = play(s, uidOf(s, 0)).state;
      expect([cagedOf(after), blockIn(after)]).toEqual([left, block]);
    }
  });

  it("each says in the hand what it gives now, and playing it gives that", () => {
    const said = (s: GameState, i: number): string => {
      const enc = observe(fixture, s).screen;
      if (enc.view !== "encounter") throw new Error("no fight");
      return enc.hand.find((c) => c.uid === uidOf(s, i))!.text;
    };
    const s = stand("mixed", [["put_up_bars", 1], ["duck", 1]], { caged: { 0: 0, 1: 0, 2: 7 } });
    expect(said(s, 0)).toBe("Put up 6 bars, and 3 more for each thing in the cage with no panic (12 now). Quiet.");
    expect(cageIn(play(s, uidOf(s, 0)).state).bars).toBe(12);
    // Duck leaves 3 of the 7, so it calms 4.
    expect(said(s, 1)).toContain("Gain 5 Block, and 2 more for each panic calmed (13 now).");
    expect(blockIn(play(s, uidOf(s, 1)).state)).toBe(13);
    const dive = stand("eyes_alone", [["stage_dive", 0]], { change: (_es, c) => void (c.noise = 5) });
    expect(said(dive, 0)).toBe("Frighten a thing 4, and 4 more for each point of big noise this turn (24 now), but never past its nerve. Quiet.");
  });

  it("Duck+ pays for the cage's own panic it takes off, and says so before", () => {
    const s = stand("three", [["duck", 1]], { caged: { 0: 0 }, change: (_es, c) => void (c.own = 5) });
    const after = play(s, uidOf(s, 0)).state;
    // Half of 5, rounded down, stays: it took 3.
    expect([cageIn(after).own, blockIn(after)]).toEqual([2, 5 + 2 * 3]);
    const enc = observe(fixture, s).screen;
    expect(enc.view === "encounter" && enc.hand[0]!.text).toContain("for each panic calmed (11 now)");
  });

  it("a clean break is worth more bars than a panicked one: a Duck first makes the same Put Up Bars+ pay for a thing at 1 panic", () => {
    const s = stand("three", [["put_up_bars", 1], ["duck", 1]], { caged: { 0: 1, 1: 0 } });
    const ducked = play(s, uidOf(s, 1)).state;
    expect([cageIn(put(s, "put_up_bars").state).bars, cageIn(put(ducked, "put_up_bars").state).bars]).toEqual([9, 12]);
  });
});

describe("Bump in the Night brings the room in clean", () => {
  it("frightens every loose thing 5, none past its nerve, and says nothing to the cage", () => {
    for (const tier of TIERS) {
      const s = stand("mixed", [["bump", tier]], { loose: { 0: 2, 1: 10, 2: 0 } });
      const after = put(s, "bump").state;
      expect([cagedOf(after), frights(after)]).toEqual([{ 1: 0 }, [7, 14, 5]]);
    }
  });

  it("its better face puts up 4 bars for each thing that runs in, and for none that stood there", () => {
    const at = (tier: Tier, loose: Readonly<Record<number, number>>, o: Stand = {}) => cageIn(put(stand("three", [["bump", tier]], { loose, ...o }), "bump").state).bars;
    expect([at(0, { 0: 3, 1: 7 }), at(1, { 0: 3, 1: 7 }), at(1, { 0: 2 })]).toEqual([0, 8, 0]);
    expect(at(1, { 0: 3 }, { caged: { 2: 0 } })).toBe(4);
  });

  it("the things Everybody Back In's echo runs in run in because of it too", () => {
    const s = stand("three", [["bump", 1]], { loose: { 0: 7, 1: 1, 2: 1 }, change: (_es, c) => void (c.powers.echo = 33) });
    const after = put(s, "bump").state;
    // Its 5 runs the first in; the echo's 2, a third of its nerve, brings the others from 6 to their 8.
    expect([cagedOf(after), cageIn(after).bars]).toEqual([{ 0: 0, 1: 0, 2: 0 }, 12]);
  });

  it("a later card that runs a thing in puts up none", () => {
    const s = stand("three", [["bump", 1], "surprise"], { loose: { 0: 3, 1: 0 } });
    const bumped = put(s, "bump").state;
    const after = put(bumped, "surprise", thingAt(bumped, 1)).state;
    expect([Object.keys(cagedOf(after)), cageIn(after).bars]).toEqual([["0", "1"], 4]);
  });
});

describe("There, There holds one big clean break", () => {
  it("cannot be played on an empty cage, and says why", () => {
    const s = stand("three", ["there_there"]);
    expect(() => put(s, "there_there")).toThrow(/not legal/);
  });

  it("calms the thing that pushes hardest and no other; the plain face halves the push only of one that had no panic", () => {
    // The Eyes push 11 and the guard 5; the moth's 9 panic makes it the hardest.
    const s = stand("mixed", ["there_there"], { caged: { 0: 0, 1: 2, 2: 9 } });
    const after = put(s, "there_there").state;
    expect([cagedOf(after), pushIn(s), pushIn(after)]).toEqual([{ 0: 0, 1: 2, 2: 0 }, 11 + 7 + 13, 11 + 7 + 4]);
    const again = stand("mixed", ["there_there"], { caged: { 0: 0, 1: 2, 2: 0 } });
    expect(pushIn(put(again, "there_there").state)).toBe(5 + 7 + 4);
  });

  it("the better face calms it and halves its push, whatever panic it had", () => {
    const s = stand("eyes", [["there_there", 1]], { caged: { 0: 40, 1: 0 } });
    const after = put(s, "there_there").state;
    // Half of 11, rounded down, and the moth's 4.
    expect([pushIn(s), pushIn(after), halvedNow(cageIn(after), thingAt(after, 0))]).toEqual([11 + 40 + 4, 5 + 4, true]);
  });

  it("a thing pushes half as hard once a turn: two on one thing halve it once", () => {
    const s = stand("eyes_alone", [["there_there", 1], ["there_there", 1]], { caged: { 0: 0 } });
    const once = put(s, "there_there").state;
    const r = put(once, "there_there");
    expect([pushIn(once), pushIn(r.state)]).toEqual([5, 5]);
    expect(cageEvents(r.events).map((e) => e.split(":").slice(0, 2).join(":"))).toContain("clean:already");
  });

  it("the half is what the door meets: 5 bars shut the Eyes in, and panic that lands after is halved with the rest", () => {
    const s = stand("eyes", [["there_there", 1], "lights_out"], { caged: { 0: 0 }, change: (_es, c) => void (c.bars = 5) });
    const soothed = put(s, "there_there").state;
    expect(viewIn(soothed).door.press).toBe("shut");
    expect(cageIn(endTurn(soothed, "press").state).cells.length).toBe(1);
    const loud = put(soothed, "lights_out").state;
    expect(pushIn(loud)).toBe(Math.floor((EYES.push + 5) / 2));
  });

  it("with Cage Match, in either order, the half is taken first and the fight's push off that", () => {
    const hand: readonly Entry[] = ["there_there", "cage_match"];
    // The Eyes push 11, the guard 5 and the moth 4: halved, the Eyes' 5 and the guard's 5 go off both and the moth's 4 stay.
    const s = stand("mixed", hand, { caged: { 0: 0, 1: 0, 2: 0 } });
    const calmed = put(s, "there_there").state;
    expect([pushIn(calmed), pushIn(put(calmed, "cage_match").state)]).toEqual([5 + 5 + 4, 4]);
    // The fight first leaves the Eyes 6 of their 11: half of the 11, less the 5 it took, is none.
    const fought = put(s, "cage_match").state;
    expect([pushIn(fought), pushIn(put(fought, "there_there").state)]).toEqual([6 + 4, 4]);
  });

  it("it calms that thing and none of the cage's own panic, which is on no thing", () => {
    for (const tier of TIERS) {
      const after = cageIn(put(stand("eyes", [["there_there", tier]], { caged: { 0: 3 }, change: (_es, c) => void (c.own = 4) }), "there_there").state);
      expect([after.panic, after.own]).toEqual([{}, 4]);
    }
  });

  it("it is for the turn: a thing let out and caught again pushes its whole push", () => {
    const s = stand("eyes", [["there_there", 1]], { caged: { 0: 0 } });
    const next = endTurn(put(s, "there_there").state, "press").state;
    const back = edit(next, (es, c) => putIn(es, c, es.enc.enemies[0]!.uid));
    expect(pushIn(back)).toBe(EYES.push);
  });
});

describe("Cut to Black: the cliffhanger", () => {
  it("stops a thing 1 short of its nerve and takes its next move, and the better face puts up 4 bars for each", () => {
    for (const tier of TIERS) {
      const s = stand("three", [["cut_to_black", tier], "surprise", "surprise"], { loose: { 0: 4, 1: 4 } });
      const cut = put(s, "cut_to_black").state;
      const one = put(cut, "surprise", thingAt(cut, 0)).state;
      expect([frights(one), cageIn(one).bars, stoppedNow(cageIn(one), thingAt(one, 0))]).toEqual([[7, 5, 1], 4 * tier, true]);
      const two = put(one, "surprise", thingAt(one, 1)).state;
      expect([frights(two), cagedOf(two), cageIn(two).bars]).toEqual([[7, 7, 2], {}, 8 * tier]);
      // The two that stand at the edge make no move: only the third moth's hit lands.
      const hp = read(two).run.hp;
      const next = endTurn(two, "press").state;
      expect([hp - read(next).run.hp, read(s).enc.piles.exhausted.length, read(cut).enc.piles.exhausted.length]).toEqual([4, 0, 1]);
    }
  });

  it("a thing stops there once a turn: a second card on it puts up no more bars", () => {
    const s = stand("three", [["cut_to_black", 1], "surprise", "surprise"], { loose: { 0: 4 } });
    const cut = put(s, "cut_to_black").state;
    const one = put(cut, "surprise", thingAt(cut, 0)).state;
    const two = put(one, "surprise", thingAt(one, 0)).state;
    expect([frights(two)[0], cageIn(two).bars]).toEqual([7, 4]);
  });

  it("Fright that stops anywhere else stops nothing: the thing keeps its move", () => {
    const s = stand("moth", [["cut_to_black", 1], "surprise"]);
    const after = put(put(s, "cut_to_black").state, "surprise", thingAt(s, 0)).state;
    expect([frights(after), stoppedNow(cageIn(after), thingAt(after, 0)), cageIn(after).bars]).toEqual([[6], false, 0]);
  });

  it("it is for the turn, and the next card then runs the thing in clean", () => {
    const s = stand("three", ["cut_to_black", "surprise", ["bump", 0]], { loose: { 0: 7 } });
    const cut = put(s, "cut_to_black").state;
    const next = endTurn(put(cut, "surprise", thingAt(cut, 0)).state, "press").state;
    const hand = edit(next, (es) => toHand(es, uidOf(s, 2)));
    expect(cagedOf(put(hand, "bump").state)).toEqual({ 0: 0 });
  });

  it("what already stands in the cage is not loose: its panic comes as it did", () => {
    const s = stand("three", ["cut_to_black", "lights_out"], { caged: { 0: 0 } });
    expect(cagedOf(put(put(s, "cut_to_black").state, "lights_out").state)).toEqual({ 0: 5 });
  });

  it("a card that says a thing runs in now runs it in", () => {
    const s = stand("three", ["cut_to_black", "last_one"], { loose: { 0: 7, 1: 1 } });
    expect(Object.keys(cagedOf(put(put(s, "cut_to_black").state, "last_one").state))).toEqual(["0"]);
  });
});

describe("Stage Dive: the big noise's clean finish", () => {
  it("frightens a thing 4, and 4 (6) more for each point of big noise, as far as its nerve", () => {
    for (const [tier, each] of [[0, 4], [1, 6]] as const) {
      const s = stand("eyes_alone", [["stage_dive", tier]], { change: (_es, c) => void (c.noise = 3) });
      expect(frights(put(s, "stage_dive", thingAt(s, 0)).state)).toEqual([4 + 3 * each]);
      const loud = stand("eyes_alone", [["stage_dive", tier]], { change: (_es, c) => void (c.noise = 9) });
      const after = put(loud, "stage_dive", thingAt(loud, 0)).state;
      expect([cagedOf(after), pushIn(after)]).toEqual([{ 0: 0 }, EYES.push]);
    }
  });
});

describe("a noise that makes no panic is still noise", () => {
  it("Lights Out+ is Loud 7: it counts in the big noise, frightens what is loose as far as its nerve, and leaves the cage as it was", () => {
    const s = stand("mixed", [["lights_out", 1]], { loose: { 0: 0, 1: 10 }, caged: { 2: 3 } });
    const after = put(s, "lights_out").state;
    expect([cagedOf(after), frights(after), cageIn(after).noise]).toEqual([{ 1: 0, 2: 3 }, [7, 14, 11], 7]);
    // A Spooked thing takes it twice, and no further than its nerve.
    const spooked = stand("mixed", [["lights_out", 1]], { loose: { 1: 2 }, change: (es, c) => void c.spooked.push(es.enc.enemies[0]!.uid, es.enc.enemies[1]!.uid) });
    expect(frights(put(spooked, "lights_out").state)).toEqual([14, 14, 7]);
  });

  it("the plain Lights Out puts its whole 5 on the cage", () => {
    const s = stand("mixed", [["lights_out", 0]], { caged: { 2: 3 } });
    expect(cagedOf(put(s, "lights_out").state)).toEqual({ 2: 8 });
  });

  it("Make Some Noise!+ adds a noise that makes no panic: the card's own Loud panics, the extra frightens only as far as a nerve", () => {
    for (const [tier, panic] of [[0, 10], [1, 5]] as const) {
      const s = stand("mixed", [["make_noise", tier], "lights_out"], { loose: { 0: 0, 1: 0 }, caged: { 2: 0 } });
      const down = edit(put(s, "make_noise").state, (es, c) => {
        // Its own Loud is behind it: the room as it stood.
        es.enc.enemies.forEach((e, i) => i < 2 && (e.hp = e.maxHp));
        putIn(es, c, es.enc.enemies[2]!.uid);
        c.noise = 0;
      });
      const after = put(down, "lights_out").state;
      expect([frights(after), cageIn(after).noise]).toEqual([[10, 10, 8 + panic], 10]);
      // A guard 7 from its nerve: 10 land, and only what is past its nerve of the card's own 5 is panic: none.
      const near = edit(down, (es) => void (es.enc.enemies[1]!.hp = 7));
      expect(cagedOf(put(near, "lights_out").state)[1]).toBe(tier === 0 ? 3 : 0);
    }
  });

  it("the copies stand beside each other: a plain one's extra panics and a better one's does not", () => {
    const s = stand("mixed", ["lights_out"], { caged: { 2: 0 }, change: (_es, c) => void ((c.powers.amp = 2), (famOf(c, "clean").soft = 1)) });
    const after = put(s, "lights_out").state;
    // The guard takes 14 of the 15, runs in, and has no panic; the moth that stood there has 5 of the card and 5 of the plain copy.
    expect([cagedOf(after), frights(after)[0], cageIn(after).noise]).toEqual([{ 1: 0, 2: 10 }, 15, 15]);
  });

  it("Louder! beside a better one adds its counts, and they panic as the card's own Loud does", () => {
    const s = stand("mixed", ["lights_out"], { caged: { 2: 0 }, change: (_es, c) => void ((c.powers.amp = 1), (c.louder = 2), (famOf(c, "clean").soft = 1)) });
    const after = put(s, "lights_out").state;
    // Loud 5 lands four times, 20: the card's own and Louder!'s two are 15 of it.
    expect([cagedOf(after)[2], cageIn(after).noise]).toEqual([15, 20]);
  });

  it("its own Loud 3 is of the big noise's size, so it counts once more already, and the extra makes no panic", () => {
    const at = (tier: Tier) => cagedOf(put(stand("mixed", [["make_noise", tier]], { caged: { 2: 0 } }), "make_noise").state);
    expect([at(0), at(1)]).toEqual([{ 2: 6 }, { 2: 3 }]);
  });
});

describe("Don't Flinch: a dare on a clean break", () => {
  const game = withRisk(dare);
  const daresIn = (s: GameState): DareState => read(s, game).enc.mech![DARE] as unknown as DareState;
  const taken = (tier: Tier, room: string, o: Stand): GameState => put(stand(room, [["dont_flinch", tier]], o, game), "dont_flinch", undefined, game).state;
  /** The bars that shut any door here. */
  const shut = (o: Stand): Stand => ({ ...o, change: (_es, c) => void (c.bars = 60) });
  const end = (s: GameState): { readonly money: number; readonly owed: number } => {
    const before = read(s, game).run.gold;
    const after = endTurn(s, "press", game).state;
    return { money: read(after, game).run.gold - before, owed: read(s, game).run.hp - read(after, game).run.hp };
  };

  it("opens its dare, gains 12 Block, makes no noise and is used up", () => {
    for (const tier of TIERS) {
      const s = taken(tier, "three", {});
      expect([read(s, game).enc.player.block, frights(s, game), read(s, game).enc.piles.exhausted.length]).toEqual([12, [0, 0, 0], 1]);
      expect(daresIn(s).open.map((d) => [d.pays, d.forfeit, d.clean])).toEqual([[10, 7, { perHead: 5 * tier }]]);
    }
  });

  it("won by a door that shuts with no panic in the cage: 10 prize money, and on the better face 5 more for each head past the first", () => {
    // The eyes keep the room open, so nothing of the case's own pay is in it.
    expect([0, 1].map((t) => end(taken(t as Tier, "mixed", shut({ caged: { 2: 0 } }))).money)).toEqual([10, 10]);
    expect([0, 1].map((t) => end(taken(t as Tier, "mixed", shut({ caged: { 1: 0, 2: 0 } }))).money)).toEqual([10, 15]);
  });

  it("lost by one point of panic in the cage, on however many heads: no money, and 7 health", () => {
    for (const tier of TIERS) {
      const s = taken(tier, "mixed", shut({ caged: { 1: 0, 2: 1 } }));
      const block = edit(s, (es) => void (es.enc.player.block = 99), game);
      expect(end(block)).toEqual({ money: 0, owed: 7 });
    }
  });

  it("lost by the cage's own panic too, with every head in it at its nerve", () => {
    const s = taken(0, "mixed", { caged: { 2: 0 }, change: (_es, c) => void ((c.bars = 60), (c.own = 1)) });
    expect(end(edit(s, (es) => void (es.enc.player.block = 99), game))).toEqual({ money: 0, owed: 7 });
  });

  it("the turn's end says how it will go, before it goes: won clean, lost with panic", () => {
    const seen = (caged: Readonly<Record<number, number>>) => {
      const s = taken(1, "mixed", shut({ caged }));
      return (dare.observe!(read(s, game), read(s, game).enc.mech![DARE] as never) as unknown as { open: readonly { end: string }[] }).open.map((d) => d.end);
    };
    expect([seen({ 2: 0 }), seen({ 2: 1 }), seen({})]).toEqual([["won"], ["lost"], [null]]);
  });
});

describe("the Dread's three better faces", () => {
  const creeps = (s: GameState): number[] => read(s).enc.enemies.map((e) => creepOf(cageIn(s), e.uid));

  it("Trick or Treat+ Spooks every loose thing twice, so its own Loud 2 lands three times", () => {
    // The turn's first card also lands the 2 Creeped Out it gave.
    for (const tier of TIERS) {
      const s = stand("mixed", [["trick_or_treat", tier]]);
      const after = put(s, "trick_or_treat").state;
      expect([frights(after), creeps(after), cageIn(after).spooked.length]).toEqual([Array(3).fill(2 * (2 + tier) + 2), [2, 2, 2], 3 * (1 + tier)]);
    }
  });

  it("Overnight Challenge+ gives Creeped Out with each of the first 2 cards of a turn, and none with the third", () => {
    for (const tier of TIERS) {
      const s = stand("eyes_alone", [["overnight", tier], "take_cover", "take_cover", "take_cover"]);
      const down = put(s, "overnight").state;
      const next = edit(endTurn(down, "press").state, (es) => [1, 2, 3].forEach((i) => toHand(es, uidOf(s, i))));
      const seen: number[][] = [];
      let at = next;
      for (let i = 0; i < 3; i++) {
        at = put(at, "take_cover").state;
        seen.push([creeps(at)[0]! - creeps(next)[0]!, frights(at)[0]! - frights(next)[0]!]);
      }
      // It lands once a turn, with the first card.
      const lands = creeps(next)[0]! + 1;
      expect(seen).toEqual([[1, lands], [1 + tier, lands], [1 + tier, lands]]);
    }
  });

  it("Under the Bed+ frightens it 1 for each Creeped Out on it, its own 4 among them", () => {
    const at = (tier: Tier, had: number) => {
      const s = stand("eyes_alone", [["under_bed", tier]], { change: (es, c) => void (had > 0 && creepOn(c, es.enc.enemies[0]!.uid, had)) });
      const after = put(s, "under_bed", thingAt(s, 0)).state;
      return [creeps(after)[0], frights(after)[0]];
    };
    // The turn's first card also lands what the thing then holds: its own 4, and 9 with 5 there from an earlier turn.
    expect([at(0, 0), at(1, 0), at(0, 5), at(1, 5)]).toEqual([[4, 2 + 4], [4, 4 + 4], [9, 2 + 9], [9, 9 + 9]]);
  });
});

// ---- what the page says is what the fight does -------------------------------------------------------------------------

describe("what the page says of the turn's end after each card is what the turn's end does", () => {
  const CARDS: readonly KindKey[] = ["surprise", "put_up_bars", "duck", "bump", "there_there", "cut_to_black", "stage_dive", "lights_out", "make_noise"];
  for (const k of CARDS)
    it(`${k}, at both faces, over cages that hold and cages that do not`, () => {
      const seen = new Set<string>();
      for (const tier of TIERS)
        for (const bars of [0, 4, 9, 30]) {
          const s = stand("mixed", [[k, tier]], { loose: { 0: 5 }, caged: { 1: 0, 2: 3 }, change: (_es, c) => void ((c.bars = bars), (c.noise = 3)) });
          const after = put(s, k, k === "surprise" || k === "stage_dive" ? thingAt(s, 0) : undefined).state;
          const said = viewIn(after).door.press;
          const done = cageIn(endTurn(after, "press").state);
          seen.add(said);
          expect([k, tier, bars, said]).toEqual([k, tier, bars, done.cells.length > 0 ? "shut" : "burst"]);
        }
      expect([...seen].sort()).toEqual(["burst", "shut"]);
    });
});
