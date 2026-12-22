// P-marks's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/author-3-p-marks.md): the plain finds, the marks, the
// cage's own cards and the variety card at the skeleton's shape; each word of the marks family played on a fake room
// and on the engine, and said in words of its own; the statuses' notes naming the pack's answers (the fixer's F3), each
// answer card played; Cut to Black leading with its answer (F9); what each word is worth and grows with.
//
// The kit is imported first: it loads the cage through rules.ts and the registry, the order ops/marks.ts is written for.

import { describe, expect, it } from "vitest";
import { cardFaults, plays, says, trophyRuleFaults, wordsOf } from "./kit.ts";
import { fateWords, openingsOf } from "../../../../harness/checks/page/look-alike.check.ts";
import type { CardUid, EnemyUid, Game, StatusDef } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CORNERED, COUNTED, STARSTRUCK } from "../../content/keys.ts";
import { ANSWERS, STATUSES, answersTo, statusTable } from "../../content/statuses.ts";
import type { Kind, KindKey } from "../../mechanics/cage/cards.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import { creepOf } from "../../mechanics/cage/ops/dread.ts";
import { at } from "../../mechanics/cage/ops/index.ts";
import { hundredsShut, jitteryOn, marks, marksOf } from "../../mechanics/cage/ops/marks.ts";
import { applyCardEv, corneredStacks, endOfTurn, kitOf, turnStartRules } from "../../mechanics/cage/rules.ts";
import { cageScales } from "../../mechanics/cage/scales.ts";
import { cageCardWorth } from "../../mechanics/cage/value.ts";
import { cageCardText } from "../../mechanics/cage/words.ts";
import type { CagePort, CardInfo, Cell } from "../../mechanics/types.ts";
import { POOL_WORDS, key } from "../../mechanics/types.ts";
import { cageIn, deckOf, edit, endTurn, fightOf, fixture, play, putIn, read, stacksOn, thingAt, toHand } from "../helpers/cage-fixture.ts";
import type { Room, ThingSpec } from "../helpers/fake-room.ts";
import { ctxOf, fakeRoom } from "../helpers/fake-room.ts";

// ---- playing a card on a fake room ------------------------------------------------------------------------------------

/** The fake room's port, made for one card (its uid, so Quiet on Set! tells two cards apart). */
function portFor(room: Room, card: CardInfo | null): CagePort {
  return { ...room.port, card: () => card };
}

/** Plays one kind on the room as the chassis plays its operations: `aimed` first on an aimed card, its words, core's Block, its Loud last. */
function playOn(room: Room, k: KindKey, target: number | null, opts: { readonly uid?: number; readonly better?: boolean } = {}): void {
  const kind = KINDS[k] as Kind;
  const face = opts.better === true ? kind.upgraded : kind.base;
  const port = portFor(room, { uid: opts.uid ?? 100, kind: k, usedUp: kind.usedUp === true, aimed: kind.aimed });
  const t = kind.aimed ? target : null;
  if (kind.aimed) applyCardEv(room.s, port, "aimed", 0, t, room.ctx);
  for (const o of face.ops) {
    if ("block" in o) port.block(o.block);
    else if ("cage" in o) applyCardEv(room.s, port, o.cage, o.n, t, room.ctx);
  }
  applyCardEv(room.s, port, "loud", face.loud, t, room.ctx);
}

const room = (specs: readonly ThingSpec[], opts: Parameters<typeof fakeRoom>[1] = {}): Room => fakeRoom(specs, opts);
const textAt = (k: KindKey, tier: 0 | 1, g: Game = game): string => cageCardText(g, game.content.cards[kindId(k)]!, tier) ?? "";
const events = (r: Room, ev: string): number => r.events.filter((e) => e.ev === ev).length;

