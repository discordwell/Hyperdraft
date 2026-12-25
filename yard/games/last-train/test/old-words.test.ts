// The train's words: every card's text read from its acts at both tiers, the Cinder's, the rules one an entry, the
// narration's line for each of the train's events, what the train shows of itself, and the fittings' words. The cards
// are the game's kinds and the Cinder as `cards.ts` makes them, on the scaffold's chassis, with the real `train` and `ash`. The gate's own readers are used where a gate reads the words:
// `content.card-words` and `page.look-alike`'s `wordsAlike`. Each break runs the same example on a planted copy.

import { describe, expect, it } from "vitest";
import type { CardDef, Game, MechEvent, Mechanic, RelicDef } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, cardTextAt, observe, runExample, setPath, topTier } from "../../../packages/core/src/index.ts";
import type { Ctx } from "../../../packages/lint/src/types.ts";
import { TARGETS } from "../../../harness/targets.ts";
import cardWordsCheck, { cardWords as gateCardWords } from "../../../packages/lint/src/card-words.ts";
import type { WordsSeen } from "../../../packages/lint/src/look-alike.ts";
import { wordsAlike } from "../../../packages/lint/src/look-alike.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { plan } from "../bible/plan.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { CARD_KEYS, CINDER, FITTING_KEYS, OWNER_KEYS, card, fitting } from "../content/keys.ts";
import { relicOf } from "../content/relics.ts";
import { ash } from "../mechanics/ash/index.ts";
import { ASH_TUNING } from "../mechanics/ash/tuning.ts";
import { train } from "../mechanics/train/index.ts";
import { CARD_DEFS, KINDS, OWNER_WORDS } from "../mechanics/train/cards.ts";
import { aimOf } from "../mechanics/train/aim.ts";
import { freshTurn, leave, runTrain } from "../mechanics/train/run.ts";
import { whistle } from "../mechanics/train/whistle.ts";
import { cardData } from "../mechanics/train/data.ts";
import { layCost } from "../mechanics/train/lays.ts";
import { examples, game as pack } from "../content/index.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import { faceWords } from "../mechanics/train/face.ts";
import { berthOffer } from "../mechanics/train/offers.ts";
import { rulesAt, trainRules } from "../mechanics/train/rulebook.ts";
import { TRAIN_TELLS, trainTell } from "../mechanics/train/tells.ts";
import { trainNarrate, trainObserve } from "../mechanics/train/view.ts";
import { freshTrain } from "../mechanics/train/turn.ts";
import { cardWords, carWords, cinderWords, dataWords, fittingWords, hardJunkWords, relicWords } from "../mechanics/train/words.ts";
import type { CardData, TrainState } from "../mechanics/types.ts";
import { FIRST_EVENTS, GROWN_EVENTS, ROAD_EVENTS, TRAIN, flatActs } from "../mechanics/types.ts";
import { EAR_TAG, words as PACK_WORDS } from "../content/words.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers-old/fake-port.ts";
import { endTurn, fightOf, fixture, read, trainIn } from "./helpers-old/train-fixture.ts";

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "last-train", plan, root: YARD, stamp, workers: 1, plant: null };

/** A module that words the train's cards by `cardText`, and states them as the train does. */
function trainWith(cardText: NonNullable<Mechanic["cardText"]>): Mechanic {
  return { id: TRAIN, role: "defining", secondWay: false, writes: [TRAIN], tuning: {}, rules: [], check: () => [], hooks: {}, cardText };
}

/** The kinds and the Cinder on the scaffold's chassis, with the game's fittings and the modules' tunings where the pack states them. */
function wordsGame(defining: Mechanic = train as unknown as Mechanic): Game {
  const cards = Object.fromEntries(CARD_DEFS.map((c) => [c.id, c]));
  const tuning = { ...scaffold.content.tuning, mech: { train: TRAIN_TUNING, ash: ASH_TUNING } };
  return { ...scaffold, content: { ...scaffold.content, cards, relics: pack.content.relics, tuning }, rules: { ...scaffold.rules, mechanics: { defining, risk: ash as unknown as Mechanic } } } as Game;
}

/** `g` with one path of its content set (core `setPath`, as a fork's arm sets it). */
const withPath = (g: Game, path: string, value: unknown): Game => ({ ...g, content: setPath(g.content, path.split("."), value) as Game["content"] });

const game = wordsGame();
const cardOf = (g: Game, k: CardKey): CardDef => g.content.cards[card(k)]!;
const textAt = (k: CardKey, tier: number, g: Game = game): string => cardTextAt({ game: g, combat: null }, cardOf(g, k), tier);
const dataOfKind = (k: CardKey): CardData => cardData(cardOf(game, k))!;

/** A card's Coupled face as its words give it: what follows its last "Couple: " ("Play or couple: ", "Couple for 1: "). */
const coupledOf = (text: string): string => text.split(/ouple(?: for \d)?: /).at(-1)!;
/** What playing a kind costs at a tier. */
const costOf = (k: CardKey, tier: number): number => {
  const c = cardOf(game, k);
  if (c.type === "junk") throw new Error(`${k} is junk`);
  return (tier > 0 ? c.upgraded : c.base).cost;
};
const hashed = (s: string): string => s.replace(/\d+/g, "#");

/** His sentence at tier 1 for the six whose upgrade does more than move a number. */
const UPGRADED: Readonly<Partial<Record<CardKey, string>>> = {
  salvage_crew: "Whenever a carriage deals damage, draw a card and gain 2 Block.",
  double_shift: "Activate the preceding carriage twice more.",
  dead_mans_switch: "When this carriage is destroyed, activate every other carriage twice.",
  runaway_boiler: "Triple your Heat. Take 1 damage for every 5 Heat remaining at end of turn.",
  coupling_rod: "Swap two carriages. Activate both, then the one ahead again.",
  dining_car: "Whenever you draw your third or ninth card this turn, gain 1 energy.",
};

