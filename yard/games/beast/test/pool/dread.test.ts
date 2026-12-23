// P-dread's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-6-p-dread.md): the Dread's cards at their
// skeleton's shape, Creeped Out whole (synthesis 9.1: the landing with his first card each turn, credited to the card
// that gave each stack, a burst halving it), each of its words played and said, its six trophies, its count, its worth,
// and the route's spike as synthesis 8.3 works it (L124).

import { describe, expect, it } from "vitest";
import { applyCardEv, cagePush, endOfTurn, kitOf, turnStartRules } from "../../mechanics/cage/rules.ts";
import { at } from "../../mechanics/cage/ops/index.ts";
import type { DreadState } from "../../mechanics/cage/ops/dread.ts";
import { DREAD_TROPHY, creepOf, dread } from "../../mechanics/cage/ops/dread.ts";
import type { CageView } from "../../mechanics/cage/words.ts";
import { cageLine } from "../../mechanics/cage/words.ts";
import { cageCardWorth, cageRelicWorth } from "../../mechanics/cage/value.ts";
import { cage } from "../../mechanics/cage/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { STARTER, kindId } from "../../mechanics/cage/cards.ts";
import { DREAD_KINDS } from "../../mechanics/cage/pool/dread.ts";
import { PLAIN } from "../../content/relics.ts";
import type { CagePort, CageState, TrophyKey } from "../../mechanics/types.ts";
import { key } from "../../mechanics/types.ts";
import { trophyId } from "../../content/keys.ts";
import { game } from "../../content/index.ts";
import type { CardFace, EncSim } from "../../../../packages/core/src/index.ts";
import { cardTextAt } from "../../../../packages/core/src/index.ts";
import type { Room, ThingSpec } from "../helpers/fake-room.ts";
import { ctxOf, fakeRoom, playKind } from "../helpers/fake-room.ts";
import { cageIn, deckOf, edit, endTurn, fightOf, flat, frightOf, play, putIn, read, thingAt, toHand } from "../helpers/cage-fixture.ts";
import { cardFaults, plays, says, spikeFaults, trophyRuleFaults, wordsOf } from "./kit.ts";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, observe } from "../../../../packages/core/src/index.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { encounterState, makeBot, parseFlags, publicModel } from "../../../../packages/sim/src/index.ts";
import { measuringRung } from "../../../../harness/jobs/ladder.ts";
import { PREFIX } from "../../content/keys.ts";
import { act } from "../helpers/cage-fixture.ts";

/** The family's state in a fight's cage, made where it has none. */
const dreadOf = (c: CageState): DreadState => ((c.fam ??= {}).dread ??= dread.fresh() as never) as unknown as DreadState;

/** A loose thing too big to run in: what lands on it is read as its Fright. */
const BIG: ThingSpec = { nerve: 200, push: 5, hit: 6 };

/** A port for a card of uid `uid`, recording every Fright landed with the card it is credited to. */
function portAs(r: Room, uid: number, credits: [number, number, number | null][] = []): CagePort {
  return {
    ...r.port,
    card: () => ({ uid, kind: `card${uid}`, usedUp: false, aimed: false }),
    loseNerveFrom: (thing, n, card) => {
      credits.push([thing, n, card]);
      return r.port.loseNerveFrom(thing, n, card);
    },
  };
}

/** Play a kind on the room as the card `uid`. */
function playAs(r: Room, k: KindKey, target: number | null, uid: number, credits?: [number, number, number | null][]): void {
  const port = portAs(r, uid, credits);
  playKind(r, k, target, (s, _p, ev, n, t, ctx) => applyCardEv(s, port, ev, n, t, ctx));
}

/** His first card of a turn with nothing of its own: only the landing (and no noise) lands. */
function bare(r: Room, port: CagePort = r.port): void {
  r.turn.first = true;
  applyCardEv(r.s, port, "loud", 0, null, r.ctx);
  r.turn.first = false;
}

/** Frighten a thing to its nerve with a bare aimed scare, so it runs in. */
function runIn(r: Room, uid: number): void {
  applyCardEv(r.s, r.port, "aimed", 0, uid, r.ctx);
  applyCardEv(r.s, r.port, "scare", r.thing(uid).left, uid, r.ctx);
  applyCardEv(r.s, r.port, "loud", 0, uid, r.ctx);
}

/** Give a thing n Creeped Out with a bare aimed card (as the card `card`, or none). */
function creep(r: Room, uid: number, n: number, card: number | null = null): void {
  const port = card === null ? r.port : portAs(r, card);
  applyCardEv(r.s, port, "aimed", 0, uid, r.ctx);
  applyCardEv(r.s, port, "creep", n, uid, r.ctx);
}

