// P-trophies's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/contract.md and results/A3/r1/p0/synthesis.md 6): every
// trophy as a relic of the pack at its rarity, with no words written by hand; each rule of the twenty trophies on the
// cage's shared counts played on a fake room through the cage's own rules (rules.ts calls the families' points); each
// one's words rendered from the numbers its rule reads; its worth a fight; and the four that core's passives act, played
// in the pack. The contract's four tests (the kit's) stand first.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { caseId, economyValue, encSim, createLog, relicText } from "../../../../packages/core/src/index.ts";
import { PRIOR_RATES, encounterState, relicFeatures } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { trophyId } from "../../content/keys.ts";
import { LOCKER_DRAWS, LOCKER_TEN, LOUD_AGAIN, PLAIN, RELICS, TROPHIES as RELIC_TROPHIES, TROPHY_NUMBERS, TROPHY_PASSIVES } from "../../content/relics.ts";
import { TROPHIES } from "../../content/pool/skeleton.ts";
import { PREFIX, kindId } from "../../mechanics/cage/cards.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { cage } from "../../mechanics/cage/index.ts";
import { at, famOf, trophyRule } from "../../mechanics/cage/ops/index.ts";
import { applyCardEv, endOfTurn, hypeRead, pushOf, turnStartRules } from "../../mechanics/cage/rules.ts";
import { cageTuning } from "../../mechanics/cage/tuning.ts";
import { cageLine } from "../../mechanics/cage/words.ts";
import { cageRelicWorth } from "../../mechanics/cage/value.ts";
import type { Cell, TrophyKey } from "../../mechanics/types.ts";
import { CAGE, TROPHY_KEYS } from "../../mechanics/types.ts";
import { STARTER_DECK, cageIn, edit, endTurn, fightOf, putIn, read } from "../helpers/cage-fixture.ts";
import { ctxOf, fakeRoom, playKind } from "../helpers/fake-room.ts";
import type { RoomOpts, ThingSpec } from "../helpers/fake-room.ts";
import { cardFaults, plays, relicsMissing, says, trophyRuleFaults, trophiesOf, wordsOf } from "./kit.ts";

describe("P-trophies", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-trophies")).toEqual([]);
  });

  for (const w of wordsOf("P-trophies")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-trophies")).toEqual([]);
  });

  it("every trophy of the skeleton has its relic in the pack, at its rarity (the bosses' and the opening's among them)", () => {
    expect(relicsMissing()).toEqual([]);
  });
});

// ---- the relics ---------------------------------------------------------------------------------------------------------

const SKELETON_KEYS = Object.keys(TROPHIES) as (keyof typeof TROPHIES)[];
const relicOf = (k: TrophyKey) => game.content.relics[trophyId(k)];
/** The twenty-three trophies on the cage's shared counts (A3 r2 adds The Loud Hawk, 2026-12-22 The Padded Cage and Double or Nothing, 2026-12-24 Running Commentary): the skeleton gives them to P-trophies, and core's passives act none of them. */
const SHARED = trophiesOf("P-trophies").filter((k) => TROPHY_PASSIVES[k] === undefined);
const CORE = trophiesOf("P-trophies").filter((k) => TROPHY_PASSIVES[k] !== undefined);