describe("P-marks", () => {
  it("its cards are written at the skeleton's shape (content/pool/skeleton.ts)", () => {
    expect(cardFaults("P-marks")).toEqual([]);
  });

  for (const w of wordsOf("P-marks")) {
    it(`plays ${w}`, () => {
      expect(plays(w)).toBeNull();
    });
    it(`says ${w} in words of its own`, () => {
      expect(says(w)).not.toBe(w);
    });
  }

  it("builds the rule and the words from data of each trophy the skeleton gives it", () => {
    expect(trophyRuleFaults("P-marks")).toEqual([]);
  });

  it("builds every word of its family, and no other family builds one", () => {
    expect([...wordsOf("P-marks")].sort()).toEqual([...POOL_WORDS.marks].sort());
    expect(marks.words).toEqual(POOL_WORDS.marks);
  });
});

describe("Jittery (synthesis 7): each card aimed at it frightens it that much more, once a card; the stacks add", () => {
  it("Peekaboo makes a thing Jittery 3 as it frightens it, and the next card aimed at it frightens it 3 more", () => {
    const r = room([{ nerve: 40, push: 3 }, { nerve: 40, push: 3 }]);
    playOn(r, "peekaboo", 1);
    // 2026-12-22: 1, then its Jittery 1 and 1, then its Jittery 2 and 1.
    expect(r.fright(1)).toBe(1 + 2 + 3);
    expect(jitteryOn(r.s, 1)).toBe(3);
    // Surprise!: its aim lands Jittery's 3, then its own 5, then its Loud 1 on everything.
    playOn(r, "surprise", 1);
    expect(r.fright(1)).toBe(6 + 3 + 5 + 1);
    expect(r.fright(2)).toBe(1);
  });

  it("a second Peekaboo adds its stacks, and a card with two aimed words lands Jittery once", () => {
    const r = room([{ nerve: 60, push: 3 }]);
    playOn(r, "peekaboo", 1);
    playOn(r, "peekaboo", 1);
    expect(jitteryOn(r.s, 1)).toBe(6);
    const before = events(r, "marks:jitterHit");
    playOn(r, "short_circuit", 1);
    expect(events(r, "marks:jitterHit") - before).toBe(1);
  });

  it("Musical Chairs makes every loose thing Jittery, and nothing in the cage", () => {
    const r = room([{ nerve: 20, push: 3 }, { nerve: 20, push: 3 }, { nerve: 8, push: 3, fright: 8 }], { inside: [3] });
    playOn(r, "musical_chairs", null);
    expect([1, 2, 3].map((u) => jitteryOn(r.s, u))).toEqual([3, 3, 0]);
  });

  it("its count reads and sets each thing's stacks", () => {
    const def = marks.counts().find((c) => c.id === "jittery")!;
    let s = fightOf("moths");
    const moth = thingAt(s, 0);
    s = edit(s, (_es, c) => void (marksOf(c).jittery[key(moth)] = 4));
    const es = read(s);
    const c = cageIn(s);
    expect((def.read(es, c as never) as Readonly<Record<number, number>>)[moth]).toBe(4);
    def.set(es, c as never, 0, moth);
    expect(jitteryOn(c, moth)).toBe(0);
    expect(def.mechanic).toBe("the cage");
  });
});