describe("P-dread", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-dread")).toEqual([]);
  });

  for (const w of wordsOf("P-dread")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-dread")).toEqual([]);
  });

  it("its route's spike is in the pack (L124)", () => {
    expect(spikeFaults("dread")).toEqual([]);
  });

  // Synthesis 9.1 (L122): with his first card each turn, before that card's noise, every loose thing takes its Creeped
  // Out as Fright; the stack stays; a second card that turn lands none.
  it("Creeped Out lands again with his first card each turn, and stays", () => {
    const r = fakeRoom([{ nerve: 40, push: 3 }, { nerve: 40, push: 3 }]);
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    applyCardEv(r.s, r.port, "creep", 4, 1, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, 1, r.ctx);
    const start = r.fright(1);
    turnStartRules(r.s, r.port, r.ctx, 2);
    bare(r);
    expect(r.fright(1)).toBe(start + 4);
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect(r.fright(1)).toBe(start + 4);
    turnStartRules(r.s, r.port, r.ctx, 3);
    bare(r);
    expect([r.fright(1), r.fright(2)]).toEqual([start + 8, 0]);
  });
});

describe("P-dread: each word played", () => {
  it("creep: Under the Bed gives its thing Creeped Out 4 and frightens it 2, and gives the rest nothing", () => {
    const r = fakeRoom([BIG, BIG]);
    playKind(r, "under_bed", 1);
    expect([creepOf(r.s, 1), creepOf(r.s, 2), r.fright(1)]).toEqual([4, 0, 2]);
  });

  it("Cold Spot, first of a turn, gives every loose thing Creeped Out 1, and nothing in the cage", () => {
    const r = fakeRoom([BIG, BIG, { nerve: 10, push: 3, fright: 10 }], { inside: [3] });
    playKind(r, "cold_spot", null);
    expect([creepOf(r.s, 1), creepOf(r.s, 2), creepOf(r.s, 3)]).toEqual([1, 1, 0]);
  });

  it("doubleCreepLoose: Look Behind You frightens its thing and doubles the stack on every loose thing, and none in the cage", () => {
    const r = fakeRoom([BIG, BIG, BIG, { nerve: 10, push: 3, fright: 10 }], { inside: [4] });
    playKind(r, "under_bed", 1);
    playKind(r, "monster_vents", 2);
    const before = [1, 2, 3, 4].map((uid) => creepOf(r.s, uid));
    const fright = r.fright(1);
    playKind(r, "look_behind", 1);
    expect(before.slice(0, 2)).toEqual([4, 3]);
    expect([1, 2, 3, 4].map((uid) => creepOf(r.s, uid))).toEqual([2 * 4, 2 * 3, 0, 0]);
    expect(r.fright(1) - fright).toBe(5 + 1);
  });

  it("doubleCreep: Night Terrors gives 2 and doubles the stack", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "under_bed", 1);
    playKind(r, "night_terrors", 1);
    expect(creepOf(r.s, 1)).toBe((4 + 2) * 2);
  });

  it("haunt: under Overnight Challenge each landing first gives every loose thing 1, so it grows each turn; two copies give 2", () => {
    for (const copies of [1, 2]) {
      const r = fakeRoom([BIG, BIG]);
      for (let i = 0; i < copies; i++) playKind(r, "overnight", null);
      const f0 = r.fright(2);
      turnStartRules(r.s, r.port, r.ctx, 2);
      bare(r);
      expect(r.fright(2) - f0).toBe(copies);
      turnStartRules(r.s, r.port, r.ctx, 3);
      bare(r);
      expect(r.fright(2) - f0).toBe(copies + 2 * copies);
      expect(creepOf(r.s, 2)).toBe(2 * copies);
    }
  });

  it("tickNow: Lights Flicker lands three times the stack now, and the stack is gone", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "under_bed", 1);
    const f0 = r.fright(1);
    playKind(r, "flicker", null);
    expect(r.fright(1) - f0).toBe(4 * 3 + 1);
    expect(creepOf(r.s, 1)).toBe(0);
    expect(cardTextAt({ game, combat: null }, game.content.cards[kindId("flicker")]!, 0)).toBe("All Creeped Out becomes Fright ×3. Put up bars for the push it drives in. Stays until played. Loud 1.");
  });

  // A3 r2 (judge-bold B15): what the cash-in runs in puts up bars of all its push, so the room it runs in at once has a
  // door. Before, three things run in by one Lights Flicker stood against no bars (the round-1 fixer's traces: a door
  // held for 20 to 42 health).
  it("barsOnOwnRun: what Lights Flicker runs in puts up bars of all its push, and a card after it puts up none", () => {
    const r = fakeRoom([{ nerve: 9, push: 3, fright: 5 }, { nerve: 9, push: 4, fright: 5 }, { nerve: 40, push: 9 }]);
    playKind(r, "cold_spot", null);
    const bars = r.s.bars;
    playKind(r, "flicker", null);
    // Each small thing: 5, then Cold Spot's 1 three times over and Lights Flicker's Loud 1: at its nerve, so it runs in and puts up its push.
    expect(r.s.inCage).toEqual([1, 2]);
    const pushed = r.s.inCage.reduce((n, u) => n + kitOf(r.s, r.port, r.ctx).pushOf(r.port.things().find((x) => x.uid === u)!), 0);
    expect(r.s.bars - bars).toBe(pushed);
    expect(cagePush(r.s, r.port, r.ctx) <= r.s.bars).toBe(true);
    // Disarmed as its card is done: the next card's run-in puts up nothing.
    const after = r.s.bars;
    applyCardEv(r.s, r.port, "scare", 40, 3, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, 3, r.ctx);
    expect([r.s.inCage, r.s.bars]).toEqual([[1, 2, 3], after]);
    expect(cardTextAt({ game, combat: null }, game.content.cards[kindId("flicker")]!, 0)).toContain("Put up bars for the push it drives in.");
  });

  // A3 r2 (judge-buildable 3.2; content.fire-census): priced as Fright that lands once, it read under Steel Bars and no player took it.
  it("Nightmare Fuel is worth its growing landings: more than Steel Bars, and its better face more than its plain one", () => {
    const worth = [false, true].map((better) => cageCardWorth(game, kindId("nightmare_fuel"), better));
    expect(worth[0]).toBeGreaterThan(cageCardWorth(game, kindId("steel_bars"), false));
    expect(worth[1]).toBeGreaterThan(worth[0]!);
  });

  it("tickNow with no Creeped Out on what is loose says there is none to read", () => {
    const r = fakeRoom([BIG]);
    applyCardEv(r.s, r.port, "tickNow", 300, null, r.ctx);
    expect(r.said("dread:none")).toHaveLength(1);
  });

  it("scareByCreep: Boo! frightens its thing twice its Creeped Out, and the stack stays", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "under_bed", 1);
    const f0 = r.fright(1);
    playKind(r, "boo", 1);
    expect(r.fright(1) - f0).toBe(4 + 2 * 4 + 2);
    expect(creepOf(r.s, 1)).toBe(4);
  });

  it("creepByFright: Ghost Story gives every loose thing half its Fright as Creeped Out, after its floor", () => {
    const r = fakeRoom([{ ...BIG, fright: 6 }, { ...BIG, fright: 9 }]);
    playKind(r, "ghost_story", null);
    expect([creepOf(r.s, 1), creepOf(r.s, 2)]).toEqual([1 + 3, 1 + 4]);
  });

  it("blockByCreep: Under the Covers gives Block of half the Creeped Out on every loose thing, added up, and the stacks stay", () => {
    const r = fakeRoom([BIG, BIG]);
    creep(r, 1, 4);
    creep(r, 2, 6);
    playKind(r, "under_covers", null);
    expect(r.hero.block).toBe(4 + 5);
    expect([creepOf(r.s, 1), creepOf(r.s, 2)]).toEqual([4, 6]);
  });

  it("copyCreep: Across the Hall copies half its thing's Creeped Out onto every other loose thing", () => {
    const r = fakeRoom([BIG, BIG, BIG]);
    creep(r, 1, 4);
    playKind(r, "across_hall", 1);
    expect([creepOf(r.s, 1), creepOf(r.s, 2), creepOf(r.s, 3)]).toEqual([6, 3, 3]);
  });

  it("contagion: under Contagious a thing that runs in gives every loose thing its Creeped Out", () => {
    const r = fakeRoom([{ nerve: 10, push: 3 }, BIG, BIG]);
    creep(r, 1, 4);
    playKind(r, "contagious", null);
    expect([creepOf(r.s, 1), creepOf(r.s, 2), creepOf(r.s, 3)]).toEqual([5, 1, 1]);
    runIn(r, 1);
    expect(r.s.inCage).toEqual([1]);
    expect([creepOf(r.s, 2), creepOf(r.s, 3)]).toEqual([1 + 5, 1 + 5]);
  });

  // 2026-12-22: against one big thing the kind's stack stood at 10 by the fifth turn, and Nightmare Fuel gave nothing there.
  it("creepGrows: under Nightmare Fuel what the landing did not run in is Creeped Out twice as much, once for each copy (F4)", () => {
    for (const copies of [1, 2]) {
      const by = 2 ** copies;
      const r = fakeRoom([BIG, { nerve: 6, push: 2 }, BIG]);
      for (let i = 0; i < copies; i++) playKind(r, "nightmare_fuel", null);
      creep(r, 1, 3);
      creep(r, 2, 6);
      const lands = [3, 3 * by, 3 * by * by];
      for (const [i, n] of lands.entries()) {
        const f0 = r.fright(1);
        turnStartRules(r.s, r.port, r.ctx, 2 + i);
        bare(r);
        expect(r.fright(1) - f0).toBe(n);
        expect(creepOf(r.s, 1)).toBe(n * by);
      }
      expect(r.s.inCage).toEqual([2]);
      expect([creepOf(r.s, 2), creepOf(r.s, 3)]).toEqual([6, 0]);
    }
  });

  it("creepLeft: under Nightmare Fuel a door leaves the Creeped Out of what it shut in on every loose thing", () => {
    const r = fakeRoom([{ nerve: 6, push: 2 }, BIG]);
    creep(r, 1, 4);
    playKind(r, "nightmare_fuel", null);
    runIn(r, 1);
    applyCardEv(r.s, r.port, "bars", 10, null, r.ctx);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.caged).toEqual([[1]]);
    expect(creepOf(r.s, 2)).toBe(4);
    expect(r.s.fam?.dread?.creep[key(1)]).toBeUndefined();
  });

  // Where a run ends (2026-12-22): the Doorman's second form came in with none of the first one's, and the kind began again.
  it("the Doorman Unlocked comes in with the Creeped Out his first form was shut in with, under Nightmare Fuel alone", () => {
    const unlocked = (fuel: boolean): number => {
      const deck = [{ card: kindId("nightmare_fuel"), upgraded: false, tier: 0 }];
      let s = encounterState(game, { caseId: caseId(`${PREFIX}a3_gate`), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
      const him = thingAt(s, 0);
      s = edit(s, (_es, c) => void (dreadOf(c).creep[key(him)] = { "-": 5 }), game);
      if (fuel) s = act(s, `play:${deckOf(s, "nightmare_fuel")[0]!}`, game).state;
      s = edit(
        s,
        (es, c) => {
          putIn(es, c, him);
          c.bars = 500;
        },
        game,
      );
      s = act(s, "endTurn:press", game).state;
      return creepOf(cageIn(s), thingAt(s, 0));
    };
    expect([unlocked(false), unlocked(true)]).toEqual([0, 10]);
  });

  it("creepGrowsNow: the better Nightmare Fuel doubles every loose thing's Creeped Out as it is played too", () => {
    const r = fakeRoom([BIG, BIG]);
    creep(r, 1, 3);
    applyCardEv(r.s, r.port, "creepGrowsNow", 100, null, r.ctx);
    expect([creepOf(r.s, 1), creepOf(r.s, 2)]).toEqual([6, 0]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    bare(r);
    expect(creepOf(r.s, 1)).toBe(12);
  });

  it("doubleTick: under Double Feature the landing lands once more for each copy (F4)", () => {
    for (const copies of [1, 2]) {
      const r = fakeRoom([BIG]);
      creep(r, 1, 4);
      for (let i = 0; i < copies; i++) playKind(r, "double_feature", null);
      const stack = creepOf(r.s, 1);
      expect(stack).toBe(4 + copies);
      const f0 = r.fright(1);
      turnStartRules(r.s, r.port, r.ctx, 2);
      bare(r);
      expect(r.fright(1) - f0).toBe(stack * (1 + copies));
    }
  });

  it("creepLooseByNoise: Ringing Ears' word gives every loose thing a third of the big noise this turn, rounded down", () => {
    const r = fakeRoom([BIG, BIG], { s: { noise: 10 } });
    applyCardEv(r.s, r.port, "creepLooseByNoise", 33, null, r.ctx);
    expect([creepOf(r.s, 1), creepOf(r.s, 2)]).toEqual([3, 3]);
    applyCardEv(r.s, r.port, "creepLooseByNoise", 50, null, r.ctx);
    expect(creepOf(r.s, 1)).toBe(3 + 5);
  });
});

describe("P-dread: the landing (synthesis 9.1)", () => {
  // LN115: the strength measure and the balance page credit the maker, never the card the landing came with.
  it("each stack lands credited to the card that gave it, and Double Feature's landing to it", () => {
    const r = fakeRoom([BIG]);
    playAs(r, "under_bed", 1, 11);
    playAs(r, "cold_spot", null, 12);
    playAs(r, "double_feature", null, 14);
    turnStartRules(r.s, r.port, r.ctx, 2);
    const credits: [number, number, number | null][] = [];
    bare(r, portAs(r, 13, credits));
    expect(credits).toEqual([
      [1, 4, 11],
      [1, 1, 12],
      [1, 1, 14],
      [1, 6, 14],
    ]);
  });

  // Promise 3: a thing the landing brings to its nerve runs in with that card, after its noise.
  it("a thing the landing brings to its nerve runs in with that card", () => {
    const r = fakeRoom([{ nerve: 6, push: 2 }]);
    playKind(r, "under_bed", 1);
    expect(r.s.inCage).toEqual([]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    bare(r);
    expect(r.s.inCage).toEqual([1]);
  });

  // LN152, LN154: a thing that bursts out is not run straight back in by the same stack every turn.
  it("a burst halves the stacks of what it lets out, rounded down", () => {
    const r = fakeRoom([{ nerve: 10, push: 6 }]);
    creep(r, 1, 5);
    runIn(r, 1);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.inCage).toEqual([]);
    expect(creepOf(r.s, 1)).toBe(2);
    expect(r.said("dread:halved")).toEqual([{ ev: "dread:halved", n: 2, foe: 1 }]);
  });

  it("a burst halves the whole, the parts the cards gave adding up to its half", () => {
    const r = fakeRoom([{ nerve: 10, push: 6 }]);
    creep(r, 1, 4, 11);
    creep(r, 1, 3, 12);
    creep(r, 1, 3, 13);
    runIn(r, 1);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(creepOf(r.s, 1)).toBe(5);
  });

  // The landing is due only where it has something to land, so a first card with nothing to land writes nothing and a
  // used-up card the cage dry-plays is read as before (index.ts `spentForNothing`).
  it("a turn with nothing to land writes nothing: no state, and none for a stack on a thing in the cage", () => {
    const r = fakeRoom([BIG]);
    turnStartRules(r.s, r.port, r.ctx, 1);
    bare(r);
    expect(r.s.fam?.dread).toBeUndefined();
    const r2 = fakeRoom([{ nerve: 10, push: 2 }, BIG]);
    creep(r2, 1, 4);
    runIn(r2, 1);
    turnStartRules(r2.s, r2.port, r2.ctx, 2);
    const before = JSON.stringify(r2.s);
    bare(r2);
    expect(JSON.stringify(r2.s)).toBe(before);
  });

  it("a used-up card that would do nothing is still refused on the first card of a turn with nothing to land", () => {
    const s = fightOf("eyes_alone");
    const es = read(s);
    const nothing = { cost: 0, keywords: ["exhaust"], effect: [{ op: "mech", id: cage.id, ev: "doubleHype", n: 0 }, { op: "mech", id: cage.id, ev: "loud", n: 0 }] } as unknown as CardFace;
    expect(cage.canPlay!(es, es.enc.mech![cage.id]!, es.enc.piles.hand[0]!.uid, nothing)).not.toBeNull();
  });
});

describe("P-dread: its trophies", () => {
  const room = (held: readonly TrophyKey[], specs: readonly ThingSpec[] = [BIG, BIG]): Room => fakeRoom(specs, { ctx: ctxOf({}, held) });

  it("Creepy Doll: every thing starts the fight Creeped Out 2, which lands with the first card of turn 1", () => {
    const r = room(["creepy_doll"]);
    at.init({ s: r.s, port: r.port, ctx: r.ctx, kit: kitOf(r.s, r.port, r.ctx), block: [], ahead: 0 });
    expect([creepOf(r.s, 1), creepOf(r.s, 2)]).toEqual([DREAD_TROPHY.doll, DREAD_TROPHY.doll]);
    turnStartRules(r.s, r.port, r.ctx, 1);
    bare(r);
    expect([r.fright(1), r.fright(2)]).toEqual([DREAD_TROPHY.doll, DREAD_TROPHY.doll]);
  });

  it("Incident Report: each give of Creeped Out gives 1 more", () => {
    const r = room(["bedtime"]);
    playKind(r, "under_bed", 1);
    playKind(r, "cold_spot", null);
    expect([creepOf(r.s, 1), creepOf(r.s, 2)]).toEqual([4 + 1 + 1 + 1, 1 + 1]);
    expect(r.said("dread:bedtime")).toHaveLength(3);
  });

  it("Glow Stick: the first thing he aims at gains 3, and one a burst lets out keeps half its stack and gains 3", () => {
    const r = room(["glow_stick"], [{ nerve: 10, push: 6 }]);
    creep(r, 1, 5);
    expect(creepOf(r.s, 1)).toBe(5 + PLAIN.glow_stick.creep);
    runIn(r, 1);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(creepOf(r.s, 1)).toBe(4 + DREAD_TROPHY.glow);
  });

  it("Night Light: Creeped Out that lands past a thing's nerve makes no panic", () => {
    for (const held of [[], ["night_light"]] as const) {
      const r = room(held, [{ nerve: 6, push: 2, fright: 4 }]);
      creep(r, 1, 5);
      turnStartRules(r.s, r.port, r.ctx, 2);
      bare(r);
      expect(r.s.panic[key(1)] ?? 0).toBe(held.length === 0 ? 3 : 0);
    }
  });

  it("Blackout Curtains: Creeped Out lands once more on a Spooked thing for each Spooked", () => {
    const landed = (held: readonly TrophyKey[]): number => {
      const r = room(held, [BIG]);
      playKind(r, "monster_vents", 1);
      const f0 = r.fright(1);
      turnStartRules(r.s, r.port, r.ctx, 2);
      bare(r);
      return r.fright(1) - f0;
    };
    expect([landed([]), landed(["blackout"])]).toEqual([3, 3 * 2]);
  });

  it("Found Footage: what lands past a nerve goes on to the loose thing with the least nerve left, and a Creeped Out thing pushes 2 more", () => {
    const r = room(["found_footage"], [{ nerve: 6, push: 2, fright: 4 }, { nerve: 20, push: 2, fright: 15 }, BIG]);
    creep(r, 1, 5);
    turnStartRules(r.s, r.port, r.ctx, 2);
    bare(r);
    expect([r.s.panic[key(1)] ?? 0, r.fright(2), r.fright(3)]).toEqual([0, 15 + 3, 0]);
    expect(r.s.inCage).toEqual([1]);
    expect(cagePush(r.s, r.port, r.ctx)).toBe(2 + DREAD_TROPHY.footagePush);
  });

  it("each trophy is worth something to a run, and says its numbers", () => {
    for (const k of ["creepy_doll", "bedtime", "glow_stick", "night_light", "blackout", "found_footage"] as const) {
      expect(cageRelicWorth(game, trophyId(k)), k).toBeGreaterThan(0);
      expect(dread.trophies[k]!.text(game)).toMatch(/^[A-Z].*\.$/);
    }
    expect(dread.trophies.creepy_doll!.text(game)).toContain(`Creeped Out ${DREAD_TROPHY.doll}`);
    expect(dread.trophies.found_footage!.text(game)).toContain(`push ${DREAD_TROPHY.footagePush} more`);
  });
});

describe("P-dread: in a real fight", () => {
  // The pack's own engine: the cage's hooks call the turn's start, the card's Loud step calls the landing, and core's
  // `loseHp` names the card that gave the stack (LN115).
  it("Under the Bed's stack lands with the next turn's first card, credited to Under the Bed, and the count reads it", () => {
    let s = fightOf("eyes_alone", ["under_bed", "surprise", "put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck"]);
    const [ub, first] = [deckOf(s, "under_bed")[0]!, deckOf(s, "surprise")[0]!];
    s = edit(s, (es) => {
      toHand(es, ub);
      toHand(es, first);
    });
    const eyes = thingAt(s, 0);
    s = play(s, first, eyes).state;
    s = play(s, ub, eyes).state;
    expect(frightOf(s, eyes)).toBe(5 + 1 + 2);
    s = endTurn(s, "press").state;
    const bars = deckOf(s, "put_up_bars").find((u) => read(s).enc.piles.hand.some((h) => h.uid === u)) ?? deckOf(s, "put_up_bars")[0]!;
    s = edit(s, (es) => toHand(es, bars));
    const step = play(s, bars);
    expect(frightOf(step.state, eyes)).toBe(8 + 4);
    const hp = flat(step.events).filter((e) => e.e === "hp" && "by" in e && (e as { by?: { card?: number } }).by?.card === ub);
    expect(hp.map((e) => (e as { delta: number }).delta)).toEqual([-4]);
    const count = cage.counts!.find((c) => c.id === "creeped")!;
    const es: EncSim = read(step.state);
    expect((count.read(es, es.enc.mech![cage.id]!) as Record<number, number>)[eyes]).toBe(4);
  });

  // Regression (a first-time player, 2026-12-22): Monster in the Vents as the first card on a clean moth landed 2, its Loud
  // alone, where the same first card in a room with another thing creeped landed its Creeped Out too, and its words
  // promise it: "with your first card each turn it takes this much Fright".
  it("what a turn's first card gives lands with it, whether or not anything was Creeped Out before", () => {
    const first = (clean: boolean): number => {
      let s = fightOf("moths", ["under_bed", "put_up_bars", "put_up_bars", "duck", "duck"]);
      const [a, b] = [thingAt(s, 0), thingAt(s, 1)];
      const ub = deckOf(s, "under_bed")[0]!;
      s = edit(s, (es, c) => {
        toHand(es, ub);
        if (!clean) dreadOf(c).creep[key(b)] = { "-": 1 };
      });
      return frightOf(play(s, ub, a).state, a);
    };
    expect([first(true), first(false)]).toEqual([2 + 4, 2 + 4]);
  });

  it("a second card's gift waits for the next turn's first card", () => {
    let s = fightOf("eyes_alone", ["under_bed", "duck", "put_up_bars", "put_up_bars", "duck"]);
    const [ub, duck] = [deckOf(s, "under_bed")[0]!, deckOf(s, "duck")[0]!];
    s = edit(s, (es) => {
      toHand(es, ub);
      toHand(es, duck);
    });
    s = play(s, duck).state;
    s = play(s, ub, thingAt(s, 0)).state;
    expect(frightOf(s, thingAt(s, 0))).toBe(2);
  });

  // The hover and the bar say what the next card brings, and the next card brings it.
  it("a thing's mark says the Fright the next card lands, and that much lands", () => {
    let s = fightOf("eyes_alone", ["duck", "duck", "put_up_bars", "put_up_bars", "put_up_bars"], { trophies: ["blackout"] });
    const eyes = thingAt(s, 0);
    const [one, two] = deckOf(s, "duck");
    s = edit(s, (es, c) => {
      toHand(es, one!);
      toHand(es, two!);
      dreadOf(c).creep[key(eyes)] = { "-": 3 };
      c.spooked = [eyes];
    });
    const mark = (now: typeof s) => (cage.observe!(read(now), cageIn(now) as never) as unknown as CageView).things[0]!.family.find((m) => m.id === "creeped")!;
    expect([mark(s).lands, mark(s).tip]).toEqual([6, expect.stringContaining("Your next card also gives it 6 Fright")]);
    const before = frightOf(s, eyes);
    s = play(s, one!).state;
    expect(frightOf(s, eyes) - before).toBe(6);
    expect([mark(s).lands, mark(s).tip]).toEqual([undefined, expect.stringContaining("Your first card next turn")]);
    s = play(s, two!).state;
    expect(frightOf(s, eyes) - before).toBe(6);
  });

  it("under Nightmare Fuel a thing's mark says that its Creeped Out doubles, and its number is what lands next turn", () => {
    let s = fightOf("eyes_alone", ["nightmare_fuel", "duck", "put_up_bars", "put_up_bars", "put_up_bars"]);
    const eyes = thingAt(s, 0);
    const [fuel, duck] = [deckOf(s, "nightmare_fuel")[0]!, deckOf(s, "duck")[0]!];
    s = edit(s, (es, c) => {
      toHand(es, fuel);
      dreadOf(c).creep[key(eyes)] = { "-": 3 };
    });
    s = play(s, fuel).state;
    const mark = (now: typeof s) => (cage.observe!(read(now), cageIn(now) as never) as unknown as CageView).things[0]!.family.find((m) => m.id === "creeped")!;
    expect(mark(s).tip).toBe("Your first card next turn also gives it 6 Fright, and then its Creeped Out doubles. So on every turn, until it is shut in.");
    s = edit(endTurn(s, "press").state, (es) => toHand(es, duck));
    const before = frightOf(s, eyes);
    expect(mark(s).lands).toBe(6);
    s = play(s, duck).state;
    expect([frightOf(s, eyes) - before, creepOf(cageIn(s), eyes)]).toEqual([6, 12]);
  });

  it("the stacks on a loose thing are worth something at a search's leaf", () => {
    let s = fightOf("eyes_alone", ["under_bed", "put_up_bars", "put_up_bars", "duck", "duck"]);
    const ub = deckOf(s, "under_bed")[0]!;
    s = edit(s, (es) => toHand(es, ub));
    s = play(s, ub, thingAt(s, 0)).state;
    const c: CageState = cageIn(s);
    expect(dread.value(read(s), c, ctxOf())).toBeGreaterThan(0);
  });
});

describe("P-dread: the leaf", () => {
  /** A moth 4 from its nerve, Creeped Out `n`, and the family's worth of it at a search's leaf under `held`. */
  function leaf(n: number, held: readonly TrophyKey[] = []): number {
    const s = edit(fightOf("moth"), (es, c) => {
      const e = es.enc.enemies[0]!;
      e.hp = 4;
      ((c.fam ??= {}).dread ??= dread.fresh() as never) as unknown;
      (c.fam.dread as unknown as { creep: Record<string, Record<string, number>> }).creep[key(e.uid)] = { "-": n };
    });
    return dread.value(read(s), cageIn(s), ctxOf({}, held));
  }

  // A2 r1's lesson for the leaf: what the next hand meets is priced. A stack past a thing's nerve lands nothing more and
  // runs it in with panic before his hand is played, so the leaf prices it below a stack that fits (the measuring player
  // stacked past the nerve for nothing: 27.6 health lost a fight without the term, 26.1 with it, in scratch).
  it("prices a stack past a thing's nerve below one that fits it, but for Night Light, under which it makes no panic", () => {
    expect(leaf(12)).toBeLessThan(leaf(4));
    expect(leaf(12, ["night_light"])).toBe(leaf(4, ["night_light"]));
  });
});

describe("P-dread: words and worth", () => {
  const text = (k: KindKey, tier: number): string => cardTextAt({ game, combat: null }, game.content.cards[kindId(k)]!, tier);

  // Each card says what its words do, in its own words, at both faces (L52: the words are rendered from the effects).
  it("each card says its Dread words", () => {
    const said: Readonly<Record<keyof typeof DREAD_KINDS, readonly [string, string]>> = {
      under_bed: ["Give a thing Creeped Out 4. Frighten it 2.", "Give a thing Creeped Out 4. Frighten it by its Creeped Out."],
      cold_spot: ["Give every loose thing Creeped Out 1, +1 for every 2 quiet cards played before it this turn.", "Give every loose thing Creeped Out 1, +1 for each quiet card played before it this turn."],
      look_behind: ["Frighten a thing 5. All Creeped Out doubles.", "Frighten a thing 9. All Creeped Out doubles."],
      overnight: ["each turn's first card gives every loose thing Creeped Out 1 before it lands", "your first 2 cards each turn both give every loose thing Creeped Out 1"],
      night_terrors: ["Double its Creeped Out.", "Give a thing Creeped Out 4."],
      flicker: ["All Creeped Out becomes Fright ×3.", "All Creeped Out becomes Fright ×4."],
      boo: ["Frighten it by twice its Creeped Out.", "Frighten it by three times its Creeped Out."],
      ghost_story: ["plus half its Fright", "plus ¾ of its Fright"],
      monster_vents: ["Give a thing Creeped Out 3.", "Give a thing Creeped Out 5."],
      under_covers: ["Gain Block equal to half the loose Creeped Out.", "¾ of the loose Creeped Out"],
      across_hall: ["Copy half its Creeped Out onto the rest.", "Copy ¾ of its Creeped Out"],
      contagious: ["what runs in copies its Creeped Out onto the rest, +1 now.", "what runs in copies 1½ times its Creeped Out onto the rest"],
      nightmare_fuel: ["This fight, Creeped Out doubles as it lands. Each door passes it on.", "Creeped Out doubles now and, this fight, as it lands. Each door passes it on."],
      double_feature: ["Give every loose thing Creeped Out 1. This fight, it lands once more each turn.", "Give every loose thing Creeped Out 3. This fight, it lands once more each turn."],
    };
    for (const [k, [base, better]] of Object.entries(said)) {
      expect(text(k as KindKey, 0), k).toContain(base);
      expect(text(k as KindKey, 1), k).toContain(better);
    }
  });

  it("every event the family tells has a line", () => {
    for (const ev of ["creeped", "bedtime", "doll", "glow", "ticked", "blackout", "cashed", "halved", "footage", "nightLight", "none", "quiet"]) {
      expect(cageLine(`dread:${ev}`, 3, ["Hall Moth 1"]), ev).toMatch(/^[A-Z].*\.$/);
      expect(cageLine(`dread:${ev}`, 3), ev).toMatch(/^[A-Z].*\.$/);
    }
  });

  it("each Dread card is worth its play at both faces", () => {
    for (const k of Object.keys(DREAD_KINDS) as KindKey[]) for (const up of [false, true]) expect(cageCardWorth(game, kindId(k), up), `${k} ${up}`).toBeGreaterThan(0);
  });
});

// The Dread's spike as synthesis 8.3 works it (L124, B5.24-routes): two Under the Bed on the boss on turn 1, Overnight
// Challenge then Night Terrors on turn 2, the landing with turn 3's first card, then Lights Flicker cashes the stack.
describe("P-dread: the route's spike", () => {
  it("8 on turn 1, 22 on turn 2, 23 landed with turn 3's first card, and Lights Flicker lands three times the stack", () => {
    const r = fakeRoom([{ nerve: 400, push: 10, hit: 12 }]);
    turnStartRules(r.s, r.port, r.ctx, 1);
    playKind(r, "under_bed", 1);
    playKind(r, "under_bed", 1);
    expect(creepOf(r.s, 1)).toBe(8);
    turnStartRules(r.s, r.port, r.ctx, 2);
    r.turn.first = true;
    playKind(r, "overnight", null);
    r.turn.first = false;
    playKind(r, "night_terrors", 1);
    expect(creepOf(r.s, 1)).toBe(22);
    turnStartRules(r.s, r.port, r.ctx, 3);
    const f0 = r.fright(1);
    bare(r);
    expect(r.fright(1) - f0).toBe(23);
    const f1 = r.fright(1);
    playKind(r, "flicker", null);
    expect(r.fright(1) - f1).toBe(23 * 3 + 1);
  });
});

// P6: a card is done when a player fires it. The measuring player (harness/jobs/ladder.ts `measuringRung`), which every
// later measure plays by, on a room of the pack with the hand named, aims each Dread reader and multiplier at the thing
// whose Creeped Out it reads, never at the one with none.
describe("P-dread: the measuring player fires the Dread", () => {
  const manifest = readManifest("beast");
  const bot = () => makeBot(game, parseFlags(["--game", "beast", ...measuringRung(manifest)!.flags]).spec);

  /**
   * The room `fight` dealt with `hand` in hand over the first deck, each thing Creeped Out as `creep` says, front first. The
   * player looks one turn on (packages/sim/src/next-turn.ts): with nothing to draw, next turn's hand was the same one card
   * and no bars, so a thing near its nerve could only burst out (2026-12-22).
   */
  function position(fight: string, hand: readonly KindKey[], creep: readonly number[]): GameState {
    const deck = [...hand, ...STARTER].map((k) => ({ card: kindId(k), upgraded: false, tier: 0 }));
    const s0 = encounterState(game, { caseId: caseId(`${PREFIX}${fight}`), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: game.content.economy.maxHp }, 1);
    return edit(
      s0,
      (es, c) => {
        const uids = (Object.keys(es.run.deck).map(Number) as CardUid[]).sort((a, b) => a - b);
        es.enc.piles.hand = uids.slice(0, hand.length).map((uid) => ({ uid, paired: false }));
        es.enc.piles.unseen = uids.slice(hand.length);
        es.enc.piles.discard = [];
        es.enc.piles.window = [];
        // A card came before these this turn: Creeped Out has landed, and the reader is aimed for what it reads.
        es.enc.turnState.played = 1;
        es.enc.enemies.forEach((e, i) => {
          const n = creep[i] ?? 0;
          if (n > 0) (((c.fam ??= {}).dread ??= dread.fresh() as never) as { creep: Record<string, Record<string, number>> }).creep[key(e.uid)] = { "-": n };
        });
      },
      game,
    );
  }

  /** The cards the player plays this turn, each as `kind@N` (its thing's place, from 1) where it is aimed. */
  function plays(s0: GameState): string[] {
    const b = bot();
    b.reset();
    const places = new Map((s0.screen.screen === "encounter" ? s0.screen.enc.enemies : []).map((e, i) => [e.uid as number, i + 1]));
    const out: string[] = [];
    let s = s0;
    for (let i = 0; i < 20; i++) {
      if (s.screen.screen !== "encounter" || s.screen.enc.outcome !== null) return out;
      const d = b.decide(observe(game, s), publicModel(game, s));
      if (d.key.startsWith("endTurn:")) return out;
      const m = /^play:(\d+)(?::e(\d+))?/.exec(d.key);
      if (m !== null) out.push(`${s.run.deck[Number(m[1]) as CardUid]!.card.slice(PREFIX.length)}${m[2] === undefined ? "" : `@${places.get(Number(m[2]))}`}`);
      s = act(s, d.key, game).state;
    }
    return out;
  }

  // Two of the Same Thing (Side by Side), of one nerve, the second Creeped Out: the reader and the multiplier go where the stack is. (On a
  // small thing the stack it would double already runs it in, so the leaf rightly prices a fresh big thing over it.)
  it("Boo! at the Same Thing Creeped Out 5, not at its twin with none", () => {
    expect(plays(position("pair", ["boo"], [0, 5]))).toEqual(["boo@2"]);
  }, 60_000);

  it("Night Terrors on the Same Thing Creeped Out 3, not on its twin with none", () => {
    expect(plays(position("pair", ["night_terrors"], [0, 3]))).toEqual(["night_terrors@2"]);
  }, 60_000);

  it("Across the Hall from the moth Creeped Out 6, so the room gains its half", () => {
    expect(plays(position("moths", ["across_hall"], [0, 6, 0]))).toEqual(["across_hall@2"]);
  }, 60_000);
});