describe("P-trophies: the relics", () => {
  it("holds every trophy key once, and only those (types.ts TROPHY_KEYS, the skeleton's)", () => {
    expect(RELICS.map((r) => r.id)).toEqual(TROPHY_KEYS.map(trophyId));
    expect([...TROPHY_KEYS].sort()).toEqual([...SKELETON_KEYS].sort());
    expect(SHARED).toHaveLength(23);
    expect([...CORE].sort()).toEqual(["clipboard", "reading_glasses", "snack_bag", "sticky_note"]);
  });

  it("gives each trophy the skeleton's name and rarity: 17 common, 19 uncommon, 12 rare, 10 boss, none of the Shop's own yet", () => {
    for (const k of SKELETON_KEYS) expect([k, relicOf(k)?.name, relicOf(k)?.rarity]).toEqual([k, TROPHIES[k].name, TROPHIES[k].rarity]);
    const count = (r: string): number => RELICS.filter((x) => x.rarity === r).length;
    expect([count("common"), count("uncommon"), count("rare"), count("boss"), count("fence")]).toEqual([17, 19, 12, 10, 0]);
  });

  it("writes no trophy's words by hand: each is rendered from its data (TT-0.3)", () => {
    for (const r of RELICS) expect([r.name, r.says]).toEqual([r.name, undefined]);
  });

  it("carries on each relic the numbers its rule and its words read (RelicDef.mech)", () => {
    for (const [k, n] of Object.entries(TROPHY_NUMBERS)) expect([k, relicOf(k as TrophyKey)?.mech]).toEqual([k, n]);
    // Eric's Toy's one number is the plain rule's (mechanics/cage/plain.ts).
    for (const k of SHARED) expect([k, k in TROPHY_NUMBERS || k in PLAIN]).toEqual([k, true]);
  });

  it("gives the four core acts their passives, and every other trophy none: the cage and the dare read it by id", () => {
    for (const k of TROPHY_KEYS) {
      const p = relicOf(k)!.passives;
      const acted = p.triggers.length + p.statics.length > 0;
      expect([k, acted]).toEqual([k, CORE.includes(k)]);
    }
  });

  it("opens the run on three of the storeroom's ten, drawn by the run (synthesis 6; A3 r2, ask A3-nan-draw)", () => {
    const opening = SKELETON_KEYS.filter((k) => TROPHIES[k].opening);
    expect([...LOCKER_TEN].sort()).toEqual([...opening].sort());
    expect(game.content.firstChoice?.relics).toEqual(LOCKER_TEN.map(trophyId));
    expect(game.content.firstChoice?.drawRelics).toBe(LOCKER_DRAWS);
  });

  // Fails until every builder words its trophies from data (TT-0.3): the probe's thirteen P-rules', the families' their own.
  it("every trophy of the pack says what it does in a sentence of its own", () => {
    const blank = RELICS.filter((r) => !/^[A-Z].*[.!]$/.test(relicText({ game, combat: null }, r))).map((r) => r.name);
    expect(blank).toEqual([]);
  });
});

// ---- the rules, played --------------------------------------------------------------------------------------------------

const MOTH: ThingSpec = { nerve: 8, push: 4, hit: 4 };
const room = (held: readonly TrophyKey[], specs: readonly ThingSpec[] = [MOTH, MOTH], opts: RoomOpts = {}) => fakeRoom(specs, { ctx: ctxOf({}, held), ...opts });
const cell = (heads: number, hundred = false): Cell => ({ heads, kinds: Array.from({ length: heads }, () => "moth"), classes: [], row: 0, hundred });
/** A fight's start as the cage runs it: the families' `init` with the block, then the first turn's start. */
function start(r: ReturnType<typeof room>, block: readonly Cell[] = []): void {
  at.init({ s: r.s, port: r.port, ctx: r.ctx, kit: null as never, block });
  turnStartRules(r.s, r.port, r.ctx, 1);
}
const told = (r: ReturnType<typeof room>, k: TrophyKey): number[] => r.said(`trophies:${k}`).map((e) => e.n);