describe("Starstruck's readers (synthesis 7, B6)", () => {
  it("Free Samples gives every loose thing a Starstruck, and Short Circuit frightens 6 for each and takes them off", () => {
    const r = room([{ nerve: 60, push: 3 }, { nerve: 60, push: 3 }]);
    playOn(r, "free_samples", null);
    playOn(r, "selfie", 1);
    expect([r.thing(1).stars, r.thing(2).stars]).toEqual([2, 1]);
    const f = r.fright(1);
    playOn(r, "short_circuit", 1);
    // Its floor 5, 6 for each of two Starstruck, and its Loud 2.
    expect(r.fright(1) - f).toBe(5 + 12 + 2);
    expect(r.thing(1).stars).toBe(0);
    expect(r.thing(2).stars).toBe(1);
  });

  it("Short Circuit on a thing with none frightens its floor and says why", () => {
    const r = room([{ nerve: 60, push: 3 }]);
    playOn(r, "short_circuit", 1);
    expect(r.fright(1)).toBe(5 + 2);
    expect(events(r, "marks:noStar")).toBe(1);
  });

  it("on the engine, Starstruck lasts past the thing's move until it is caged (no tick, no cap)", () => {
    const g: Game = { ...fixture, statuses: STATUSES };
    let s = fightOf("eyes_alone", ["selfie", "selfie", "take_cover", "take_cover", "take_cover", "take_cover", "take_cover", "take_cover"], { game: g });
    const moth = thingAt(s, 0, g);
    const [a, b] = deckOf(s, "selfie") as [CardUid, CardUid];
    s = edit(s, (es) => {
      toHand(es, a);
      toHand(es, b);
    }, g);
    s = play(s, a, moth, g).state;
    s = play(s, b, moth, g).state;
    expect(stacksOn(s, moth, STARSTRUCK, g)).toBe(2);
    s = endTurn(s, "press", g).state;
    expect(read(s, g).enc.turn).toBe(2);
    expect(stacksOn(s, moth, STARSTRUCK, g)).toBe(2);
  });

  it("its count reads and sets the stacks, and says what Short Circuit does", () => {
    const def = marks.counts().find((c) => c.id === "starstruck")!;
    const s = fightOf("moths");
    const es = read(s);
    const moth = es.enc.enemies[0]!.uid;
    def.set(es, cageIn(s) as never, 3, moth);
    expect((def.read(es, cageIn(s) as never) as Readonly<Record<number, number>>)[moth]).toBe(3);
    expect(stacksOn(s, moth, STARSTRUCK)).toBe(3);
    expect(def.says).toContain("Short Circuit");
    expect(def.claims.loweredBy).toEqual(["card"]);
  });
});

describe("Free Samples, used up, is refused when it would do nothing (index.ts spentForNothing)", () => {
  it("with everything in the cage it puts Starstruck on nothing and is refused; with a thing loose it plays", () => {
    const deck = ["free_samples", ...Array.from({ length: 9 }, () => "take_cover" as const)] as KindKey[];
    let s = fightOf("moths", deck);
    const [samples] = deckOf(s, "free_samples") as [CardUid];
    const [a, b] = [thingAt(s, 0), thingAt(s, 1)];
    s = edit(s, (es) => toHand(es, samples));
    const caged = edit(s, (es, c) => {
      putIn(es, c, a);
      putIn(es, c, b);
    });
    // Regression: a word that only read this family's state made it, so the dry run read the new state as an act.
    expect(() => play(caged, samples)).toThrow(/not legal/);
    expect(stacksOn(play(s, samples).state, a, STARSTRUCK)).toBe(1);
  });
});

// A3 r1's integrator: the port had no read of the count, so Cut to Black took Cornered's bonus off and left the count,
// while its words say it takes both (P-marks' report, item 1). The real port's `counted` reads it.
describe("Cut to Black in a real fight, through the port's read of the count", () => {
  it("takes the count off the thing it is aimed at", () => {
    const deck = ["cut_to_black", ...Array.from({ length: 9 }, () => "take_cover" as const)] as KindKey[];
    let s = fightOf("moths", deck);
    const [cut] = deckOf(s, "cut_to_black") as [CardUid];
    const a = thingAt(s, 0);
    s = edit(s, (es) => {
      toHand(es, cut);
      (es.enc.enemies.find((x) => x.uid === a)!.statuses as unknown as Record<string, number>)[COUNTED] = 4;
    });
    expect(stacksOn(s, a, COUNTED)).toBe(4);
    expect(stacksOn(play(s, cut, a).state, a, COUNTED)).toBe(0);
  });
});

