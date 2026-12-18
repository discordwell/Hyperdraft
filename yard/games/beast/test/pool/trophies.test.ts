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
import { NAN_TEN, NAN_THREE, RELICS, TROPHIES as RELIC_TROPHIES, TROPHY_NUMBERS, TROPHY_PASSIVES } from "../../content/relics.ts";
import { TROPHIES } from "../../content/pool/skeleton.ts";
import { PREFIX, kindId } from "../../mechanics/cage/cards.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { at, trophyRule } from "../../mechanics/cage/ops/index.ts";
import { STATUS_LIST, applyCardEv, endOfTurn, hypeRead, pushOf, turnStartRules } from "../../mechanics/cage/rules.ts";
import { cageTuning } from "../../mechanics/cage/tuning.ts";
import { cageLine } from "../../mechanics/cage/words.ts";
import { cageRelicWorth } from "../../mechanics/cage/value.ts";
import type { Cell, TrophyKey } from "../../mechanics/types.ts";
import { CAGE, TROPHY_KEYS } from "../../mechanics/types.ts";
import { STARTER_DECK, cageIn, edit, endTurn, fightOf, putIn, read } from "../helpers/cage-fixture.ts";
import { ctxOf, fakeRoom } from "../helpers/fake-room.ts";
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

  it("every trophy of the skeleton has its relic in the pack, at its rarity (boss and Nan's shelf among them)", () => {
    expect(relicsMissing()).toEqual([]);
  });
});

// ---- the relics ---------------------------------------------------------------------------------------------------------

const SKELETON_KEYS = Object.keys(TROPHIES) as (keyof typeof TROPHIES)[];
const relicOf = (k: TrophyKey) => game.content.relics[trophyId(k)];
/** The twenty trophies on the cage's shared counts: the skeleton gives them to P-trophies, and core's passives act none of them. */
const SHARED = trophiesOf("P-trophies").filter((k) => TROPHY_PASSIVES[k] === undefined);
const CORE = trophiesOf("P-trophies").filter((k) => TROPHY_PASSIVES[k] !== undefined);