describe("P-trophies: the rules, played on a fake room", () => {
  it("Eric's Toy: the first turn starts with its noise, which counts in that turn's Loud, and the next turn does not", () => {
    const r = room(["boombox"]);
    start(r);
    expect([r.s.noise, r.fright(1)]).toEqual([PLAIN.boombox.loud, PLAIN.boombox.loud]);
    expect(r.said("plain:boombox").map((e) => e.n)).toEqual([PLAIN.boombox.loud]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.s.noise).toBe(0);
  });

  it("Complete Multitool: each fight starts with its bars up", () => {
    const r = room(["toolbox"]);
    start(r);
    expect(r.s.bars).toBe(TROPHY_NUMBERS.toolbox.bars);
  });

  // A3 r2 (judge-sameness 5, LN171): Block, not bars, so the tally has a job no bar card already does.
  it("The Tally Wall: some Block as a fight starts, and more for every five things shut in this run, whatever cells they stand in", () => {
    const r = room(["tally_wall"]);
    start(r, [...Array.from({ length: 11 }, () => cell(1)), cell(1, true)]);
    expect([r.hero.block, r.s.bars]).toEqual([TROPHY_NUMBERS.tally_wall.base + 2 * TROPHY_NUMBERS.tally_wall.block, 0]);
    const few = room(["tally_wall"]);
    start(few, [cell(1, true), cell(1), cell(1), cell(1)]);
    expect(few.hero.block).toBe(TROPHY_NUMBERS.tally_wall.base);
    const none = room([]);
    start(none, Array.from({ length: 12 }, () => cell(1)));
    expect(none.hero.block).toBe(0);
  });

  // A3 r2 (judge-bold B17): no threshold; a block of small cells pays its biggest, where "three heads or more" paid none.
  it("Studio Audience: its Hype for each head in the block's biggest cell", () => {
    const r = room(["studio_audience"]);
    start(r, [cell(3), cell(2), cell(4), cell(1, true)]);
    expect(r.s.hype).toBe(4 * TROPHY_NUMBERS.studio_audience.hype);
    const small = room(["studio_audience"]);
    start(small, [cell(2), cell(1)]);
    expect(small.s.hype).toBe(2 * TROPHY_NUMBERS.studio_audience.hype);
  });

  // 2026-12-22 (the trophies round): it showed the intents of things that hide, the same small help to every deck.
  it("Icicles: what runs in puts up a bar, and one more for each Creeped Out on it", () => {
    const r = room(["night_vision"], [MOTH, MOTH, { ...MOTH, nerve: 30 }]);
    famOf(r.s, "dread").creep = { "1": { "-": 6 }, "3": { "-": 4 } };
    applyCardEv(r.s, r.port, "scareLoose", MOTH.nerve, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect(r.s.inCage).toEqual([1, 2]);
    expect([r.s.bars, r.said("trophies:night_vision")]).toEqual([8, [{ ev: "trophies:night_vision", n: 7, foe: 1 }, { ev: "trophies:night_vision", n: 1, foe: 2 }]]);
  });

  it("Echo Chamber: half a turn's Loud, rounded down, lands again as the next starts and counts in it, and never a third time", () => {
    const r = room(["echo_chamber"], [{ nerve: 90, push: 3 }]);
    start(r);
    applyCardEv(r.s, r.port, "loud", 7, null, r.ctx);
    endOfTurn(r.s, r.port, "press", r.ctx);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect([r.s.noise, r.fright(1)]).toEqual([3, 7 + 3]);
    endOfTurn(r.s, r.port, "press", r.ctx);
    turnStartRules(r.s, r.port, r.ctx, 3);
    expect([r.s.noise, r.fright(1), told(r, "echo_chamber")]).toEqual([0, 7 + 3, [3]]);
  });

  it("Teleprompter: at a turn's start, a card for every 10 Hype he holds", () => {
    const r = room(["teleprompter"], [MOTH], { s: { hype: 25 } });
    turnStartRules(r.s, r.port, r.ctx, 3);
    expect(r.hero.hand).toBe(2);
    expect(told(r, "teleprompter")).toEqual([2]);
  });

  it("Whistle: a card of Loud 3 or more puts up its bars as its noise lands, and a smaller one as a fight's first alone", () => {
    const r = room(["whistle"]);
    applyCardEv(r.s, r.port, "loud", r.ctx.t.bigLoud, null, r.ctx);
    expect(r.s.bars).toBe(TROPHY_NUMBERS.whistle.bars);
    applyCardEv(r.s, r.port, "loud", r.ctx.t.bigLoud - 1, null, r.ctx);
    expect(r.s.bars).toBe(TROPHY_NUMBERS.whistle.bars);
    const small = room(["whistle"]);
    for (const _ of [1, 2]) applyCardEv(small.s, small.port, "loud", small.ctx.t.bigLoud - 1, null, small.ctx);
    expect(small.s.bars).toBe(PLAIN.whistle.bars);
  });

  // 2026-12-22: the Loud as it lands, so what lifts a card's Loud lifts its Block.
  it("The Padded Cage: a card of Loud 3 or more gives its Loud in Block, The Bullhorn's 1 more with it; a smaller one gives none", () => {
    for (const [held, loud] of [[["padded"], 4], [["padded", "bullhorn"], 5]] as const) {
      const r = room(held);
      applyCardEv(r.s, r.port, "loud", 4, null, r.ctx);
      expect([held, r.hero.block, told(r, "padded")]).toEqual([held, loud, [loud]]);
    }
    const r = room(["padded"]);
    applyCardEv(r.s, r.port, "loud", r.ctx.t.bigLoud - 1, null, r.ctx);
    expect([r.hero.block, told(r, "padded")]).toEqual([0, []]);
  });

  // 2026-12-22: the gain that brings him to 10 is plain, and every one after it counts twice until he spends under it.
  it("Double or Nothing: with 10 Hype or more, what he gains counts twice; the gain that gets him there does not", () => {
    const r = room(["double"], [MOTH], { s: { hype: 6 } });
    const gain = (n: number): number => {
      const before = r.s.hype;
      applyCardEv(r.s, r.port, "hype", n, null, r.ctx);
      return r.s.hype - before;
    };
    expect([gain(4), gain(4), gain(1)]).toEqual([4, 8, 2]);
    expect(told(r, "double")).toEqual([4, 1]);
    r.s.hype = TROPHY_NUMBERS.double.at - 1;
    expect(gain(3)).toBe(3);
  });

  it("Double or Nothing: a gain a trophy gives counts twice too, and Bodyguards reads the whole of it", () => {
    const r = room(["double", "foam_finger"], [{ ...MOTH, fright: 7 }, { ...MOTH, fright: 7 }], { s: { hype: 20 } });
    applyCardEv(r.s, r.port, "hypeBlock", 1, null, r.ctx);
    applyCardEv(r.s, r.port, "scareLoose", 1, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect([r.s.hype, r.hero.block]).toEqual([20 + 2 * TROPHY_NUMBERS.foam_finger.hype, 2 * TROPHY_NUMBERS.foam_finger.hype]);
  });

  it("Second Camera: a card counts his Hype twice, one that spends it too, and every aimed card is Loud 1 more", () => {
    const aimed = { uid: 9, kind: "surprise", usedUp: false, aimed: true };
    const r = room(["second_camera"], [MOTH, MOTH], { s: { hype: 5 }, card: aimed });
    expect(hypeRead(r.s, r.ctx)).toBe(10);
    applyCardEv(r.s, r.port, "loud", 1, null, r.ctx);
    expect(r.fright(1)).toBe(1 + TROPHY_NUMBERS.second_camera.loud);
    const plain = room(["second_camera"], [MOTH], { card: { ...aimed, aimed: false } });
    applyCardEv(plain.s, plain.port, "loud", 1, null, plain.ctx);
    expect(plain.fright(1)).toBe(1);
    const before = r.hero.block;
    applyCardEv(r.s, r.port, "cooldown", 1, null, r.ctx);
    expect([r.s.hype, r.hero.block - before]).toEqual([0, 10]);
  });

  it("Prop Box: an aimed card frightens its thing 1 more, and 2 more for each of its statuses and marks", () => {
    const r = room(["prop_box"], [MOTH, MOTH], { s: { spooked: [1], prized: [1], cornered: { "1": 1 } } });
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    expect(r.fright(1)).toBe(TROPHY_NUMBERS.prop_box.base + 3 * TROPHY_NUMBERS.prop_box.fright);
    applyCardEv(r.s, r.port, "aimed", 0, 2, r.ctx);
    expect(r.fright(2)).toBe(TROPHY_NUMBERS.prop_box.base);
  });

  // 2026-12-24: it marked the fight's first things and made each such mark count three times, and was read three times.
  it("The Seeker's Lamp: each card aimed frightens 3 more, and a thing aimed at pushes 2 more, once however often it is aimed at", () => {
    const r = room(["seekers_lamp"], [MOTH, MOTH, MOTH]);
    for (const uid of [1, 1, 2]) applyCardEv(r.s, r.port, "aimed", 0, uid, r.ctx);
    expect([r.fright(1), r.fright(2), r.fright(3)]).toEqual([2 * TROPHY_NUMBERS.seekers_lamp.fright, TROPHY_NUMBERS.seekers_lamp.fright, 0]);
    const [one, , three] = r.port.things();
    expect(pushOf(r.s, r.port, r.ctx, one!)).toBe(MOTH.push + TROPHY_NUMBERS.seekers_lamp.push);
    expect(pushOf(r.s, r.port, r.ctx, three!)).toBe(MOTH.push);
  });

  // 2026-12-22: only what a card counts grows: a door's heads, a cell's and what they pay stay as they are.
  it("Platypus Accountant: a card that counts heads in the cage counts 2 more, on an empty cage too; the cage's own heads stay as they are", () => {
    const blockOf = (inside: readonly number[], held: readonly TrophyKey[]) => {
      const r = room(held, [MOTH, MOTH], { inside });
      applyCardEv(r.s, r.port, "blockByHeads", 3, null, r.ctx);
      return [r.hero.block, told(r, "clicker"), r.said("idle").length];
    };
    expect([blockOf([1], []), blockOf([1], ["clicker"])]).toEqual([[3, [], 0], [9, [2], 0]]);
    expect([blockOf([], []), blockOf([], ["clicker"])]).toEqual([[0, [], 1], [6, [2], 0]]);
    const draws = room(["clicker"], [MOTH], { inside: [1] });
    applyCardEv(draws.s, draws.port, "drawByHeads", 1, null, draws.ctx);
    expect(draws.hero.hand).toBe(3);
    const shut = room(["clicker"], [MOTH], { inside: [1], s: { bars: 20 } });
    endOfTurn(shut.s, shut.port, "press", shut.ctx);
    expect(shut.s.cells.map((c) => c.heads)).toEqual([1]);
  });

  // A3 r2 (judge-sameness 1.4): Foam Finger pays for the run-in after another this turn, not for every run-in (The
  // Crowd Goes Wild's count); the first of a turn pays nothing, and a new turn starts the count again.
  it("Foam Finger: each thing that runs in after another this turn gives Hype", () => {
    const r = room(["foam_finger"], [{ ...MOTH, fright: 7 }, { ...MOTH, fright: 7 }, { ...MOTH, fright: 7 }]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    applyCardEv(r.s, r.port, "scareLoose", 1, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect(r.s.inCage).toEqual([1, 2, 3]);
    expect(r.s.hype).toBe(2 * TROPHY_NUMBERS.foam_finger.hype);
    const lone = room(["foam_finger"], [{ ...MOTH, fright: 7 }, MOTH]);
    turnStartRules(lone.s, lone.port, lone.ctx, 2);
    applyCardEv(lone.s, lone.port, "scare", 1, 1, lone.ctx);
    applyCardEv(lone.s, lone.port, "loud", 0, 1, lone.ctx);
    expect([lone.s.inCage, lone.s.hype]).toEqual([[1], 0]);
  });

  it("The Loud Hawk: every Loud, however small, lands twice in the cage and once on what is loose", () => {
    const r = room(["feedback_loop"], [{ nerve: 40, push: 3 }, MOTH], { inside: [2] });
    turnStartRules(r.s, r.port, r.ctx, 2);
    const caged = r.fright(2);
    for (const n of [1, 3]) applyCardEv(r.s, r.port, "loud", n, null, r.ctx);
    expect([r.s.noise, r.fright(1), r.fright(2) - caged]).toEqual([4, 4, 8]);
  });

  // 2026-12-24: it carried the count from turn to turn, unseen, and the count never fell.
  it("The Loud Hawk: all of a turn's Loud lands again as the next starts and counts in it, and nothing piles up", () => {
    const over = (held: readonly TrophyKey[]): readonly (readonly [number, number])[] => {
      const r = room(held, [{ nerve: 90, push: 3 }]);
      turnStartRules(r.s, r.port, r.ctx, 2);
      return [4, 1, 0].map((n, i) => {
        if (n > 0) applyCardEv(r.s, r.port, "loud", n, null, r.ctx);
        endOfTurn(r.s, r.port, "press", r.ctx);
        turnStartRules(r.s, r.port, r.ctx, 3 + i);
        return [r.s.noise, r.fright(1)] as const;
      });
    };
    expect(over(["feedback_loop"])).toEqual([[4, 8], [1, 10], [0, 10]]);
    // Held with Echo Chamber, each lands its own share.
    expect(over(["echo_chamber", "feedback_loop"])).toEqual([[4 + 2, 10], [1, 12], [0, 12]]);
  });

  it("Running Commentary: each turn's first aimed card is Loud 2 more and draws a card, and no other is", () => {
    const aimed = { uid: 9, kind: "beast_surprise", usedUp: false, aimed: true };
    const r = room(["commentary"], [{ nerve: 90, push: 3 }], { card: aimed });
    turnStartRules(r.s, r.port, r.ctx, 2);
    const seen = [1, 2].map(() => {
      const f = r.fright(1);
      playKind(r, "surprise", 1);
      return [r.fright(1) - f, told(r, "commentary").length];
    });
    expect(seen).toEqual([[5 + 1 + TROPHY_NUMBERS.commentary.loud, 1], [5 + 1, 1]]);
  });

  // A3 r2 referee (G4): the sentence of the turn's Loud left out The Loud Hawk. Every trophy that makes a Loud of its own is
  // named, from the pack.
  it("the sentence of the turn's Loud names every trophy that lands one as a turn starts, The Loud Hawk among them", () => {
    expect(LOUD_AGAIN).toEqual(["echo_chamber", "feedback_loop"]);
    const says = cage.counts!.find((c) => c.id === "noise")!.says;
    for (const k of ["boombox", ...LOUD_AGAIN] as const) expect([k, says.includes(RELIC_TROPHIES[k].name)]).toEqual([k, true]);
  });

  // 2026-12-22: the bars as the turn ends, before the door takes them; with nothing in the cage they stay for the next turn.
  it("Hard Hat: as a turn ends, 1 Block for every 10 bars up, whether a door takes them or no one is in", () => {
    const blockOf = (bars: number, inside: readonly number[]): readonly (number | readonly number[])[] => {
      const r = room(["hard_hat"], [MOTH, MOTH], { inside, s: { bars } });
      endOfTurn(r.s, r.port, "press", r.ctx);
      return [r.hero.block, told(r, "hard_hat")];
    };
    expect([blockOf(9, []), blockOf(10, []), blockOf(39, []), blockOf(39, [1])]).toEqual([[0, []], [1, [1]], [3, [3]], [3, [3]]]);
  });

  it("Hard Hat: each card that puts up bars gives 2 Block, and no other card does", () => {
    const r = room(["hard_hat"], [MOTH]);
    playKind(r, "put_up_bars");
    playKind(r, "surprise", 1);
    playKind(r, "put_up_bars");
    expect([r.hero.block, r.said("plain:hard_hat").length]).toEqual([4, 2]);
  });

  it("Folding Fence: a door leaves 2 bars standing for each head it shuts on", () => {
    const r = room(["folding_chairs"], [MOTH, MOTH], { inside: [1, 2], s: { bars: 8 } });
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.caged).toEqual([[1, 2]]);
    expect(r.s.bars).toBe(2 * TROPHY_NUMBERS.folding_chairs.bars);
  });

  it("Turnstile: a door shut in the middle of a turn draws 2 cards; a door at the turn's end none", () => {
    const r = room(["turnstile"], [MOTH, MOTH], { inside: [1], s: { bars: 4 } });
    applyCardEv(r.s, r.port, "shutNow", 0, null, r.ctx);
    expect(r.hero.hand).toBe(TROPHY_NUMBERS.turnstile.draw);
    const end = room(["turnstile"], [MOTH], { inside: [1], s: { bars: 4 } });
    endOfTurn(end.s, end.port, "press", end.ctx);
    expect([end.caged.length, end.hero.hand]).toEqual([1, 0]);
  });

  it("Catch and Release: 3 Hype for each thing a burst lets out", () => {
    const r = room(["catch_release"], [MOTH, MOTH], { inside: [1, 2] });
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.said("burst")).toEqual([{ ev: "burst", n: 2 }]);
    expect(r.s.hype).toBe(2 * TROPHY_NUMBERS.catch_release.hype);
  });

  it("Library Card: a calm gives 1 Hype for each point of panic it takes off, Duck's for the half it takes", () => {
    const r = room(["laugh_track"], [{ ...MOTH, fright: 13 }], { inside: [1] });
    playKind(r, "duck");
    expect([r.s.panic, r.s.hype]).toEqual([{ "1": 2 }, 3]);
    applyCardEv(r.s, r.port, "calm", 0, null, r.ctx);
    expect([r.s.panic, r.s.hype]).toEqual([{}, 5]);
  });

  it("Shoulder Pads: a held door costs 2 health more, and gives Block equal to the health it cost", () => {
    const r = room(["late_checkout"], [MOTH], { inside: [1], s: { bars: 1 } });
    endOfTurn(r.s, r.port, "hold", r.ctx);
    const paid = 3 * r.ctx.t.doorPrice + TROPHY_NUMBERS.late_checkout.price;
    expect([70 - r.hero.health, r.hero.block]).toEqual([paid, paid]);
  });

  it("no trophy acts while the run does not hold it", () => {
    const r = room([], [{ ...MOTH, fright: 7 }, MOTH], { s: { hype: 30 } });
    start(r);
    applyCardEv(r.s, r.port, "scareLoose", 1, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", r.ctx.t.bigLoud, null, r.ctx);
    expect([r.s.bars, r.hero.block, r.hero.hand, r.s.hype]).toEqual([0, 0, 0, 30]);
    expect(r.events.filter((e) => e.ev.startsWith("trophies:"))).toEqual([]);
  });
});

// ---- words and worth ----------------------------------------------------------------------------------------------------

describe("P-trophies: words from data, and worth", () => {
  it("each trophy this family builds is worded by it, every number its rule reads in its words", () => {
    for (const k of trophiesOf("P-trophies")) {
      const text = trophyRule(k)!.text(game);
      expect([k, /^[A-Z].*\.$/.test(text)]).toEqual([k, true]);
      expect([k, relicText({ game, combat: null }, relicOf(k)!)]).toEqual([k, text]);
      // A share is said as the cage says it ("half"), Second Camera's times as "twice", and one card drawn as "a card": each is read in the next test.
      const nums = Object.entries((TROPHY_NUMBERS as Record<string, Record<string, number>>)[k] ?? {}).filter(([f, n]) => !f.endsWith("Bps") && f !== "times" && !(f === "draw" && n === 1));
      for (const [, n] of nums) expect([k, text]).toEqual([k, expect.stringContaining(String(n))]);
    }
  });

  it("says a share as the cage says it, and the big card's Loud and The Tally Wall's numbers from the game's own data", () => {
    const word = (k: TrophyKey): string => trophyRule(k)!.text(game);
    expect(word("echo_chamber")).toBe("As each turn starts, half of last turn's Loud lands again.");
    expect(word("feedback_loop")).toBe("As each turn starts, last turn's Loud lands again. Price: in the cage, every Loud lands twice.");
    expect(word("commentary")).toBe("Each turn's first aimed card draws a card. Price: it gets Loud +2.");
    expect(word("whistle")).toContain(`Loud ${cageTuning(game).bigLoud} or more`);
    expect(word("padded")).toBe(`Things push 1 less in the cage. Each Loud of ${cageTuning(game).bigLoud} or more gives as much Block.`);
    expect(word("double")).toContain("At 10 Hype or more, you gain twice as much Hype.");
    expect(word("tally_wall")).toContain(`${TROPHY_NUMBERS.tally_wall.block} more for every ${TROPHY_NUMBERS.tally_wall.every} things shut in this run`);
    expect(word("prop_box")).toContain("for each kind of mark on the thing");
    // A3 r2 (judge-true-text, minor): Read is a choice at a Rest stop; the map has no Read stop.
    expect(word("reading_glasses")).toBe(`Choosing Read at a Rest stop makes ${game.content.economy.studyUpgrades + 1} cards better, not ${game.content.economy.studyUpgrades}.`);
    expect(word("snack_bag")).toBe("After each fight you win, heal 4 health.");
    expect(word("clipboard")).toBe("As each fight starts, draw 2 cards.");
    expect(word("second_camera")).toBe("Cards count your Hype twice. Price: cards you aim get Loud +1.");
  });

  it("tells each act in a line that names the trophy", () => {
    expect(cageLine("trophies:clicker", 2)).toBe("Platypus Accountant: this card counts 2 more in the cage.");
    expect(cageLine("trophies:hard_hat", 4)).toBe("Hard Hat: you gain 4 Block.");
    expect(cageLine("trophies:whistle", 3)).toBe("Whistle: you put up 3 bars.");
    expect(cageLine("trophies:double", 4)).toBe("Double or Nothing: 4 Hype more.");
    expect(cageLine("trophies:prop_box", 6, ["D-Class"])).toBe("Prop Box: D-Class takes 6 Fright more.");
    expect(cageLine("trophies:turnstile", 2)).toBe("Turnstile: you draw 2 cards.");
    expect(cageLine("trophies:night_vision", 6, ["D-Class"])).toBe("Icicles: D-Class puts up 6 bars.");
  });

  it("states a worth a fight for each trophy the cage reads, and none for the four core's passives act, which the run policy weighs", () => {
    for (const k of SHARED) expect([k, cageRelicWorth(game, trophyId(k)) > 0]).toEqual([k, true]);
    for (const k of CORE) {
      expect([k, cageRelicWorth(game, trophyId(k))]).toEqual([k, 0]);
      const x = relicFeatures(relicOf(k)!, 15, PRIOR_RATES, 0, game);
      expect([k, Object.values(x).some((v) => v > 0)]).toEqual([k, true]);
    }
  });
});

// ---- the four core acts, in the pack ------------------------------------------------------------------------------------

const STARTER: readonly KindKey[] = ["surprise", "surprise", "surprise", "surprise", "put_up_bars", "put_up_bars", "put_up_bars", "duck", "duck", "hello"];
function packFight(relics: readonly TrophyKey[], hp = game.content.economy.maxHp): GameState {
  return encounterState(
    game,
    { caseId: caseId(`${PREFIX}moths`), difficulty: "regular", soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false })), relics: relics.map(trophyId), flags: [], hp },
    1,
  );
}
const handOf = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.piles.hand.length : -1);