describe("Cornered and the count answered (synthesis 9.13; the fixer's F9)", () => {
  it("There, There takes its Cornered off and forgets the times it got out, so the next turn's start leaves it uncornered", () => {
    const r = room([{ nerve: 60, push: 3, hit: 6 }], { s: { cornered: { [key(1)]: 2 } } });
    r.thing(1).cornered = 6;
    playOn(r, "there_there", 1);
    expect(r.thing(1).cornered).toBe(0);
    expect(r.s.cornered[key(1)]).toBeUndefined();
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.thing(1).cornered).toBe(0);
    expect(r.fright(1)).toBe(3);
  });

  it("Lose Count takes its Cornered and its whole count off, and the next turn's start leaves it with neither", () => {
    const r = room([{ nerve: 60, push: 3, hit: 6, counts: 1 }], { s: { cornered: { [key(1)]: 2 } } });
    r.thing(1).count = 6;
    r.thing(1).cornered = 6;
    playOn(r, "lose_count", 1);
    expect([r.thing(1).count, r.thing(1).cornered, r.s.cornered[key(1)]]).toEqual([0, 0, undefined]);
    // The count goes on from nothing: 1 for the move it made.
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect([r.thing(1).count, r.thing(1).cornered]).toEqual([1, 0]);
  });

  it("Cut to Black: its next move takes no hit bonus, Cornered's or the count's; the next turn's start gives both back, the escapes and the count kept", () => {
    const r = room([{ nerve: 60, push: 3, hit: 6, counts: 1 }], { s: { cornered: { [key(1)]: 1 } } });
    const cornered = corneredStacks(r.port.things()[0]!, 1, r.ctx);
    r.thing(1).cornered = cornered;
    r.thing(1).count = 4;
    playOn(r, "cut_to_black", 1);
    expect([r.thing(1).cornered, r.thing(1).count]).toEqual([0, 0]);
    // Starstruck too: its hit is its shown 6, a quarter softer, with no bonus.
    expect(r.hits(1)).toBe(Math.floor(6 * 0.75));
    expect(r.s.cornered[key(1)]).toBe(1);
    endOfTurn(r.s, portFor(r, null), "press", r.ctx);
    turnStartRules(r.s, portFor(r, null), r.ctx, 2);
    // The cage counts the move it made (1), and the 4 held back come back; Cornered is sized again from its one escape.
    expect([r.thing(1).cornered, r.thing(1).count]).toEqual([cornered, 4 + 1]);
    expect(marksOf(r.s).unbonus).toEqual({});
  });

  it("Lose Count after Cut to Black in one turn takes off the count it would get back, and is paid for it", () => {
    const r = room([{ nerve: 60, push: 3, hit: 6, counts: 1 }]);
    r.thing(1).count = 5;
    playOn(r, "cut_to_black", 1);
    const f = r.fright(1);
    playOn(r, "lose_count", 1, { uid: 101, better: true });
    expect(r.fright(1) - f).toBe(4 + 3 * 5);
    turnStartRules(r.s, portFor(r, null), r.ctx, 2);
    expect(r.thing(1).count).toBe(1);
  });

  it("a burst that lets it out again keeps Cut to Black's move without Cornered", () => {
    const r = room([{ nerve: 8, push: 3, hit: 6 }]);
    playOn(r, "cut_to_black", 1);
    expect(r.s.inCage).toEqual([1]);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.cornered[key(1)]).toBe(1);
    expect(r.thing(1).cornered).toBe(0);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.thing(1).cornered).toBe(corneredStacks(r.port.things()[0]!, 1, r.ctx));
  });

  it("Cut to Black's words open with its answer, as no Frighten card does (the fixer's F9)", () => {
    for (const t of [0, 1] as const) expect(textAt("cut_to_black", t)).toMatch(/^Pick a thing: Cornered and the count add nothing to its next move\. /);
  });
});