describe("P-trophies: the relics", () => {
  it("holds every trophy key once, and only those (types.ts TROPHY_KEYS, the skeleton's)", () => {
    expect(RELICS.map((r) => r.id)).toEqual(TROPHY_KEYS.map(trophyId));
    expect([...TROPHY_KEYS].sort()).toEqual([...SKELETON_KEYS].sort());
    expect(SHARED).toHaveLength(20);
    expect([...CORE].sort()).toEqual(["clipboard", "reading_glasses", "snack_bag", "sticky_note"]);
  });

  it("gives each trophy the skeleton's name and rarity: 17 common, 19 uncommon, 11 rare, 9 boss, none on Nan's shelf yet", () => {
    for (const k of SKELETON_KEYS) expect([k, relicOf(k)?.name, relicOf(k)?.rarity]).toEqual([k, TROPHIES[k].name, TROPHIES[k].rarity]);
    const count = (r: string): number => RELICS.filter((x) => x.rarity === r).length;
    expect([count("common"), count("uncommon"), count("rare"), count("boss"), count("fence")]).toEqual([17, 19, 11, 9, 0]);
  });

  it("writes no trophy's words by hand: each is rendered from its data (TT-0.3)", () => {
    for (const r of RELICS) expect([r.name, r.says]).toEqual([r.name, undefined]);
  });

  it("carries on each relic the numbers its rule and its words read (RelicDef.mech)", () => {
    for (const [k, n] of Object.entries(TROPHY_NUMBERS)) expect([k, relicOf(k as TrophyKey)?.mech]).toEqual([k, n]);
    for (const k of SHARED) expect([k, k in TROPHY_NUMBERS]).toEqual([k, true]);
  });

  it("gives the four core acts their passives, and every other trophy none: the cage and the dare read it by id", () => {
    for (const k of TROPHY_KEYS) {
      const p = relicOf(k)!.passives;
      const acted = p.triggers.length + p.statics.length > 0;
      expect([k, acted]).toEqual([k, CORE.includes(k)]);
    }
  });

  it("opens the run on Nan's three of her ten: the Show's, the Volume's and the Build's (synthesis 6; ask A3-nan-draw draws three of ten)", () => {
    const opening = SKELETON_KEYS.filter((k) => TROPHIES[k].opening);
    expect([...NAN_TEN].sort()).toEqual([...opening].sort());
    expect(NAN_THREE).toEqual(["biscuit", "boombox", "toolbox"]);
    for (const k of NAN_THREE) expect(NAN_TEN).toContain(k);
    expect(game.content.firstChoice?.relics).toEqual(NAN_THREE.map(trophyId));
  });

  // Fails until every builder words its trophies from data (TT-0.3): the probe's thirteen P-rules', the families' their own.
  it("every trophy of the pack says what it does in a sentence of its own", () => {
    const blank = RELICS.filter((r) => !/^[A-Z].*\.$/.test(relicText({ game, combat: null }, r))).map((r) => r.name);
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
  it("Old Boombox: the first turn starts with the big noise at its number, and the next turn does not", () => {
    const r = room(["boombox"]);
    start(r);
    expect(r.s.noise).toBe(TROPHY_NUMBERS.boombox.noise);
    expect(told(r, "boombox")).toEqual([TROPHY_NUMBERS.boombox.noise]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.s.noise).toBe(0);
  });

  it("Toolbox: each fight starts with its bars up", () => {
    const r = room(["toolbox"]);
    start(r);
    expect(r.s.bars).toBe(TROPHY_NUMBERS.toolbox.bars);
  });

  it("The Tally Wall: its bars for each cell of the block A Hundred Days shut, and none for another cell", () => {
    const r = room(["tally_wall"]);
    start(r, [cell(1, true), cell(3), cell(1, true)]);
    expect(r.s.bars).toBe(2 * TROPHY_NUMBERS.tally_wall.bars);
    const none = room([]);
    start(none, [cell(1, true)]);
    expect(none.s.bars).toBe(0);
  });

  it("Studio Audience: its Hype for each cell of the block of three heads or more", () => {
    const r = room(["studio_audience"]);
    start(r, [cell(3), cell(2), cell(4), cell(1, true)]);
    expect(r.s.hype).toBe(2 * TROPHY_NUMBERS.studio_audience.hype);
  });

  it("Night-Vision Camera: every hider shows its intent from the first turn, and one that comes in later from its first turn", () => {
    const r = room(["night_vision"], [{ ...MOTH, hides: true }, MOTH]);
    start(r);
    expect(r.s.found).toEqual([1]);
    const without = room([], [{ ...MOTH, hides: true }]);
    start(without);
    expect(without.s.found).toEqual([]);
  });

  it("Echo Chamber: half the big noise of a turn, rounded down, starts the next turn's", () => {
    const r = room(["echo_chamber"]);
    start(r);
    r.s.noise = 7;
    endOfTurn(r.s, r.port, "press", r.ctx);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.s.noise).toBe(3);
    endOfTurn(r.s, r.port, "press", r.ctx);
    turnStartRules(r.s, r.port, r.ctx, 3);
    expect(r.s.noise).toBe(1);
  });

  it("Teleprompter: at a turn's start, a card for every 10 Hype he holds", () => {
    const r = room(["teleprompter"], [MOTH], { s: { hype: 25 } });
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.hero.hand).toBe(2);
    expect(told(r, "teleprompter")).toEqual([2]);
  });

  it("Whistle: a card of the big noise's size puts up its bars as its noise lands; a smaller one none", () => {
    const r = room(["whistle"]);
    applyCardEv(r.s, r.port, "loud", r.ctx.t.bigLoud, null, r.ctx);
    expect(r.s.bars).toBe(TROPHY_NUMBERS.whistle.bars);
    applyCardEv(r.s, r.port, "loud", r.ctx.t.bigLoud - 1, null, r.ctx);
    expect(r.s.bars).toBe(TROPHY_NUMBERS.whistle.bars);
  });

  it("Second Camera: a card reads twice his Hype, spending reads what he has, and every aimed card is Loud 1 more", () => {
    const aimed = { uid: 9, kind: "surprise", usedUp: false, aimed: true };
    const r = room(["second_camera"], [MOTH, MOTH], { s: { hype: 5 }, card: aimed });
    expect(hypeRead(r.s, r.ctx)).toBe(10);
    applyCardEv(r.s, r.port, "loud", 1, null, r.ctx);
    expect(r.fright(1)).toBe(1 + TROPHY_NUMBERS.second_camera.loud);
    const plain = room(["second_camera"], [MOTH], { card: { ...aimed, aimed: false } });
    applyCardEv(plain.s, plain.port, "loud", 1, null, plain.ctx);
    expect(plain.fright(1)).toBe(1);
    applyCardEv(r.s, r.port, "reveal", 1, null, r.ctx);
    expect(r.s.hype).toBe(0);
  });

  it("Prop Box: an aimed card frightens its thing 2 more for each of its statuses and marks", () => {
    const r = room(["prop_box"], [MOTH, MOTH], { s: { spooked: [1], prized: [1], cornered: { "1": 1 } } });
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    expect(r.fright(1)).toBe(3 * TROPHY_NUMBERS.prop_box.fright);
    applyCardEv(r.s, r.port, "aimed", 0, 2, r.ctx);
    expect(r.fright(2)).toBe(0);
  });

  it("The Seeker's Lamp: every aimed card frightens 4 more, and a thing aimed at this fight pushes 2 more in the cage", () => {
    const r = room(["seekers_lamp"]);
    applyCardEv(r.s, r.port, "aimed", 0, 1, r.ctx);
    expect(r.fright(1)).toBe(TROPHY_NUMBERS.seekers_lamp.fright);
    const [one, two] = r.port.things();
    expect(pushOf(r.s, one!, r.ctx)).toBe(MOTH.push + TROPHY_NUMBERS.seekers_lamp.push);
    expect(pushOf(r.s, two!, r.ctx)).toBe(MOTH.push);
  });

  it("Clicker and Foam Finger: each thing that runs in gives Block and Hype", () => {
    const r = room(["clicker", "foam_finger"], [{ ...MOTH, fright: 7 }, { ...MOTH, fright: 7 }]);
    applyCardEv(r.s, r.port, "scareLoose", 1, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 0, null, r.ctx);
    expect(r.s.inCage).toEqual([1, 2]);
    expect([r.hero.block, r.s.hype]).toEqual([2 * TROPHY_NUMBERS.clicker.block, 2 * TROPHY_NUMBERS.foam_finger.hype]);
  });

  it("Hard Hat and Folding Chairs: a door gives Block, and leaves 2 bars standing for each head it shuts on", () => {
    const r = room(["hard_hat", "folding_chairs"], [MOTH, MOTH], { inside: [1, 2], s: { bars: 8 } });
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.caged).toEqual([[1, 2]]);
    expect([r.hero.block, r.s.bars]).toEqual([TROPHY_NUMBERS.hard_hat.block, 2 * TROPHY_NUMBERS.folding_chairs.bars]);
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

  it("Laugh Track: a calm gives 1 Hype for every 2 panic it takes off, rounded down", () => {
    const r = room(["laugh_track"], [{ ...MOTH, fright: 13 }], { inside: [1] });
    applyCardEv(r.s, r.port, "calm", 0, null, r.ctx);
    expect(r.s.hype).toBe(2);
  });

  it("Gaffer Tape: a thing's cut takes half the bars it would, rounded down", () => {
    const r = room(["gaffer"]);
    expect(at.cut({ s: r.s, ctx: r.ctx }, 5)).toBe(2);
    expect(at.cut({ s: r.s, ctx: ctxOf() }, 5)).toBe(5);
    // In the engine: the fixture's Night Guard cuts 2 bars on its second move, and under Gaffer Tape 1.
    const barsAfterCut = (held: readonly TrophyKey[]): number => {
      let s = edit(fightOf("guard", STARTER_DECK, { trophies: held }), (_, c) => void (c.bars = 10));
      s = endTurn(s, "press").state;
      s = endTurn(s, "press").state;
      return cageIn(s).bars;
    };
    expect([barsAfterCut([]), barsAfterCut(["gaffer"])]).toEqual([8, 9]);
  });

  it("Late Checkout: a held door costs 2 health more, and gives Block equal to the health it cost", () => {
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
      // A share is said as the cage says it ("half"), and Second Camera's times as "twice": each is read in the next test.
      const nums = Object.entries((TROPHY_NUMBERS as Record<string, Record<string, number>>)[k] ?? {}).filter(([f]) => !f.endsWith("Bps") && f !== "times");
      for (const [, n] of nums) expect([k, text]).toEqual([k, expect.stringContaining(String(n))]);
    }
  });

  it("says a share as the cage says it, and the big card's Loud and the card A Hundred Days from the game's own data", () => {
    const word = (k: TrophyKey): string => trophyRule(k)!.text(game);
    expect(word("gaffer")).toContain("half the bars");
    expect(word("echo_chamber")).toMatch(/^Half the big noise/);
    expect(word("whistle")).toContain(`Loud ${cageTuning(game).bigLoud} or more`);
    expect(word("tally_wall")).toContain(game.content.cards[kindId("hundred_days" as KindKey)]?.name ?? "A Hundred Days");
    // Prop Box says the list the cage counts (rules.ts STATUS_LIST, TT-0.4), so a mark the list gains is in its words.
    expect(word("prop_box")).toContain(`for each of these on it: ${STATUS_LIST.map((m) => m.name).slice(0, -1).join(", ")}`);
    expect(word("reading_glasses")).toBe(`A Read stop makes ${game.content.economy.studyUpgrades + 1} cards better, not ${game.content.economy.studyUpgrades}.`);
    expect(word("snack_bag")).toBe("After each fight you win, heal 4 health.");
    expect(word("clipboard")).toBe("As each fight starts, draw 2 cards.");
    expect(word("second_camera")).toMatch(/reads twice your Hype\. Price: every card you aim is Loud 1 more\.$/);
  });

  it("tells each act in a line that names the trophy", () => {
    expect(cageLine("trophies:hard_hat", 4)).toBe("Hard Hat: you gain 4 Block.");
    expect(cageLine("trophies:whistle", 3)).toBe("Whistle: you put up 3 bars.");
    expect(cageLine("trophies:prop_box", 6, ["Hall Moth"])).toBe("Prop Box: Hall Moth takes 6 Fright more.");
    expect(cageLine("trophies:turnstile", 2)).toBe("Turnstile: you draw 2 cards.");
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
  it("Clipboard: the first hand holds 2 more cards", () => {
    expect(handOf(packFight(["clipboard"])) - handOf(packFight([]))).toBe(2);
  });

  it("Toolbox and Old Boombox: a pack fight's first turn starts with their bars and big noise", () => {
    const s = packFight(["toolbox", "boombox"]);
    const es = encSim({ game, state: s, log: createLog(false) });
    const c = es.enc.mech![CAGE] as unknown as { bars: number; noise: number };
    expect([c.bars, c.noise]).toEqual([TROPHY_NUMBERS.toolbox.bars, TROPHY_NUMBERS.boombox.noise]);
  });

  it("Reading Glasses: a Read stop makes one card more better", () => {
    const run = { ...packFight(["reading_glasses"]).run };
    expect(economyValue(game, run, "studyUpgrades")).toBe(game.content.economy.studyUpgrades + 1);
    expect(economyValue(game, { ...run, relics: [] }, "studyUpgrades")).toBe(game.content.economy.studyUpgrades);
  });

  it("Sticky Note: the leftmost card of the hand stays in it as the turn ends", () => {
    const keep = packFight(["sticky_note"]);
    const leftmost = read(keep, game).enc.piles.hand[0]!.uid;
    const next = endTurn(keep, "press", game).state;
    const hand = read(next, game).enc.piles.hand.map((h) => h.uid);
    expect(hand[0]).toBe(leftmost);
    expect(hand.length - handOf(endTurn(packFight([]), "press", game).state)).toBe(1);
  });

  it("Snack Bag: a fight won heals 4 health, where health otherwise carries as it is", () => {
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