/**
 * Promise 14's words, read off a game: each of the owner's eight whose Coupled face at tier 0 is not his words exactly,
 * or whose Coupled face at tier 1 is neither his sentence with the tier's numbers nor its own in `UPGRADED`. Empty when
 * every one keeps them.
 */
function ownerWordsMissed(g: Game): string[] {
  const out: string[] = [];
  for (const k of OWNER_KEYS) {
    const want = OWNER_WORDS[k]!;
    const [t0, t1] = [textAt(k, 0, g), textAt(k, 1, g)];
    if (coupledOf(t0) !== want) out.push(`${k} at tier 0 reads "${coupledOf(t0)}"`);
    if (hashed(coupledOf(t1)) !== hashed(UPGRADED[k] ?? want)) out.push(`${k} at tier 1 reads "${coupledOf(t1)}"`);
  }
  return out;
}

/** What stays or stands by a card's words where it is the hand or a foe, not the card itself: no two cards are told apart by it. */
const OF_ANOTHER = /\b(?:keep your hand|foe stands on a carriage)\b/g;

/** Every kind's words and where it is once played, as `page.look-alike` reads them: a played kind goes to the discard pile; the Cinder is never played. */
function seen(g: Game, tier: number): WordsSeen[] {
  return CARD_DEFS.map((c) => ({ id: c.id, name: c.name, text: cardTextAt({ game: g, combat: null }, c, tier).replace(OF_ANOTHER, ""), fate: c.id === CINDER ? null : "discard" }));
}