describe("the cage's own words (synthesis 5.1, 5.3, 9.13, 9.14)", () => {
  it("Found You! finds every hider, not only the one it is aimed at", () => {
    const r = room([{ nerve: 30, push: 3, hides: true }, { nerve: 30, push: 3, hides: true }, { nerve: 30, push: 3 }]);
    playOn(r, "found_you", 1);
    expect([...r.s.found].sort()).toEqual([1, 2]);
    expect(events(r, "found")).toBe(2);
  });

  it("Steel Bars' weld: no move takes bars down until his next turn", () => {
    const r = room([{ nerve: 30, push: 3 }]);
    expect(at.cut({ s: r.s, ctx: r.ctx }, 2)).toBe(2);
    playOn(r, "steel_bars", null);
    expect(r.s.bars).toBe(9);
    expect(at.cut({ s: r.s, ctx: r.ctx }, 2)).toBe(0);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(at.cut({ s: r.s, ctx: r.ctx }, 2)).toBe(2);
  });

  it("on the engine, a guard's Cut the Bars takes nothing after Steel Bars", () => {
    let s = fightOf("guard", ["steel_bars", "take_cover", "take_cover", "take_cover", "take_cover", "take_cover", "take_cover"]);
    const [bars] = deckOf(s, "steel_bars") as [CardUid];
    // The guard's second move is Cut the Bars: its first turn is spent, so the next turn's move cuts.
    s = endTurn(s, "press").state;
    s = edit(s, (es) => toHand(es, bars));
    s = play(s, bars).state;
    const up = cageIn(s).bars;
    expect(up).toBe(9);
    s = endTurn(s, "press").state;
    expect(cageIn(s).bars).toBe(up);
  });

  it("Quiet on Set!: the next card lands quiet and the card after it is loud again; the hush ends with the turn", () => {
    const r = room([{ nerve: 60, push: 3 }]);
    playOn(r, "quiet_set", null, { uid: 1 });
    playOn(r, "lights_out", null, { uid: 2 });
    expect(r.fright(1)).toBe(0);
    playOn(r, "lights_out", null, { uid: 3 });
    expect(r.fright(1)).toBe(5);
    playOn(r, "quiet_set", null, { uid: 4 });
    turnStartRules(r.s, r.port, r.ctx, 2);
    playOn(r, "lights_out", null, { uid: 5 });
    expect(r.fright(1)).toBe(10);
  });

  // The cards round, 2026-12-22: its better face hushes the next 2.
  it("Quiet on Set!'s better face hushes the next two cards, and the third is loud again", () => {
    const r = room([{ nerve: 60, push: 3 }]);
    playOn(r, "quiet_set", null, { uid: 1, better: true });
    for (const [uid, fright] of [[2, 0], [3, 0], [4, 5]] as const) {
      playOn(r, "lights_out", null, { uid });
      expect([uid, r.fright(1)]).toEqual([uid, fright]);
    }
  });

  it("a hush played under a hush is one of the cards it covers, and covers its own cards after it", () => {
    const hushed = (first: boolean, second: boolean): number => {
      const r = room([{ nerve: 60, push: 3 }]);
      playOn(r, "quiet_set", null, { uid: 1, better: first });
      playOn(r, "quiet_set", null, { uid: 2, better: second });
      let n = 0;
      while (r.fright(1) === 0) playOn(r, "lights_out", null, { uid: 3 + n++ });
      return n - 1;
    };
    expect([hushed(false, false), hushed(true, false), hushed(false, true), hushed(true, true)]).toEqual([1, 1, 2, 2]);
  });

  it("Quiet on Set! holds against a lift: a card hushed under Up to Eleven lands quiet", () => {
    const r = room([{ nerve: 60, push: 3 }]);
    playOn(r, "eleven", null, { uid: 1 });
    // Quiet on Set! itself comes after Up to Eleven, so its own Loud is lifted; the card after it lands quiet.
    playOn(r, "quiet_set", null, { uid: 2 });
    const f = r.fright(1);
    playOn(r, "lights_out", null, { uid: 3 });
    expect(r.fright(1)).toBe(f);
    playOn(r, "lights_out", null, { uid: 4 });
    expect(r.fright(1)).toBe(f + 5 + 3);
  });

  it("Night Shift draws one more card at each turn's start, and a second copy one more (the fixer's F4)", () => {
    const r = room([{ nerve: 60, push: 3 }]);
    playOn(r, "night_shift", null);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.hero.hand).toBe(1);
    playOn(r, "night_shift", null, { uid: 101 });
    turnStartRules(r.s, r.port, r.ctx, 3);
    expect(r.hero.hand).toBe(1 + 2);
  });

  it("on the engine, a turn after Night Shift opens on six cards: the deal's five stands (promise 12) and one more", () => {
    const deck = ["night_shift", ...Array.from({ length: 11 }, () => "take_cover" as const)] as KindKey[];
    let s = fightOf("eyes_alone", deck);
    const [shift] = deckOf(s, "night_shift") as [CardUid];
    s = edit(s, (es) => toHand(es, shift));
    s = play(s, shift).state;
    s = endTurn(s, "press").state;
    expect(read(s).enc.piles.hand.length).toBe(fixture.content.tuning.draw + 1);
  });

  it("Tally Marks puts up 5 bars for each cell A Hundred Days shut this run: the block's before the fight and this fight's", () => {
    const cell = (hundred: boolean): Cell => ({ heads: 1, kinds: ["thing"], classes: ["safe"], row: 1, hundred });
    const r = room([{ nerve: 30, push: 3 }]);
    at.init({ s: r.s, port: r.port, ctx: r.ctx, kit: kitOf(r.s, r.port, r.ctx), block: [cell(true), cell(false), cell(true)], ahead: 0 });
    r.s.cells.push(cell(true));
    expect(hundredsShut(r.s)).toBe(3);
    playOn(r, "tally_marks", null);
    expect(r.s.bars).toBe(4 + 15);
    const none = room([{ nerve: 30, push: 3 }]);
    playOn(none, "tally_marks", null);
    expect(none.s.bars).toBe(4);
    expect(events(none, "marks:noHundreds")).toBe(1);
  });

  it("Spooked on the room: one more Spooked on every loose thing, so a Loud lands on a thing twice Spooked three times", () => {
    const r = room([{ nerve: 60, push: 3 }, { nerve: 60, push: 3 }]);
    playOn(r, "creepy_mask", 1);
    const f = r.fright(1);
    applyCardEv(r.s, r.port, "spookLoose", 0, null, r.ctx);
    expect([1, 2].map((u) => r.s.spooked.filter((x) => x === u).length)).toEqual([2, 1]);
    applyCardEv(r.s, r.port, "loud", 2, null, r.ctx);
    expect(r.fright(1) - f).toBe(2 * 3);
  });
});