describe("P-trophies: the four core acts, played in the pack", () => {
  it("The Eye Pods: the first hand holds 2 more cards", () => {
    expect(handOf(packFight(["clipboard"])) - handOf(packFight([]))).toBe(2);
    // Regression (2026-12-24): Extra! Extra! did not count them, for they come before the first deal.
    const extra = (s: GameState): number => (encSim({ game, state: s, log: createLog(false) }).enc.mech![CAGE] as unknown as { drawn: number }).drawn;
    expect([extra(packFight(["clipboard"])), extra(packFight([]))]).toEqual([2, 0]);
  });

  it("Complete Multitool and Eric's Toy: a pack fight's first turn starts with their bars and Loud", () => {
    const s = packFight(["toolbox", "boombox"]);
    const es = encSim({ game, state: s, log: createLog(false) });
    const c = es.enc.mech![CAGE] as unknown as { bars: number; noise: number };
    expect([c.bars, c.noise]).toEqual([TROPHY_NUMBERS.toolbox.bars, PLAIN.boombox.loud]);
  });

  it("Reading Glasses: a Read stop makes one card more better", () => {
    const run = { ...packFight(["reading_glasses"]).run };
    expect(economyValue(game, run, "studyUpgrades")).toBe(game.content.economy.studyUpgrades + 1);
    expect(economyValue(game, { ...run, relics: [] }, "studyUpgrades")).toBe(game.content.economy.studyUpgrades);
  });

  it("Butler's Hand Bell: the leftmost card of the hand stays in it as the turn ends", () => {
    const keep = packFight(["sticky_note"]);
    const leftmost = read(keep, game).enc.piles.hand[0]!.uid;
    const next = endTurn(keep, "press", game).state;
    const hand = read(next, game).enc.piles.hand.map((h) => h.uid);
    expect(hand[0]).toBe(leftmost);
    expect(hand.length - handOf(endTurn(packFight([]), "press", game).state)).toBe(1);
  });

  it("Never-Ending Pizza Box: a fight won heals 4 health, where health otherwise carries as it is", () => {
    const won = (relics: readonly TrophyKey[]): number => {
      const s = edit(
        packFight(relics, 50),
        (es, c) => {
          for (const e of es.enc.enemies) putIn(es, c, e.uid);
          c.bars = 99;
        },
        game,
      );
      return endTurn(s, "press", game).state.run.hp;
    };
    expect(won(["snack_bag"]) - won([])).toBe(4);
    expect(RELIC_TROPHIES.snack_bag.rarity).toBe("common");
  });
});