describe("a card's words, read from its acts", () => {
  it("every kind has words at both tiers: its two faces named, what it does in the deck before them, whole sentences, nothing unbuilt", () => {
    expect(topTier(game)).toBe(1);
    for (const k of CARD_KEYS)
      for (const tier of [0, 1]) {
        const text = textAt(k, tier);
        expect([k, tier, text]).toEqual([k, tier, expect.stringMatching(/^(?:[A-Z][^:]*\. )?(Play: [A-Z].*\. Couple(?: for \d)?: [A-Z].*|Play(?: for \d,)? or couple(?: for \d)?: [A-Z].*)\.$/)]);
        expect(text).not.toMatch(/not built|undefined|NaN|\[object|\.\.|  /);
      }
  });

  it("the starter reads as its numbers are, at both tiers", () => {
    expect([textAt("headbutt", 0), textAt("headbutt", 1)]).toEqual(["Play: Deal 6 damage. Couple: Deal 2 damage.", "Play: Deal 9 damage. Couple: Deal 3 damage."]);
    expect([textAt("brace", 0), textAt("brace", 1)]).toEqual(["Play: Gain 5 Block. Couple: Gain 2 Block.", "Play: Gain 8 Block. Couple: Gain 3 Block."]);
  });

  it("promise 14: the owner's eight's Coupled faces read his words at tier 0, exactly, and his sentences with the tier's numbers at tier 1", () => {
    expect(OWNER_KEYS.filter((k) => OWNER_WORDS[k] !== undefined)).toHaveLength(8);
    expect(ownerWordsMissed(game)).toEqual([]);
    for (const k of OWNER_KEYS) expect([k, faceWords(KINDS[k].coupled[0], "coupled")]).toEqual([k, OWNER_WORDS[k]]);
    expect(textAt("coal_shovel", 0)).toBe("Play: Generate 5 Heat and draw a card. Couple: Generate 3 Heat.");
    expect(textAt("steam_hammer", 1)).toBe("Play: Spend your Heat, up to 5. Deal 5 damage, plus 6 for each. Couple: Spend 2 Heat to deal 24 damage.");
  });

  it("break: an owner word changed (Coal Shovel's Coupled face \"Gain 3 Heat.\"), caught by promise 14's example", () => {
    const planted = wordsGame(trainWith((g, c, tier) => (c.id === card("coal_shovel") ? (cardWords(g, c, tier) ?? "").replace("Couple: Generate", "Couple: Gain") : cardWords(g, c, tier))));
    expect(ownerWordsMissed(planted)).toEqual(['coal_shovel at tier 0 reads "Gain 3 Heat."', 'coal_shovel at tier 1 reads "Gain 5 Heat."']);
  });

  it("the Cinder: it can't be played, lays for the lay floor as a dead carriage, and burns for the ash's number; on fork F2's other arm it stays", () => {
    expect(cardTextAt({ game, combat: null }, game.content.cards[CINDER]!, 0)).toBe("Can't be played. If you still hold it when your turn ends, it burns you for 2 and is gone. Coupled for 1, it does nothing.");
    expect(cardTextAt({ game, combat: null, relics: [fitting("asbestos_gloves")] }, game.content.cards[CINDER]!, 0), "with Asbestos Gloves").toContain("burns you for 1 and is gone.");
    const hot = withPath(withPath(game, "tuning.mech.ash.burn", 3), "tuning.mech.train.layFloor", 2);
    expect(cardTextAt({ game: hot, combat: null }, hot.content.cards[CINDER]!, 1)).toBe("Can't be played. If you still hold it when your turn ends, it burns you for 3 and is gone. Coupled for 2, it does nothing.");
    const stay = withPath(game, "tuning.mech.ash.cinders", "stay");
    expect(cardTextAt({ game: stay, combat: null }, stay.content.cards[CINDER]!, 0)).toBe(cinderWords(TRAIN_TUNING, { ...ASH_TUNING, cinders: "stay" }));
    expect(cinderWords(TRAIN_TUNING, { ...ASH_TUNING, cinders: "stay" })).not.toMatch(/burns/);
  });

  it("the words follow the card's data: a number moved on a face moves in its words, and Runaway Boiler's 5 is the tuning's", () => {
    const moved = withPath(game, "cards.rivet_gun.mech.train.coupled.0.0.n", 7);
    expect(textAt("rivet_gun", 0, moved)).toBe("Play: Deal 5 damage, and again for each card coupled this turn. Couple: Deal 7 damage. Whenever you couple another card, this carriage activates again.");
    const every = withPath(game, "tuning.mech.train.boilerEvery", 4);
    expect(textAt("runaway_boiler", 0, every)).toBe("Play or couple: Double your Heat. Take 1 damage for every 4 Heat remaining at end of turn.");
  });

  it("a card's words are its data's at both tiers, and the same acts on both faces are said once", () => {
    for (const k of CARD_KEYS) for (const tier of [0, 1]) expect(dataWords(dataOfKind(k), tier, TRAIN_TUNING, costOf(k, tier))).toBe(textAt(k, tier));
    expect(textAt("runaway_boiler", 1)).toBe("Play or couple: Triple your Heat. Take 1 damage for every 5 Heat remaining at end of turn.");
  });

  it("no card's words name a number of turns (L75), but how long a foe is Flagged or Rattled: a carriage activates each turn by the rule", () => {
    const lasts = /\b(?:Flag|Rattle)\b[^.;]*? for \d+ turns?\b/gi;
    for (const k of CARD_KEYS) for (const tier of [0, 1]) expect([k, tier, /\b\d+ turns?\b|\bturn \d+\b/i.test(textAt(k, tier).replace(lasts, ""))]).toEqual([k, tier, false]);
  });

  it("a card with no train data is left to the chassis, but Hard's junk, which the train lays as a dead carriage, says its lay", () => {
    for (const c of Object.values(scaffold.content.cards)) expect([c.name, cardWords(game, c, 0)]).toEqual([c.name, c.id === game.content.hardJunk ? hardJunkWords(game) : null]);
    // Regression (ask T7-ear-tag-words; early slice, verifier r2 finding 7): the Ear Tag's face named no lay, and a lay took the train's lay floor.
    const junk = Object.values(scaffold.content.cards).find((c) => c.id === game.content.hardJunk)!;
    expect(cardWords(game, junk, 0)).toContain(`Coupled for ${TRAIN_TUNING.layFloor}`);
  });

  it("the Ear Tag says that it never leaves the deck, that it can't be played, and what its lay costs", () => {
    const tagged: Game = { ...game, words: { ...game.words, ...PACK_WORDS }, content: { ...game.content, cards: { ...game.content.cards, [EAR_TAG.id]: EAR_TAG }, hardJunk: EAR_TAG.id } } as Game;
    const text = cardTextAt({ game: tagged, combat: null }, EAR_TAG, 0);
    expect(text).toBe("It never leaves your deck. Can't be played. Coupled for 1, it does nothing.");
    // Read as the early slice's verifier read it (r1 finding 9): no workshop words; and as A1's verifier read it (finding
    // 10, L102): nothing of how it came to be in the deck.
    expect(text).not.toMatch(/nothing takes it out|puts it in your deck|Hard's price/);
  });

  it("every card fits the words a card holds at every tier, read by content.card-words' own reader against cards.words", async () => {
    const line = TARGETS["cards.words"].value;
    const read = await gateCardWords(game);
    expect(read).toHaveLength(CARD_DEFS.length * 2);
    for (const r of read) expect([r.card, r.tier, r.words <= line]).toEqual([r.card, r.tier, true]);
    const v = await cardWordsCheck.run(game, ctx);
    expect([v.state, v.faults ?? []]).toEqual(["pass", []]);
  });

  it("break: a card past the word budget (Scalding Jet with Scalded's rule on its face), caught by content.card-words", async () => {
    const scald = " Each foe it hits is Scalded: every carriage's hit on it does 2 more damage until the end of this turn, and it hits you for 2 less.";
    const long = wordsGame(trainWith((g, c, tier) => (c.id === card("scalding_jet") ? `${cardWords(g, c, tier) ?? ""}${scald}` : cardWords(g, c, tier))));
    const v = await cardWordsCheck.run(long, ctx);
    expect([v.state, v.faults?.map((f) => f.path)]).toEqual(["fail", [`content cards.${card("scalding_jet")}`]]);
  });
});

describe("openings: no two cards read alike and differ in what stays or leaves (page.look-alike)", () => {
  /** Moove Over's words are final (24 December 2026); the reader takes its "move your carriages" for a card that goes away. */
  const alike = (g: Game, tier: 0 | 1): readonly string[] => wordsAlike(seen(g, tier)).filter((x) => !x.includes("Moove Over"));

  it("read by the gate's own reader, no pair opens alike and differs in staying or leaving, at either tier", () => {
    expect(alike(game, 0)).toEqual([]);
    expect(alike(game, 1)).toEqual([]);
  });

  it("break: Dead Man's Switch opening as Double Shift does (\"Play: Activate your back carriage.\") and then sending it to the discard pile, caught by the look-alike reading", () => {
    const planted = wordsGame(
      trainWith((g, c, tier) =>
        c.id === card("dead_mans_switch") ? "Play: Activate your back carriage. Then knock it loose: its card goes to your discard pile. Couple: When this carriage is destroyed, activate every other carriage." : cardWords(g, c, tier),
      ),
    );
    const flagged = alike(planted, 0);
    expect(flagged).toHaveLength(1);
    expect(flagged[0]).toMatch(/^words: Double Shift and Dead Man's Switch open alike \("Play: Activate your back carriage\."\)/);
  });
});

describe("the rules, one an entry (LN286's three among them)", () => {
  it("each rule has its own id under the train's name and says itself in whole sentences", () => {
    const rules = trainRules();
    expect(new Set(rules.map((r) => r.id)).size).toBe(rules.length);
    for (const r of rules) {
      expect([r.id, r.id.startsWith("train.")]).toEqual([r.id, true]);
      expect([r.id, r.text]).toEqual([r.id, expect.stringMatching(/^[A-Z].*\.$/)]);
      expect(r.text).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(train.rules).toEqual(rules);
  });

  it("the rules of play or lay, the run, the whistle, Heat and the carriage hit are there, and LN286's three", () => {
    const ids = trainRules().map((r) => r.id);
    // Those of `first`: Wide open, alight, cows aboard, in the way, Flagged, the order of the turn's end, what is given late. And Rattled.
    for (const id of ["train.wide", "train.alight", "train.cows", "train.in-the-way", "train.flagged", "train.rattled", "train.turn-end", "train.later"]) expect(ids).toContain(id);
    for (const id of ["train.cars", "train.lay", "train.coupled", "train.run", "train.again", "train.sit-out", "train.whistle", "train.highball", "train.heat", "train.car-hit", "train.end", "train.pick-up", "train.pick-up-cap", "train.fitting-cars", "train.back-car", "train.wreck", "train.bill", "train.sell-back"]) expect(ids).toContain(id);
  });

  it("the rules say the tuning's numbers and arms: carriages, the lay floor, the highball, the carriage hit, the chain, the cap's fare", () => {
    const text = (rs: ReturnType<typeof rulesAt>): string => rs.map((r) => r.text).join(" ");
    expect(text(rulesAt())).toMatch(/starts with three empty carriages.*up to eight.*never costs less than 1.*pay 1 energy.*takes up to 10 of it and is destroyed, and you take the rest.*a rider brings 3 money instead/);
    expect(text(rulesAt())).toMatch(/one Cinder into your ash pan for every carriage that activated in it\..*It costs 3 energy\..*deals 3 damage to every foe/);
    const other = text(rulesAt({ ...TRAIN_TUNING, startFlatcars: 4, layFloor: 2, highball: 2, carHit: "hold", hold: 10, chain: "loop", pickUpAtCap: 20, firesAtCoupling: false, backCar: "none" }));
    expect(other).toMatch(/starts with four empty carriages.*never costs less than 2.*first activate on the next pass.*pay 2 energy.*10 Hold.*a rider brings 20 money instead/);
    expect(other).toMatch(/a Coupling Rod never sets off a Coupling Rod that one set off/);
    expect(other).not.toMatch(/carriage short/);
  });
});

// Regressions (A1 r1, L52: what the text says is what the game does). Three sentences said less than the module plays,
// each found by an example unit and mended at the integrator: train.leaves named three ways a car leaves and the Devil's
// pull is a fourth; train.again capped a card's fires of a car at once a pass, and two Double Shifts fire one Coal Shovel
// twice in one pass, since the cap is a chain's; train.aim named no place for a foe aboard that stands on no car.
describe("the rules say what the module plays (A1 r1 examples' findings)", () => {
  const ruleText = (id: string): string => trainRules().find((r) => r.id === id)!.text;

  it("train.leaves names each way run.ts `leave` takes a carriage off: hit, burned up, hooked, pulled off, uncoupled", () => {
    const said: Readonly<Record<string, string>> = { loose: "hit", burnUp: "burned up", hook: "hooked", pull: "pulled off", uncouple: "uncoupled" };
    const ways = [["discard", undefined], ["discard", "burnUp"], ["hook", undefined], ["discard", "pull"], ["hand", undefined]] as const;
    for (const [to, told] of ways) {
      const f = fakeFight();
      const ctx = fakeCtx(f);
      onFlatcar(ctx, f, 1, addCard(f, 1, "brace"));
      leave(ctx, 1, to, undefined, told);
      const ev = f.log.flatMap((e) => (e.e === "mech" ? [e.ev] : []))[0]!;
      expect([ev, ruleText("train.leaves")]).toEqual([ev, expect.stringContaining(said[ev]!)]);
    }
  });

  it("train.again caps a card's activations of a carriage in one chain, not in one pass: two Double Shifts activate one Coal Shovel three times a pass", () => {
    const f = fakeFight();
    const ctx = fakeCtx(f, { tuning: { chain: "loop" } });
    onFlatcar(ctx, f, 1, addCard(f, 1, "coal_shovel"));
    onFlatcar(ctx, f, 2, addCard(f, 2, "double_shift"));
    onFlatcar(ctx, f, 3, addCard(f, 3, "double_shift"));
    runTrain(ctx, "run");
    const shovelFires = f.log.filter((e) => e.e === "mech" && e.ev === "fire" && e.about?.card === 1).length;
    expect(shovelFires).toBe(3);
    expect(ruleText("train.again")).toMatch(/at most once in a chain/);
    expect(ruleText("train.again")).not.toMatch(/once a pass/);
  });

  // A1 fixer (verifier finding 6, L52): the rules held to play by their sentences were three; train.run's sentence could
  // say the pass runs from the rear, in words.ts and rules.json alike, and every test still passed. Each order a rule
  // names is read here off the module's own play.
  /** The flatcars (from 1) of the cars that fired, in order. */
  const fired = (f: ReturnType<typeof fakeFight>): number[] => f.log.flatMap((e) => (e.e === "mech" && e.ev === "fire" && e.about?.flatcar !== undefined ? [e.about.flatcar] : []));

  it("train.run says the pass runs from carriage 1 to the last, as runTrain plays it", () => {
    const f = fakeFight();
    const ctx = fakeCtx(f);
    for (const n of [1, 2, 3]) onFlatcar(ctx, f, n, addCard(f, n, "brace"));
    runTrain(ctx, "run");
    expect(fired(f)).toEqual([1, 2, 3]);
    expect(ruleText("train.run")).toMatch(/every loaded carriage from carriage 1 to the last/);
    expect(ruleText("train.run")).not.toMatch(/from the last|rear first|from the caboose/);
  });

  it("train.sit-out says the back carriages sit out for the Drag, as runTrain plays it", () => {
    const f = fakeFight();
    const ctx = fakeCtx(f);
    for (const n of [1, 2, 3]) onFlatcar(ctx, f, n, addCard(f, n, "brace"));
    ctx.s.drag = 1;
    runTrain(ctx, "run");
    expect(fired(f)).toEqual([1, 2]);
    expect(ruleText("train.sit-out")).toMatch(/the back carriages, as many as the Drag, sit out/);
  });

  it("train.whistle says the laid cards activate in carriage order, as the whistle plays them: laid on 2 and 1, 1 activates first", () => {
    const f = fakeFight();
    const ctx = fakeCtx(f);
    f.hand = [addCard(f, 1, "brace"), addCard(f, 2, "brace")];
    whistle(ctx, { lays: [{ card: 2, flatcar: 2 }, { card: 1, flatcar: 1 }], lever: "end" });
    expect(fired(f)).toEqual([1, 2]);
    expect(ruleText("train.whistle")).toMatch(/each card you coupled activates once, front to back/);
  });

  // A1 r2 verifier finding 4 (L52): train.lay (LN214) could say a lay costs 1 less, and train.coupled (LN218) that a
  // coupled card comes round in the draw, in words.ts and rules.json alike, and every test still passed.
  it("train.lay (LN214) says coupling a card costs what playing it costs, never under the lay floor, and can be taken back until the turn ends, as layCost and the whistle play it", () => {
    const floor = TRAIN_TUNING.layFloor;
    for (const [k, play] of [["ram", 2], ["headbutt", 1], ["blowdown", 0]] as const) {
      const f = fakeFight();
      f.hand = [addCard(f, 1, k)];
      const ctx = fakeCtx(f);
      expect([k, layCost(ctx, 1, 0)]).toEqual([k, Math.max(play, floor)]);
      expect(ctx.s.cars["1"]).toBeUndefined();
      whistle(ctx, { lays: [{ card: 1, flatcar: 1 }], lever: "end" });
      expect([k, ctx.s.cars["1"]]).toEqual([k, 1]);
    }
    expect(ruleText("train.lay")).toMatch(new RegExp(`Either way it costs its cost, but coupling never costs less than ${floor} unless the card says so\\. Until you end your turn you can take a card you coupled back\\.`));
    expect(ruleText("train.lay")).not.toMatch(/\d+ less(?! than)|cheaper|for free/);
  });

  it("train.coupled (LN218) says a coupled card is out of the draw until the fight ends or its carriage is destroyed, then back in the deck, as coupled-out-of-draw plays it and `leave` takes it back", () => {
    const ex = examples.find((e) => e.id === "coupled-out-of-draw")!;
    const report = runExample(pack, ex);
    expect([report.failures, report.ok]).toEqual([[], true]);
    const f = fakeFight();
    const ctx = fakeCtx(f);
    onFlatcar(ctx, f, 1, addCard(f, 1, "brace"));
    leave(ctx, 1, "discard");
    expect([f.coupled, f.discard]).toEqual([[], [1]]);
    expect(ruleText("train.coupled")).toMatch(/stays on the train and out of your draw until the fight ends or its carriage is destroyed\. It goes back into your deck when the fight ends\./);
    expect(ruleText("train.coupled")).not.toMatch(/comes round|in your draw|shuffled/);
  });

  it("train.aim: the train hits the weakest foe until the sight is set, then the one it is on, as aimOf plays it", () => {
    const f = fakeFight([{ key: "inspector", hp: 40, at: "aboard" }, { key: "heeler", hp: 30, at: "alongside" }]);
    const ctx = fakeCtx(f);
    expect(aimOf(ctx)).toBe(101);
    ctx.s.aim = 100;
    expect(aimOf(ctx)).toBe(100);
    expect(ruleText("train.aim")).toMatch(/hit the foe your sight is on\..*Until you set it, your carriages hit the foe with the least health\./);
  });
});

describe("the narration's lines", () => {
  const ev = (e: string, n: number, flatcar?: number): MechEvent => (flatcar === undefined ? { by: TRAIN, ev: e, n } : { by: TRAIN, ev: e, n, about: { block: flatcar - 1 } });

  it("every event the train words has a whole sentence; another event is the chassis's plain line", () => {
    // A carriage starting to activate, a Play line done, a carriage or a fitting that answers, the sight moved and one copy cast (`casts` says how many) are quiet marks: told as "", they say no line (protocol narrate.ts).
    const quiet = ["firing", "aim", "gather", "held", "fling", "closeUp", "lined", "cast", "reply", "replied", "works", "worked"];
    for (const e of quiet) for (const told of [trainTell(ev(e, 2, 3), CHASSIS_WORDS), trainTell(ev(e, 1), CHASSIS_WORDS)]) expect([e, told]).toEqual([e, ""]);
    for (const e of [...FIRST_EVENTS, ...GROWN_EVENTS, ...ROAD_EVENTS]) expect(Object.keys(TRAIN_TELLS)).toContain(e);
    for (const e of Object.keys(TRAIN_TELLS).filter((k) => !quiet.includes(k))) {
      for (const told of [trainTell(ev(e, 2, 3), CHASSIS_WORDS), trainTell(ev(e, 1), CHASSIS_WORDS)]) {
        expect([e, told]).toEqual([e, expect.stringMatching(/^[A-Z0-9].*\.$/)]);
        expect(told).not.toMatch(/undefined|NaN|null/);
      }
    }
    expect(trainTell(ev("toString", 1), CHASSIS_WORDS)).toBeNull();
    expect(trainTell(ev("nothing", 1), CHASSIS_WORDS)).toBeNull();
  });

  it("the lines: a carriage activates, a Highball, Wide open, Cinders, cows, a carriage destroyed, what comes next turn", () => {
    expect(trainTell(ev("fire", 12, 3), CHASSIS_WORDS)).toBe("Carriage 3 activates: 12 damage.");
    expect(trainTell(ev("fire", 0, 1), CHASSIS_WORDS)).toBe("Carriage 1 activates.");
    expect(trainTell(ev("highball", 3), CHASSIS_WORDS)).toBe("Your train activates again: 3 carriages.");
    // Regression (ask T7-early-highball-words): a highball with no carriage coupled said "the whole train runs again, 0 carriages".
    expect(trainTell(ev("highball", 0), CHASSIS_WORDS)).toBe("No carriage holds a card, so none activates.");
    expect(trainTell(ev("loose", 0, 2), CHASSIS_WORDS)).toBe("Carriage 2 is destroyed.");
    expect(trainTell(ev("wide", 3), CHASSIS_WORDS)).toBe("Wide open: the whole train is set alight, 3 carriages.");
    expect([trainTell(ev("light", 2, 1), CHASSIS_WORDS), trainTell(ev("burnUp", 0, 1), CHASSIS_WORDS)]).toEqual(["Carriage 1 is set alight.", "Carriage 1 burns up."]);
    expect([trainTell(ev("cows", 1, 2), CHASSIS_WORDS), trainTell(ev("cab", 2), CHASSIS_WORDS)]).toEqual(["A cow climbs aboard carriage 2.", "2 cows climb into the cab."]);
    expect([trainTell(ev("burned", 1), CHASSIS_WORDS), trainTell(ev("held", 2), CHASSIS_WORDS)]).toEqual(["A Cinder burns.", ""]);
    expect([trainTell(ev("later", 1), CHASSIS_WORDS), trainTell(ev("laterEnergy", 1), CHASSIS_WORDS)]).toEqual(["You draw 1 more card next turn.", "You have 1 more energy next turn."]);
    expect(trainTell(ev("couple", 0, 1), CHASSIS_WORDS)).toBe("A card couples on carriage 1.");
    expect(trainTell(ev("hook", 0, 4), CHASSIS_WORDS)).toBe("The hook takes carriage 4.");
    expect(train.tell?.(ev("fire", 12, 3), CHASSIS_WORDS)).toBe("Carriage 3 activates: 12 damage.");
  });

  it("names the card a line is about where the port gives its name", () => {
    expect(trainTell(ev("couple", 0, 1), CHASSIS_WORDS, "Coal Shovel")).toBe("Coal Shovel couples on carriage 1.");
    expect(trainTell(ev("loose", 0, 2), CHASSIS_WORDS, "Brace")).toBe("Carriage 2 is destroyed, and Brace goes to your discard pile.");
    expect(trainTell(ev("uncouple", 0, 3), CHASSIS_WORDS, "Brace")).toBe("Brace is uncoupled from carriage 3.");
    expect(trainTell(ev("hook", 0, 4), CHASSIS_WORDS, "Brace")).toBe("The hook takes Brace from carriage 4.");
    expect(trainTell(ev("pull", 0, 1), CHASSIS_WORDS, "Steam Hammer")).toBe("The Devil pulls Steam Hammer off carriage 1.");
    expect(trainTell(ev("fire", 6, 1), CHASSIS_WORDS, "Steam Hammer")).toBe("Carriage 1 activates: 6 damage.");
  });
});

describe("what the player sees of the train", () => {
  /** Section 9's train on turn 3, planted: Coal Shovel on 1, Steam Hammer (tier 1) on 2 with a foe aboard, 3 free, Salvage Crew on 4 at Drag 1. */
  const state = (): TrainState => ({
    ...freshTrain(4), cars: { "1": 11, "2": 12, "4": 13 }, order: [11, 12, 13], heat: 4, drag: 1, boarders: { "2": 99 }, hook: [14], built: 2, berthsDone: true,
  });
  const cards = { "11": { name: "Coal Shovel", key: "coal_shovel", tier: 0 }, "12": { name: "Steam Hammer", key: "steam_hammer", tier: 1 }, "13": { name: "Salvage Crew", key: "salvage_crew", tier: 0 }, "14": { name: "Brace", key: "brace", tier: 0 } };

  it("each carriage with its card, paint and chip; a carriage that sits out says why, and what goes on all the same; the hook's cards and the models built", () => {
    const v = trainObserve(game, state(), cards) as unknown as TrainView;
    expect([v.heat, v.drag, v.free, v.hook, v.built]).toEqual([4, 1, 1, ["Brace"], 2]);
    expect(v.flatcars.map((f) => [f.flatcar, f.card?.name ?? null, f.card?.paint ?? null, f.sits, f.chip])).toEqual([
      [1, "Coal Shovel", "lemon", null, "Generate 3 Heat."],
      [2, "Steam Hammer", "azure", "boarder", "Sits out: a foe stands on it."],
      [3, null, null, null, "empty"],
      [4, "Salvage Crew", "jade", "drag", "Sits out: Drag. Except while your train activates, this still works: Whenever a carriage deals damage, draw a card."],
    ]);
    const clear = trainObserve(game, { ...state(), drag: 0, boarders: {} }, cards) as unknown as TrainView;
    expect(clear.flatcars[1]!.chip).toBe("Spend 2 Heat to deal 24 damage.");
  });

  // Regression (a stranger's look, 2026-12-24): a card laid where a foe then climbed on was said to activate as the turn ends.
  it("a card laid this turn with a foe on it sits out too, and stays", () => {
    const s: TrainState = { ...state(), drag: 0, boarders: { "3": 99 }, laid: [{ card: 14, flatcar: 3 }] as unknown as TrainState["laid"] };
    const v = trainObserve(game, s, cards);
    expect((v as unknown as TrainView).flatcars.map((f) => f.sits)).toEqual([null, null, "boarder", null]);
    expect(trainNarrate(v, {} as never).find((x) => x.includes("Carriage 3"))).toBe("  Carriage 3: Brace (bone), coupled this turn: it stays, for a foe stands on it. Sits out: a foe stands on it.");
  });

  it("a carriage with cows aboard says the numbers it will deal and gain, and an alight one how long it has", () => {
    const named = {
      "31": { name: "Rivet Gun", key: "rivet_gun", tier: 0 },
      "32": { name: "Buckshot", key: "buckshot", tier: 0 },
      "33": { name: "Cow Tipping", key: "cow_tipping", tier: 0 },
      "34": { name: "Hot Box", key: "hot_box", tier: 0 },
    };
    const s: TrainState = { ...state(), drag: 0, boarders: {}, hook: [], cars: { "1": 31, "2": 32, "3": 33, "4": 34 }, cows: { "31": 2, "32": 4, "33": 1, "34": 1 }, alight: { "31": 2, "32": 1 }, cab: 0 };
    const v = trainObserve(game, s, named) as unknown as TrainView;
    expect(v.flatcars.map((f) => [f.cows, f.alight, f.chip])).toEqual([
      [2, 2, "Deal 5 damage. Whenever you couple another card, this carriage activates again. Alight: it activates twice, and burns up as your next turn ends."],
      [4, 1, "Deal 5 damage three times. Alight: it activates twice, and burns up as this turn ends."],
      [1, null, "Deal damage equal to half of your Block, plus 1."],
      [1, null, "Generate 2 Heat. Gain 3 Block for each carriage that just generated Heat."],
    ]);
    // Heat takes no cows, and a card's own face, on no carriage, reads none.
    expect(carWords(game, "coal_shovel", 0, { flatcar: 1, coupled: [1], cows: 3 })).toBe("Generate 3 Heat.");
    const sitting = trainObserve(game, { ...s, drag: 4 }, named) as unknown as TrainView;
    expect(sitting.flatcars[0]!.chip).toBe("Sits out: Drag. Except while your train activates, this still works: Whenever you couple another card, this carriage activates again. Alight: it burns up as your next turn ends.");
  });

  // Regression (ask T7-car-words; early slice, verifier r4 finding 1): Coupling Rod on flatcar 1 beside Brace on 2 said
  // "Swap two carriages. Activate both." on its car, and at the whistle swapped nothing and activated car 2 alone. A car's
  // chip is what it will do where it stands: the cars its acts reach by number, and none where there is none, by the
  // rules the acts read (acts.ts `swapPair`; ask T7-early-rod-ends: at an end the two cars nearest it).
  it("a carriage's chip names the carriages it reaches from where it stands, and says so where there is none", () => {
    const named = {
      "21": { name: "Coupling Rod", key: "coupling_rod", tier: 0 },
      "22": { name: "Brace", key: "brace", tier: 0 },
      "23": { name: "Headbutt", key: "headbutt", tier: 0 },
      "24": { name: "Double Shift", key: "double_shift", tier: 0 },
      "25": { name: "Open Her Up", key: "open_her_up", tier: 0 },
      "26": { name: "Cut Loose", key: "cut_loose", tier: 0 },
    };
    const chips = (cars: Record<string, number>): readonly string[] => (trainObserve(game, { ...state(), drag: 0, boarders: {}, hook: [], cars }, named) as unknown as TrainView).flatcars.map((f) => f.chip);
    expect(chips({ "1": 21, "2": 22, "3": 23 })[0]).toBe("Swap carriages 2 and 3. Activate both.");
    expect(chips({ "1": 22, "2": 23, "4": 21 })[3]).toBe("Swap carriages 1 and 2. Activate both.");
    expect(chips({ "1": 22, "2": 21, "4": 23 })[1]).toBe("Swap carriages 1 and 4. Activate both.");
    expect(chips({ "1": 21, "2": 22 })[0]).toBe("Only one other carriage, so nothing swaps. Activate carriage 2.");
    expect(chips({ "3": 21 })[2]).toBe("No other carriage, so nothing swaps or activates.");
    expect(chips({ "1": 24, "3": 22 })[0]).toBe("No carriage ahead of it to activate.");
    expect(chips({ "1": 22, "3": 24 })[2]).toBe("Activate carriage 1 again.");
    expect(chips({ "1": 22, "4": 25 })[3]).toBe("No carriage behind it to activate. Drop 1 Cinder into your ash pan.");
    expect(chips({ "2": 25, "3": 22 })[1]).toBe("Activate carriage 3 and drop 1 Cinder into your ash pan.");
    expect(chips({ "1": 26, "3": 22 })[0]).toBe("Uncouple carriage 3 to your hand.");
    expect(chips({ "3": 26 })[2]).toBe("No carriage behind it to uncouple.");
    // A car that reaches no car reads as its face; `carWords` is the chip's words for a card where it would stand.
    expect(chips({ "1": 22 })[0]).toBe("Gain 2 Block.");
    expect(carWords(game, "coupling_rod", 0, { flatcar: 2, coupled: [1, 2, 3] })).toBe("Swap carriages 1 and 3. Activate both.");
    // A card's own face keeps the owner's words (promise 14): only its car, where it stands, names the cars.
    expect(faceWords(KINDS.coupling_rod.coupled[0], "coupled")).toBe("Swap two carriages. Activate both.");
  });

  // Ask T7-early-named: the fight brackets each car a foe's intent names, so the view says which they are. Read through
  // the real module: the fixture's heeler snaps at the rear car every other turn.
  it("names the carriages the foes' intents name this turn, in train order, and none on a turn that names none", () => {
    let s = fightOf("second", ["brace", "brace", "brace", "brace", "brace", "headbutt", "headbutt", "headbutt", "headbutt", "headbutt"]);
    const namedNow = (): readonly number[] => {
      const v = observe(fixture, s);
      return ((v.screen.view === "encounter" ? v.screen.mech?.[TRAIN] : null) as unknown as TrainView).named;
    };
    // Turn 1: no car is coupled, so the snap at the rear car names none.
    expect(namedNow()).toEqual([]);
    const hand = read(s).enc.piles.hand.map((h) => h.uid as unknown as number);
    s = endTurn(s, `${hand[0]}@1,${hand[1]}@2,${hand[2]}@3`).state;
    // Turn 2: the heeler bites Daisy, and names no car.
    expect(namedNow()).toEqual([]);
    s = endTurn(s).state;
    // Turn 3: the snap again, at the rear car, whichever flatcar that is now.
    const coupled = Object.keys(trainIn(s).cars).map(Number);
    expect(coupled.length).toBeGreaterThan(0);
    expect(namedNow()).toEqual([Math.max(...coupled)]);
  });

  it("the text game's lines for the view", () => {
    expect(trainNarrate(trainObserve(game, state(), cards), CHASSIS_WORDS)).toEqual([
      "Train: Heat 4, Drag 1, 1 of 4 carriages empty.",
      "  Carriage 1: Coal Shovel (lemon). Generate 3 Heat.",
      "  Carriage 2: Steam Hammer (azure). Sits out: a foe stands on it.",
      "  Carriage 3: empty.",
      "  Carriage 4: Salvage Crew (jade). Sits out: Drag. Except while your train activates, this still works: Whenever a carriage deals damage, draw a card.",
      "  On the hook: Brace.",
      "  Models the Company Town has built: 2.",
    ]);
    // The tallies the train counts are said when there are any: a car's damage last pass, cows, repeats, cards drawn past the hand.
    const busy: TrainState = { ...state(), drag: 0, boarders: {}, hook: [], built: 0, lastRun: { "11": 0, "12": 24 }, cows: { "11": 1 }, cab: 2, turn: { ...freshTurn(), count: { repeat: 2, drawnPast: 1 } } };
    expect(trainNarrate(trainObserve(game, busy, cards), CHASSIS_WORDS)).toEqual([
      "Train: Heat 4, Drag 0, 1 of 4 carriages empty.",
      "  Carriage 1: Coal Shovel (lemon). Generate 3 Heat. 1 cow aboard.",
      "  Carriage 2: Steam Hammer (azure). Spend 2 Heat to deal 24 damage. It last dealt 24.",
      "  Carriage 3: empty.",
      "  Carriage 4: Salvage Crew (jade). Whenever a carriage deals damage, draw a card.",
      "  In the cab: 2 cows, for the next card you couple.",
      "  Repeats this turn: 2.",
      "  Extra cards drawn this turn: 1.",
    ]);
  });
});

describe("the words of the train's acts between fights (the Berth; the stops' are test/road.test.ts's)", () => {
  it("a Berth's offer says the card and its carriage in words read cold (ask T7-cold-words)", () => {
    // Regression: "Berth on flatcar 2: Brace, for free" did not read cold; the board reads "<name>, for <price>".
    expect(berthOffer(2, "Brace")).toEqual({ name: "Brace starts every fight on carriage 2", price: "free" });
  });
});

describe("the fittings' words (8.3)", () => {
  const says = (k: FittingKey): string | null => relicWords(pack, relicOf(k));

  it("every fitting has its words in whole sentences, with its rules' numbers", () => {
    for (const k of FITTING_KEYS) expect([k, says(k)]).toEqual([k, expect.stringMatching(/^[A-Z].*\.$/)]);
    expect(says("bigger_whistle")).toBe("A Highball costs no energy. The second time your train activates each turn, it Rattles every foe for 1 turn.");
    expect(fittingWords([{ do: "while", what: "fewerCinders", n: 3 }])).toBe("A Highball drops 3 fewer Cinders.");
    expect(says("brass_bell")).toBe("Your front carriage activates twice.");
    // Regression (a cold reader, 2026-12-23): "damage you take for your Heat" read as if Heat held hurt her. One card makes it hurt, and the fitting names it.
    const burners = Object.values(KINDS).filter((k) => flatActs([...k.played, ...k.coupled].flat()).some((a) => a.do === "boiler")).map((k) => k.name);
    expect(burners).toHaveLength(1);
    expect(says("brass_boiler")).toContain(`${burners[0]} burns you 1 for every 10 Heat, not every 5.`);
    expect(says("first_class_berth")).toBe("Choose a card and one of your first three carriages. It starts every fight coupled there.");
    expect(relicWords(pack, { ...relicOf("cab_lantern"), mech: undefined } as unknown as RelicDef), "a relic that is no fitting of the train's").toBeNull();
  });

  it("the fittings the cold read failed say what they do in words read cold (asks T7-cold-words, T7-siding-cap)", () => {
    expect(says("pressure_gauge")).toBe("Each turn, gain 1 Block for every two colours your carriages show, and 1 energy if they show three or more.");
    expect(fittingWords([{ do: "while", what: "noSmoke" }])).toBe("You still see what a foe hidden in smoke will do.");
    expect(says("asbestos_gloves")).toBe("Start each fight with a Cinder in your hand. You can play Cinders for free. Each deals 4 damage. One you still hold as your turn ends burns you for only 1.");
    expect(fittingWords([{ do: "while", what: "moreCars", n: 2 }, { do: "while", what: "moreDraw", n: -1 }])).toBe("Your train has two more carriages (at most 10). Draw 1 fewer card each turn.");
    expect(says("old_flatcar")).toBe("Your train has one more carriage (at most 9).");
    for (const k of FITTING_KEYS) expect([k, says(k)]).toEqual([k, expect.not.stringMatching(/\bcap\b|\bpaints?\b|in the smoke/)]);
  });

  it("Flying Switch says its free lay and what it takes", () => {
    expect(says("flying_switch")).toBe("The first card you couple each turn costs nothing. Your train has one carriage fewer (at most 7).");
  });
});