describe("this part's cards whose words are another family's play whole", () => {
  it("Trick or Treat makes every loose thing Spooked once more and Creeped Out 2 (P-dread's word), and nothing in the cage", () => {
    const r = room([{ nerve: 60, push: 3 }, { nerve: 60, push: 3 }, { nerve: 8, push: 3, fright: 8 }], { inside: [3] });
    playOn(r, "trick_or_treat", null);
    expect([1, 2, 3].map((u) => r.s.spooked.filter((x) => x === u).length)).toEqual([1, 1, 0]);
    expect([1, 2, 3].map((u) => creepOf(r.s, u))).toEqual([2, 2, 0]);
  });

  it("Final Round shuts the door now on what is in the cage, held for its price when the bars are short (P-build's word)", () => {
    const r = room([{ nerve: 8, push: 4, fright: 8 }, { nerve: 60, push: 3 }], { inside: [1], health: 70 });
    playOn(r, "final_round", null);
    expect(r.caged).toEqual([[1]]);
    expect(r.hero.health).toBeLessThan(70);
  });
});

describe("the statuses' notes name the pack's answers (the fixer's F3)", () => {
  const note = (id: string, table = STATUSES): string => table.find((d: StatusDef) => d.id === id)!.note!;

  it("each note ends with the pack's answers, in the words the fixer gave", () => {
    expect(note(CORNERED)).toBe("Cornered: it got out of your cage, and each of its hits lands half again as hard for each time, until it is caged. There, There takes it off. Lose Count takes it off. Cut to Black skips it for one move.");
    expect(note(STARSTRUCK)).toBe("Starstruck: its hits are a quarter softer until it is caged. Short Circuit cashes it in.");
    expect(note(COUNTED)).toBe("Counted: every hit lands harder by the count. Lose Count takes it off. Cut to Black skips it for one move.");
  });

  it("every card of the pack that carries an answer is named in the note of each status it acts on", () => {
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      const evs = new Set([...def.base.effect, ...def.upgraded.effect].flatMap((o) => (o.op === "mech" ? [o.ev] : [])));
      for (const [w, a] of Object.entries(ANSWERS)) if (evs.has(w)) for (const id of a.on) expect(note(id, game.statuses!), `${def.name} (${w})`).toContain(`${def.name} `);
    }
  });

  it("break: a pack with no answer cards says only what the status does", () => {
    const kinds = (Object.entries(KINDS) as [string, Kind][]).filter(([k]) => !["there_there", "cut_to_black", "short_circuit", "lose_count"].includes(k)).map(([, v]) => v);
    expect(note(CORNERED, statusTable(kinds))).toBe("Cornered: it got out of your cage, and each of its hits lands half again as hard for each time, until it is caged.");
    expect(answersTo(STARSTRUCK, kinds)).toEqual([]);
  });

  it("no status counts turns: Starstruck never ticks and has no cap (B6), and the pack's table is this one", () => {
    expect(STATUSES.map((d) => [d.id, d.ticks, d.cap])).toEqual([
      [CORNERED, "never", undefined],
      [STARSTRUCK, "never", undefined],
      [COUNTED, "never", undefined],
    ]);
    expect(game.statuses).toBe(STATUSES);
  });

  it("plays each answer card on its status and reads the note that names it", () => {
    const corner = room([{ nerve: 60, push: 3, hit: 6 }], { s: { cornered: { [key(1)]: 1 } } });
    corner.thing(1).cornered = 3;
    playOn(corner, "there_there", 1);
    expect(corner.thing(1).cornered).toBe(0);
    expect(note(CORNERED)).toContain("There, There takes it off.");

    const star = room([{ nerve: 60, push: 3 }]);
    playOn(star, "selfie", 1);
    playOn(star, "short_circuit", 1);
    expect(star.thing(1).stars).toBe(0);
    expect(note(STARSTRUCK)).toContain("Short Circuit cashes it in.");

    const count = room([{ nerve: 60, push: 3, hit: 6, counts: 1 }]);
    count.thing(1).count = 5;
    playOn(count, "lose_count", 1);
    expect(count.thing(1).count).toBe(0);
    expect(note(COUNTED)).toContain("Lose Count takes it off.");
    count.thing(1).count = 5;
    playOn(count, "cut_to_black", 1, { uid: 101 });
    expect(count.thing(1).count).toBe(0);
    expect(note(COUNTED)).toContain("Cut to Black skips it for one move.");
  });
});

describe("words, worth and growth", () => {
  it("each card says its own words at both faces, its readers in the words plan.scalesSaid holds", () => {
    expect(textAt("peekaboo", 0)).toBe("Frighten a thing 1 and give it 1 Jittery, three times. Each time counts as a card you aim at it. Quiet.");
    expect(textAt("short_circuit", 1)).toBe("Frighten a thing 5, and 6 more for each Starstruck on any loose thing, then take them all off. Loud 2.");
    expect(textAt("got_you", 0)).toContain("4 more for each time you have already aimed a card at it this turn");
    expect(textAt("tally_marks", 0)).toBe("Put up 4 bars. Put up 5 bars for each cell A Hundred Days shut this run. Quiet.");
    expect(textAt("night_shift", 0)).toBe("For the rest of the fight, draw 1 more card at the start of each turn. Used up. Quiet.");
    expect(textAt("steel_bars", 0)).toBe("Put up 9 bars. Weld the bars: nothing can cut them until your next turn. Quiet.");
    expect(textAt("quiet_set", 1)).toBe("Calm the cage. The next 2 cards you play this turn are quiet. Draw a card, and 1 more for every 8 panic calmed. Quiet.");
    expect(textAt("found_you", 0)).toBe("Frighten a thing 9. Find every hiding thing: each shows its intent. Loud 2.");
    expect(textAt("there_there", 0)).toBe("Take a thing's Cornered off, and forget the times it got out. Frighten it 3. Quiet.");
    expect(textAt("lose_count", 0)).toBe("Take a thing's Cornered and its whole count off. Frighten it 4. Used up. Quiet.");
    expect(textAt("free_samples", 0)).toBe("Make every loose thing Starstruck: its hits are a quarter softer until it is caged. Used up. Quiet.");
    expect(textAt("musical_chairs", 0)).toBe("Give every loose thing 3 Jittery: each card you aim at one frightens it 1 more for each Jittery. Draw a card. Quiet.");
  });

  it("a card of this part that opens as another card of the pack does stays as a plain card and says nothing more of what stays or leaves (page.look-alike)", () => {
    // Regression: Steel Bars' weld said "no move takes them down", which the gate's reader reads as words of what leaves
    // (its "move"), so Steel Bars opened as Put Up Bars, Double Up and Lean In Hard do and differed on what leaves.
    const keys = Object.keys(KINDS) as KindKey[];
    for (const t of [0, 1] as const) {
      const texts = keys.map((k) => textAt(k, t));
      const openings = openingsOf(texts);
      keys.forEach((k, i) => {
        const kind = KINDS[k] as Kind;
        if (!["plain", "marks", "cage", "variety"].includes(kind.group)) return;
        if (openings[i] === "" || !openings.some((o, j) => j !== i && o === openings[i])) return;
        expect([kind.usedUp === true, fateWords(texts[i]!, game.words?.exhaust)], `${k} at ${t}`).toEqual([false, []]);
      });
    }
  });

  it("its readers grow with the counts the skeleton names", () => {
    const grows = (k: KindKey) => cageScales(game, game.content.cards[cardId(`beast_${k}`)]!);
    expect(grows("short_circuit")).toEqual(["Starstruck on it", "Starstruck on what is loose"]);
    expect(grows("got_you")).toEqual(["aims at it this turn"]);
    expect(grows("tally_marks")).toEqual(["cells A Hundred Days shut"]);
  });

  it("every word has a worth, and every card it writes is worth more than nothing to the run's policy", () => {
    const fight = { nerve: 15, push: 5, caged: 0.5, loudAfter: 2, noise: 1, bars: 3, hype: 1, aimed: 2, panic: 1 };
    for (const w of POOL_WORDS.marks) expect(Number.isFinite(marks.worth(w, 3, fight)), w).toBe(true);
    for (const k of Object.keys(KINDS) as KindKey[]) {
      if (!["plain", "marks", "cage", "variety"].includes((KINDS[k] as Kind).group)) continue;
      if (k === "take_cover" || k === "final_round") continue; // core's Block alone; P-build's `holdNow`
      expect(cageCardWorth(game, kindId(k), false), k).toBeGreaterThan(0);
    }
  });

  it("at a leaf: Jittery on what is loose and Night Shift down are worth something, and a count Cut to Black owes back costs", () => {
    let s = fightOf("counting");
    const boss = thingAt(s, 0) as EnemyUid;
    const leaf = () => marks.value(read(s), cageIn(s), ctxOf());
    expect(leaf()).toBe(0);
    s = edit(s, (_es, c) => void (marksOf(c).jittery[key(boss)] = 3));
    const jittery = leaf();
    expect(jittery).toBeGreaterThan(0);
    s = edit(s, (_es, c) => void (marksOf(c).drawMore = 1));
    expect(leaf()).toBeGreaterThan(jittery);
    s = edit(s, (_es, c) => void (marksOf(c).unbonus[key(boss)] = { count: 4, extra: 0 }));
    expect(leaf()).toBeLessThan(jittery + 3);
  });
});
