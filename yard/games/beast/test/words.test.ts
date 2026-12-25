// The cage's words (synthesis 2, 2.9, 4 and 13.1; T4 unit "words"): every card's text read from its operations at both
// tiers, the rules one an entry, the narration's line for each of the cage's events, the end-turn control's names
// (LN17, LN24), and what the cage shows of itself (asks T3-cage-screen, T3-noise-count, T4-cage-marks). The cards are
// the probe pack's 53 kinds as `cardDefOf` makes them, on the scaffold's chassis, with the real `cage` and a stand-in
// for the dare's words (the dare words its own bet; its test is the dare unit's). The gate's own readers are used where
// a gate reads the words: `cardWords` (content.card-words) and `wordsAlike` (page.look-alike).

import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, Game, GameState, LogEntry, Mechanic, Op } from "../../../packages/core/src/index.ts";
import { CHASSIS_WORDS, NEW_PROFILE, cardTextAt, carriedOf, createLog, encSim, legalActions, newRun, observe, relicText, seed, step, topTier } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/text.ts";
import { encounterState } from "../../../packages/sim/src/bot.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { cardWords } from "../../../packages/lint/src/card-words.ts";
import type { WordsSeen } from "../../../packages/lint/src/look-alike.ts";
import { wordsAlike } from "../../../packages/lint/src/look-alike.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { game as pack } from "../content/index.ts";
import { pieceCaseId } from "../content/fights.ts";
import { fightId } from "../content/keys.ts";
import { cageCounts } from "../mechanics/cage/counts.ts";
import { cage } from "../mechanics/cage/index.ts";
import type { KindKey, KindOp } from "../mechanics/cage/cards.ts";
import { CARDS as SKELETON } from "../content/pool/skeleton.ts";
import { KINDS, KIND_KEYS, PREFIX, cardDefOf, kindId } from "../mechanics/cage/cards.ts";
import { burstFright } from "../mechanics/cage/rules.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import type { CageView, DoorForecast } from "../mechanics/cage/words.ts";
import { CAGE_RULES, IDLE_SAID, MARKS, REFUSED, burstRounding, cageCardText, cageLine, cageNarrate, cageOpText, cageTell, cageView, doorForecast, doorName, enemyOpText, numberWord, payloadName } from "../mechanics/cage/words.ts";
import type { CagePort, CageState, RuleCtx, ThingView, Trophies } from "../mechanics/types.ts";
import { thingDataOf } from "../mechanics/cage/data.ts";
import { BUILT_CARD_EVS, CAGE, CAGE_EVENTS, DARE, FAMILY_IDS, TROPHY_KEYS } from "../mechanics/types.ts";
import { FOES, ruleOf, saysOf } from "../mechanics/cage/foes/index.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { SAYS_LOUD } from "../client/reads.ts";
import { terms } from "../wiki/terms.ts";
import { act, flat } from "./helpers/cage-fixture.ts";
import { foeFight } from "./helpers/foe-fight.ts";

const KEYS = Object.keys(KINDS) as KindKey[];

/** The dare's bet in words of its own, so a dare card renders; nothing of the cage's. */
const bet: Mechanic = {
  id: DARE, role: "risk", secondWay: false, writes: [DARE], tuning: {}, rules: [], check: () => [], hooks: {},
  cardOp: { apply: () => {}, text: (_ev, _n, said) => `dare: the next door shuts on ${said(() => "")} or more` },
};

/** The 53 kinds on the scaffold's chassis, worded by `defining`. */
function wordsGame(defining: Mechanic = cage, cards: Readonly<Record<string, CardDef>> = {}): Game {
  const all = { ...scaffold.content.cards, ...Object.fromEntries(KEYS.map((k) => [kindId(k), cardDefOf(k)])), ...cards };
  return { ...scaffold, content: { ...scaffold.content, cards: all }, rules: { ...scaffold.rules, mechanics: { defining, risk: bet } } } as Game;
}

const game = wordsGame();
const card = (k: KindKey): CardDef => game.content.cards[kindId(k)]!;
const textAt = (k: KindKey, tier: number, g: Game = game): string => cardTextAt({ game: g, combat: null }, g.content.cards[kindId(k)]!, tier);
const faceOf = (k: KindKey, tier: number) => (tier > 0 ? KINDS[k].upgraded : KINDS[k].base);
/** A face's Loud as its last sentence. */
const loudSaid = (loud: number): string => (loud === 0 ? "Quiet." : `Loud ${loud}.`);
/** A clause as a whole number's amount says it. */
const clause = (ev: string, n: number): string => cageOpText(ev, n, (noun) => [String(n), noun(n)].filter((w) => w !== "").join(" "));

/** Every kind's words (or those of `keys`) and where it is once played, as `page.look-alike` reads them: a used-up card exhausted, any other discarded. */
function seen(g: Game, tier: number, keys: readonly KindKey[] = KEYS): WordsSeen[] {
  return keys.map((k) => ({ id: kindId(k), name: KINDS[k].name, text: textAt(k, tier, g), fate: "usedUp" in KINDS[k] ? "exhausted" : "discard" }));
}

/** The probe's 53 kinds, as the pool's parts rewrite them (A3 r1). */
const PROBE = KEYS.filter((k) => (SKELETON as Readonly<Record<string, { readonly probe: boolean } | undefined>>)[k]?.probe === true);

/** A kind's number for one of its words at a tier: a cage word's `n`, or its Block or bet. */
function num(k: KindKey, tier: number, word: string): number {
  for (const o of faceOf(k, tier).ops as readonly KindOp[]) {
    if ("cage" in o && o.cage === word) return o.n;
    if ("block" in o && word === "block") return o.block;
    if ("bet" in o && word === "bet") return o.bet;
  }
  throw new Error(`${k} says no ${word} at tier ${tier}`);
}

/** The faces whose own count makes their Loud (2026-12-22), each by tier: their last sentence. */
const LOUD_BY: Readonly<Partial<Record<KindKey, readonly (string | undefined)[]>>> = {
  encore: [undefined, " Loud 3, or the highest Loud printed on a card you played this turn."],
  // As asked, 2026-12-24: what it has saved up, none on the shelf and in the deck.
  hold_it_in: [" Loud 0 so far.", " Loud 0 so far."],
};

describe("a card's words, read from its operations", () => {
  it("every kind has words at both tiers: whole sentences, none empty, nothing unbuilt, its Loud or Quiet last", () => {
    expect(topTier(game)).toBe(1);
    for (const k of KEYS) {
      for (const tier of [0, 1]) {
        const text = textAt(k, tier);
        expect([k, tier, text]).toEqual([k, tier, expect.stringMatching(/^[A-Z].*\.$/)]);
        expect([k, tier, text.split(/(?<=\.) /).filter((s) => s.replace(/[.\s]/g, "") === "")]).toEqual([k, tier, []]);
        // "Aimed at" is said of the thing, and the bare word is the cage's.
        expect(text).not.toMatch(/not built|undefined|NaN|\[object|\b(aimed(?! at)|dared|loud)\b/);
        expect([k, tier, text.endsWith(LOUD_BY[k]?.[tier] ?? ` ${loudSaid(faceOf(k, tier).loud)}`) || text === loudSaid(faceOf(k, tier).loud)]).toEqual([k, tier, true]);
      }
    }
  });

  it("the starter reads as section 4 says, at both tiers", () => {
    const want: Readonly<Record<"surprise" | "put_up_bars" | "duck" | "hello", readonly [string, string]>> = {
      surprise: ["Frighten a thing 6. Loud 1.", "Frighten a thing 9. Spare Fright hits another thing. Loud 1."],
      put_up_bars: ["Put up 6 bars. Quiet.", "Put up 6 bars, +3 for each calm thing in the cage. Quiet."],
      duck: ["Gain 5 Block. Calm the cage halfway. Quiet.", "Calm the cage halfway. Gain 5 Block, +2 for each push calmed. Quiet."],
      // T5 r9 (looker-rules finding 2): its Loud under the big line, at both faces since 2026-12-22.
      hello: ["Frighten every loose thing 4. Loud 2.", "Frighten every loose thing 4, +1 for each loose thing. Loud 2."],
    };
    for (const [k, [base, up]] of Object.entries(want)) expect([k, textAt(k as KindKey, 0), textAt(k as KindKey, 1)]).toEqual([k, base, up]);
  });

  it("a card says its Loud once, last: a quiet card says Quiet. and never a Loud number", () => {
    for (const k of KEYS)
      for (const tier of [0, 1]) {
        const text = textAt(k, tier);
        const loud = LOUD_BY[k]?.[tier] === undefined ? faceOf(k, tier).loud : 0;
        if (LOUD_BY[k]?.[tier] !== undefined) {
          expect([k, tier, text.split(LOUD_BY[k]![tier]!).length - 1, text.includes("Quiet.")]).toEqual([k, tier, 1, false]);
          continue;
        }
        expect([k, tier, text.split(/\bLoud \d+\./).length - 1, text.split("Quiet.").length - 1]).toEqual([k, tier, loud > 0 ? 1 : 0, loud > 0 ? 0 : 1]);
      }
  });

  // 2026-12-23, fewer words on a face: a dare card leaves it to its dare's tip.
  it("a used-up card says Used up. just before its Loud, at both tiers, a dare card in its dare's tip, and no other card says it", () => {
    const dares = KEYS.filter((k) => /^Dare\b/.test(textAt(k, 0)));
    expect(dares.filter((k) => !("usedUp" in KINDS[k]))).toEqual([]);
    expect(terms.terms.find((t) => t.name === "Dare")!.short).toContain("its card is used up");
    for (const k of KEYS)
      for (const tier of [0, 1]) {
        const text = textAt(k, tier);
        // Squeeze In's better face says when instead (2026-12-22).
        if (k === "squeeze_in" && tier === 1) expect(text.endsWith("Used up the second time. Quiet.")).toBe(true);
        else if ("usedUp" in KINDS[k] && !dares.includes(k)) expect([k, tier, text.endsWith(`Used up. ${loudSaid(faceOf(k, tier).loud)}`)]).toEqual([k, tier, true]);
        else expect([k, tier, text]).toEqual([k, tier, expect.not.stringContaining("Used up")]);
      }
  });

  it("an aimed card names its thing once: the first aimed word says a thing, the words after it say it", () => {
    expect(textAt("selfie", 0)).toBe(`Frighten a thing ${num("selfie", 0, "scare")}. Make it Starstruck. Quiet.`);
    expect(textAt("creepy_mask", 1)).toBe(`Frighten a thing ${num("creepy_mask", 1, "scare") + 3}. Make it Jumpy twice. Loud 1.`);
    expect(textAt("prize", 0)).toBe("Give a thing a prize: it loses its next move. Used up. Loud 1.");
    expect(textAt("double_take", 0)).toBe("Double a thing's Fright. Loud 1.");
    for (const k of KEYS) if (KINDS[k].aimed) for (const tier of [0, 1]) expect([k, tier, textAt(k, tier).split(/\ba (?:loose )?thing\b(?! needs)/i).length - 1]).toEqual([k, tier, 1]);
  });

  // The coordinator, 2026-12-22: "A word with a popout of its own is not explained again on the card", so what a mark does
  // stands in its term. A prize is no word a game uses for this, so its two makers say it (as asked, 2026-12-23).
  it("a mark is named on a card and explained in its popout alone", () => {
    const marks = ["Jumpy", "Starstruck", "Chills", "prize"];
    const explained = new RegExp(`\\b(?:${marks.join("|")})(?: twice)?:`);
    for (const k of KEYS.filter((x) => x !== "prize" && x !== "house")) for (const tier of [0, 1]) expect([k, tier, textAt(k, tier)]).toEqual([k, tier, expect.not.stringMatching(explained)]);
    const says = Object.fromEntries(terms.terms.map((t) => [t.name, t.short]));
    expect(marks.map((m) => says[m])).toEqual([
      "Every Loud lands on it one more time, until a door shuts on it.",
      "Its hits are a quarter softer until a door shuts on it.",
      "Each Chill frightens its thing 1 every turn, with your first card. They stay until a door shuts on it.",
      "A thing holding a prize loses its next move.",
    ]);
  });

  it("a reader with a floor reads as one clause: the floor, and so much more for each point of what it reads", () => {
    expect(textAt("unboxing", 0)).toBe(`Frighten a thing ${num("unboxing", 0, "scare") + faceOf("unboxing", 0).loud}, +${num("unboxing", 0, "scareByHype")} for each Hype. ${loudSaid(faceOf("unboxing", 0).loud)}`);
    expect(textAt("crowd_barrier", 1)).toBe(`Put up ${num("crowd_barrier", 1, "bars")} bars, +${num("crowd_barrier", 1, "barsByHype")} for each Hype. ${loudSaid(faceOf("crowd_barrier", 1).loud)}`);
    // A3 r1 (synthesis 9.6): Echo and Wall of Sound stay in hand, and say so before their Loud.
    expect(textAt("air_horn", 0)).toBe(`Frighten every loose thing ${num("air_horn", 0, "scareLoose")}, +${num("air_horn", 0, "scareByNoise")} for each Loud this turn. Stays until played. Quiet.`);
    expect(textAt("wall_of_sound", 0)).toBe(`Put up ${num("wall_of_sound", 0, "bars")} bars, +${num("wall_of_sound", 0, "barsByNoise")} for each Loud this turn. Stays until played. Quiet.`);
  });

  it("the cage's words follow the card's data: a number moved on a face moves in its words (engine.text-from-data)", () => {
    const bars = cardDefOf("put_up_bars");
    const moved = { ...bars, base: { ...bars.base, effect: bars.base.effect.map((o) => (o.op === "mech" && o.ev === "bars" ? ({ ...o, n: 13 } as Op) : o.op === "mech" && o.ev === "loud" ? ({ ...o, n: 2 } as Op) : o)) } };
    const g = wordsGame(cage, { [bars.id]: moved });
    expect(textAt("put_up_bars", 0, g)).toBe("Put up 13 bars. Loud 2.");
    expect(textAt("put_up_bars", 1, g)).toBe(textAt("put_up_bars", 1));
  });

  // Regression (A1 r1, the verifier's finding 2): New Plan (Give It Away now) said only core's put-back, so a second one played
  // after the first drew the two cards below the card put back, and nothing the player saw said why (cage.put-back).
  it("core's operations on a card are said in core's words, and another module's word in that module's; a card put back says where it goes", () => {
    expect(textAt("give_away", 0)).toContain("raw 2 cards, put one on top. Quiet.");
    expect(textAt("read_rules", 0)).toBe("Discard as many as 2 cards. Draw as many, +1. Quiet.");
    expect(textAt("take_cover", 1)).toBe("Gain 11 Block, and what is left of your Block stays for next turn. Quiet.");
    // A3 r1: the dares' numbers are P-dares'; the order (the dare first, the cage's words, Used up, the Loud) is the cage's.
    expect(textAt("last_to_leave", 0)).toBe(`Dare: the next door shuts on ${num("last_to_leave", 0, "bet")} or more. Put up ${num("last_to_leave", 0, "bars")} bars. Quiet.`);
    expect(textAt("double_dare", 0)).toBe(`Dare: the next door shuts on ${num("double_dare", 0, "bet")} or more. Gain ${num("double_dare", 0, "hype")} Hype. ${loudSaid(faceOf("double_dare", 0).loud)}`);
  });

  it("A Hundred Days says the owner's hundred from the tuning (LN7), and that the bars stay up (LN249)", () => {
    expect(textAt("hundred_days", 0)).toBe(`Shut what pushes hardest in its own cell for ${CAGE_TUNING.hundred} days. The bars stay. Used up. Quiet.`);
  });

  // A3 r1: the probe's words; each pool word's own words are its family's, held by its part's test (test/pool/<part>.test.ts).
  it("every word the cage's cards carry has words of its own; an unknown one is said as its name", () => {
    for (const ev of BUILT_CARD_EVS) expect([ev, clause(ev, 3)]).toEqual([ev, expect.not.stringMatching(new RegExp(`^${ev}$`))]);
    expect(clause("teleport", 3)).toBe("teleport");
    expect(clause("loud", 0)).toBe("quiet");
    expect(clause("loud", 2)).toBe("Loud 2");
    expect(clause("aimed", 0)).toBe("pick a thing");
  });

  it("an amount per a core count is said as core says it", () => {
    const said = cageOpText("bars", { base: 1, per: 2, of: { count: "handSize" } } as never, (noun) => `1 ${noun(1)}, plus 2 for each card in your hand`);
    expect(said).toBe("put up 1 bar, plus 2 for each card in your hand");
  });

  it("junk and a card with no cage word are left to the chassis", () => {
    for (const c of Object.values(game.content.cards).filter((c) => !String(c.id).startsWith(PREFIX))) expect([c.name, cageCardText(game, c, 0)]).toEqual([c.name, null]);
  });

  it("every card fits the words a card holds at every tier, read by content.card-words' own reader against cards.words", async () => {
    const line = TARGETS["cards.words"].value;
    const read = (await cardWords(game)).filter((r) => r.card.startsWith(PREFIX));
    expect(read).toHaveLength(KEYS.length * 2);
    expect(read.filter((r) => r.words > line)).toEqual([]);
  });

  // Regression (2026-12-21): seven faces ran past their box in a full hand. And (the coordinator, 2026-12-22): Thumbnail
  // Face, Speaker Stack and Triple Dog Dare had no picture in the hand, for "the words give way, not the picture". Drawn
  // at 1728 by 934, where the hand's words are 14 px, a face of 130 letters or fewer keeps its picture under a name of one
  // line or two. 2026-12-24: 108 is the longest there is, and a new one shortens its words. A face leaves the sentence of its
  // Loud to its horn (client/reads.ts `SAYS_LOUD`).
  it("no card says more than leaves its picture in the hand", () => {
    const faces = Object.values(pack.content.cards).flatMap((c) =>
      Array.from({ length: topTier(pack) + 1 }, (_, tier) => ({ card: `${c.name}${"+".repeat(tier)}`, letters: cardTextAt({ game: pack, combat: null }, c, tier).replace(SAYS_LOUD, "").length })),
    );
    expect(faces.filter((x) => x.letters > 108)).toEqual([]);
  });

  // Regression (a first-time player on Hard, 2026-12-24): "Cards that add to it add 3 times as much. Price: what you aimed at
  // this fight pushes 2 more." was read three times. A trophy says one thing, and a boss's its price: two sentences.
  it("no trophy says more than two sentences, or more letters than a card", () => {
    const said = Object.values(pack.content.relics).map((r) => ({ name: r.name, text: relicText({ game: pack, combat: null }, r) }));
    expect(said.filter((x) => x.text.length > 108 || x.text.split(/(?<=[.!?]) /).length > 2)).toEqual([]);
  });
});

// A3 r2 (judge-true-text TT-4): core hands the cage the trophies the run holds, and every face printed its base numbers
// under them. A number a trophy sets for the whole run is said on the face; read with none held, the face is as printed.
describe("a card's words under the trophies the run holds (TT-4)", () => {
  const under = (k: KindKey, held: readonly string[]): string => cardTextAt({ game: pack, combat: null, voice: "you", relics: held.map((t) => `${PREFIX}${t}`) } as never, pack.content.cards[kindId(k)]!, 0);
  it("says each number a held trophy sets, and the printed number with none held", () => {
    const cases: readonly [KindKey, string, string, string][] = [
      ["cool_down", "confetti", "Spend all your Hype", "Spend half your Hype"],
      ["unboxing", "second_camera", "+3 for each Hype. Loud 1.", "+6 for each Hype. Loud 2."],
      ["turn_it_up", "second_camera", "Draw a card for every 4 Hype.", "Draw a card for every 2 Hype."],
      ["jump_scare", "bullhorn", "Loud 3.", "Loud 4."],
      ["plus_one", "indoor", "Loud 1.", "Quiet."],
      ["bargain_bin", "must_go", "+4 for each card used up", "+8 for each card used up"],
    ];
    for (const [k, held, printed, lifted] of cases) {
      expect([k, held, under(k, []).includes(printed), under(k, [held]).includes(lifted)]).toEqual([k, held, true, true]);
    }
  });

  // A3 r2 referee (G1, L52): the dare's clause took no trophies, so every dare face printed the base stakes for the whole
  // run under Stunt Mat (forfeit halved) and Prize Budget (2 more forfeit).
  it("a dare face says the stakes the run's trophies set: half the forfeit, and Prize Budget's price", () => {
    const cases: readonly [KindKey, readonly string[], string][] = [
      ["last_to_leave", [], "Dare 7 health for 10 prize money: "],
      ["last_to_leave", ["stunt_mat"], "Dare 3 health for 10 prize money: "],
      ["last_to_leave", ["prize_budget"], "Dare 9 health for 10 prize money: "],
      ["last_to_leave", ["stunt_mat", "prize_budget"], "Dare 5 health for 10 prize money: "],
    ];
    for (const [k, held, stakes] of cases) expect([k, held, under(k, held)]).toEqual([k, held, expect.stringContaining(stakes)]);
  });
});

describe("openings: no two cards read alike and differ in what stays or leaves (page.look-alike)", () => {
  it("the dare cards open with their dare, Scaffolding with its rule, and each power with a sentence of its own", () => {
    for (const k of ["last_to_leave", "bet_i_can", "double_dare"] as const) for (const tier of [0, 1]) expect([k, tier, textAt(k, tier)]).toEqual([k, tier, expect.stringMatching(/^Dare: /)]);
    // A3 r1 (B5): a second Scaffolding puts up its bars at each door that keeps the surplus.
    expect(textAt("scaffolding", 0)).toMatch(/^This fight, bars a door does not need stay up\. /);
    // Every power of the pack says its rule in a sentence of its own, "This fight, ...", and no two say one
    // rule (a floor before it, as Superfan's and The Crowd Goes Wild's Hype, is the part's to order; page.look-alike reads
    // only staying and leaving, and every power is used up).
    const powers = KEYS.filter((k) => "power" in KINDS[k]);
    const rules = powers.map((k) => textAt(k, 0).split(/(?<=\.) /).find((x) => x.startsWith("This fight, ")));
    expect(powers.filter((_, i) => rules[i] === undefined)).toEqual([]);
    expect(new Set(rules).size).toBe(powers.length);
  });

  // A3 r1: the probe's kinds, as the pool rewrites them; the pool's new kinds are read whole by the gate's page.look-alike.
  it("read by the gate's own reader, no pair of the probe's kinds opens alike and differs in staying or leaving, at either tier", () => {
    expect(wordsAlike(seen(game, 0, PROBE))).toEqual([]);
    expect(wordsAlike(seen(game, 1, PROBE))).toEqual([]);
  });

  // A3 r1 fixer (page.look-alike): Packed House and Bars on the House opened "Put up # bars." as the bar cards that stay
  // do, and Lights Flicker opened as Cold Spot does with "and is gone" after it; the first two say their floor with their
  // reader, and Flicker says the stacks are spent with no word of leaving.
  it("read by the gate's own reader, Packed House, Bars on the House and Lights Flicker read apart from every pool card, at either tier", () => {
    for (const tier of [0, 1]) expect(wordsAlike(seen(game, tier)).filter((p) => /Packed House|Bars on the House|Lights Flicker/.test(p))).toEqual([]);
  });

  it("break: a dare card that opens \"Put up 10 bars.\", caught by the look-alike reading beside Put Up Bars", () => {
    const barsFirst: NonNullable<Mechanic["cardText"]> = (g, c, tier) => {
      const text = cageCardText(g, c, tier);
      return c.id === kindId("last_to_leave") && text !== null ? text.replace(/^(Dare: [^.]*\.) (Put up \d+ bars\.)/, "$2 $1") : text;
    };
    const planted = wordsGame({ ...cage, cardText: barsFirst });
    expect(textAt("last_to_leave", 0, planted)).toMatch(new RegExp(`^Put up ${num("last_to_leave", 0, "bars")} bars\\. Dare: `));
    const pairs = wordsAlike(seen(planted, 0, PROBE)).filter((p) => p.includes("Last to Leave"));
    expect(pairs.some((p) => p.includes("Put Up Bars"))).toBe(true);
    for (const p of pairs) expect(p).toMatch(/open alike \("Put up # bars\."\).*Last to Leave (is )?at exhausted/);
  });
});

describe("the rules, one an entry, as section 2 says them", () => {
  it("each rule has its own id under the cage's name and says itself in whole sentences", () => {
    expect(cage.rules).toBe(CAGE_RULES);
    expect(new Set(CAGE_RULES.map((r) => r.id)).size).toBe(CAGE_RULES.length);
    for (const r of CAGE_RULES) {
      expect(r.id).toMatch(/^cage\.[a-z-]+$/);
      expect([r.id, r.text]).toEqual([r.id, expect.stringMatching(/^[A-Z].*\.$/)]);
    }
  });

  it("the rules say the tuning's numbers and the kept cards: the door's price, what this turn's Loud adds up, a burst's half and the half again of what got out", () => {
    const text = (id: string): string => CAGE_RULES.find((r) => r.id === id)!.text;
    expect(text("cage.short")).toContain(`lose ${CAGE_TUNING.doorPrice} health for each bar short`);
    expect(text("cage.short")).toContain("at half the Fright it breaks at");
    expect(text("cage.loud")).toContain("add up the Loud numbers of the cards you played this turn, each once however often it lands");
    expect(text("cage.cornered")).toContain("half again as hard");
    expect(text("cage.kept")).toContain("its last Put Up Bars, its last Duck and its last Hello, Everybody!");
    expect(text("cage.door")).toContain("The cell takes every bar");
  });

  // Regression (A1 r2, the verifier's finding 3): cage.short's "rounded down" could be dropped from the module and
  // rules.json written again with the suite still green; burst-odd tests the burst's rounding, and nothing the sentence's.
  // Regression (the first player, 2026-12-22): it said "Keter things push hardest", while a Keter thing pushes 5 and a
  // Safe one 30.
  it("the push rule gives no class the hardest push, as things of every class push hard and lightly", () => {
    const things = Object.keys(pack.content.enemies).flatMap((e) => thingDataOf(pack, e) ?? []);
    const pushes = (cls: string): number[] => things.filter((t) => t.cls === cls && t.push > 0).map((t) => t.push);
    for (const [a, b] of [["keter", "safe"], ["keter", "euclid"], ["euclid", "safe"]] as const) expect(Math.min(...pushes(a))).toBeLessThan(Math.max(...pushes(b)));
    expect(CAGE_RULES.find((r) => r.id === "cage.push")!.text).not.toMatch(/keter|euclid|safe/i);
  });

  it("cage.short says how a burst rounds an odd nerve, as the burst rounds it", () => {
    const text = CAGE_RULES.find((r) => r.id === "cage.short")!.text;
    // A SCP-610 of nerve 19 gets out at 9 (burst-odd).
    const got = burstFright(19, CAGE_TUNING);
    const exact = (19 * CAGE_TUNING.burstBps) / 10000;
    expect(got).not.toBe(exact);
    expect(text).toContain(`at half the Fright it breaks at, ${got < exact ? "rounded down" : "rounded up"}, or at what it had if that is less, with no extra push`);
    expect(burstRounding({ ...CAGE_TUNING, burstBps: 10000 })).toBe("");
  });
});

describe("the narration's lines and the end-turn control's names", () => {
  it("every event the cage emits has a line; another module's event is not the cage's to tell", () => {
    for (const ev of CAGE_EVENTS) expect([ev, cageTell({ by: CAGE, ev, n: 2 }, CHASSIS_WORDS)]).toEqual([ev, expect.stringMatching(/^[A-Z].*\.$/)]);
    expect(cageTell({ by: DARE, ev: "shut", n: 2 }, CHASSIS_WORDS)).toBeNull();
    expect(cageLine("teleport", 1)).toBeNull();
  });

  it("the lines of 13.1: a thing runs in, the door shuts, you hold the door, the cage bursts", () => {
    expect(cageTell({ by: CAGE, ev: "ran", n: 7, about: { foe: 1 as never } }, CHASSIS_WORDS)).toBe("A thing runs into the cage.");
    expect(cageTell({ by: CAGE, ev: "shut", n: 3 }, CHASSIS_WORDS)).toBe("The door shuts on three.");
    expect(cageTell({ by: CAGE, ev: "held", n: 4 }, CHASSIS_WORDS)).toBe("You hold the door.");
    expect(cageTell({ by: CAGE, ev: "burst", n: 2 }, CHASSIS_WORDS)).toBe("The cage bursts, and two get out.");
    expect(cageTell({ by: CAGE, ev: "burst", n: 1 }, CHASSIS_WORDS)).toBe("The cage bursts, and one gets out.");
  });

  it("with the things' names each line says who", () => {
    expect(cageLine("ran", 7, ["D-Class 1"])).toBe("D-Class 1 runs into the cage.");
    expect(cageLine("shut", 3, ["Chair 1", "Chair 2", "Site Security 3"])).toBe("The door shuts on three: Chair 1, Chair 2 and Site Security 3.");
    expect(cageLine("burst", 2, ["D-Class 1", "Chair 2"])).toBe("The cage bursts, and D-Class 1 and Chair 2 get out.");
    expect(cageLine("cut", 2, ["Site Security 2"])).toBe("Site Security 2 cuts 2 bars off the cage.");
    expect(cageLine("locked", 100, ["The Counting Man"])).toBe("The Counting Man is shut in a cell of its own for one hundred days.");
  });

  it("the control says what the end of the turn does (LN17, LN24): off a fight, and on each forecast", () => {
    const f = (o: Partial<DoorForecast>): DoorForecast => ({ heads: 0, short: 0, press: "none", hold: null, holdOff: null, takes: 0, ...o });
    expect(payloadName("press")).toBe("End turn");
    expect(payloadName("hold")).toBe("End turn: hold the door");
    expect(doorName("press", f({}))).toBe("End turn");
    expect(doorName("press", f({ heads: 2, press: "shut" }))).toBe("End turn: shut the door on two");
    expect(doorName("press", f({ heads: 2, short: 2, press: "burst", hold: 4 }))).toBe("End turn: the cage bursts (2 get out)");
    expect(doorName("hold", f({ heads: 2, short: 2, press: "burst", hold: 4 }))).toBe("End turn: hold the door (take 4)");
    expect(doorName("press", f({ heads: 1, short: 3, press: "burst" }))).toBe("End turn: the cage bursts (1 gets out)");
  });

  it("a refusal says why in a sentence", () => {
    for (const why of ["not-short", "would-end-run", "no-held-door"] as const) expect(REFUSED.hold(why)).toMatch(/^[A-Z"].*\.$/);
    expect(REFUSED.unknown("grow")).toContain('"grow"');
    // A card's refusal follows "cannot play:", lower case as core's (T5 r7, looker-screen S11).
    expect(REFUSED.lockEmpty()).toMatch(/^the cage is empty: [^.]*[^.]$/);
    expect(REFUSED.runNone()).toBe("no loose thing is halfway to breaking");
    for (const r of [REFUSED.hypeNone(), REFUSED.hypeNone(true), REFUSED.nothing()]) expect(r).toMatch(/^[a-z][^.]*[^.]$/);
  });

  // Regression (A4, ask T5-block-job): the run line said the block ("3 cells, the biggest of four things"), counts no
  // card, trophy or page reads, so a player could find no job for them (LN172). The block is still kept for what reads
  // it (the cells A Hundred Days shut), and the run line says none of it.
  it("the run line says no count of the block, which nothing reads", () => {
    const cell = (heads: number, hundred = false) => ({ heads, kinds: [], classes: [], row: 1, hundred });
    const s = newRun(pack, { seed: seed(1), difficulty: "regular", profile: NEW_PROFILE });
    const run = { ...s.run!, mech: { ...s.run!.mech, [CAGE]: { cells: [cell(1), cell(4), cell(2, true)] } } };
    expect(carriedOf(pack, run)).toEqual([]);
  });

  it("an enemy's words in its intent: a guard cuts the bars, a boss calls one in; an unknown word is said as its name", () => {
    expect(enemyOpText("cut", 2)).toBe("cuts 2 bars off the cage");
    expect(enemyOpText("cut", 1)).toBe("cuts 1 bar off the cage");
    expect(enemyOpText("call", 0)).toBe("calls one more in");
    expect(enemyOpText("teleport", 1)).toBe("teleport");
  });

  it("numbers as a person says them", () => {
    expect([numberWord(0), numberWord(2), numberWord(21), numberWord(100), numberWord(103), numberWord(1000)]).toEqual(["zero", "two", "twenty-one", "one hundred", "one hundred and three", "1000"]);
  });
});

// ---- what the cage shows: the view read through the rules on a board of our own ----------------------------------

const NO_TROPHIES = Object.fromEntries(TROPHY_KEYS.map((k) => [k, false])) as unknown as Trophies;
const ctx = (r: Partial<Trophies> = {}): RuleCtx => ({ t: CAGE_TUNING, r: { ...NO_TROPHIES, ...r } });

const thing = (o: Partial<ThingView> & Pick<ThingView, "uid">): ThingView => ({ enemy: "beast_moth", nerve: 8, left: 8, push: 4, cls: "safe", hides: false, counts: 0, hit: 4, times: 1, blow: () => 4, bonus: 0, star: false, stars: 0, ...o });

/** A board the view reads through the rules: its things, and a port that writes nothing. */
function board(things: readonly ThingView[], health = 70): CagePort {
  return {
    things: () => things,
    loseNerve: () => 0,
    useUpCard: () => {},
    askPick: () => {},
    remake: () => false,
    biggestOn: () => 0,
    restoreNerve: () => {},
    cage: () => {},
    count: () => {},
    corner: () => {},
    star: () => {},
    hesitate: () => false,
    resume: () => false,
    draw: () => 0,
    replace: () => 0,
    block: () => {},
    hurt: () => {},
    heal: () => 0,
    health: () => health,
    row: () => 1,
    emit: () => {},
    sign: () => {},
    strikeFlat: () => {},
    lands: () => 0,
    card: () => null,
    loseNerveFrom: () => 0,
    setStars: () => {},
    counted: () => 0,
    uncount: () => {},
    blockNow: () => 0,
    loseBlock: () => 0,
    usedUp: () => 0,
    handSize: () => 0,
    firstCard: () => false,
    useUpHand: () => 0,
    askHand: () => {},
    handToBox: () => {},
    fromBox: () => {},
    showMove: () => {},
    showAgain: () => {},
    calls: (_round, pool) => pool[0]!,
    cardName: () => "",
    hand: () => [],
    deck: () => [],
    take: () => {},
    give: () => {},
    letOut: () => [],
    playedOut: () => [],
    purse: () => 0,
    pay: () => {},
    earn: () => {},
    bring: () => -1,
    fall: () => {},
    layEgg: () => undefined,
  };
}

function cageWith(o: Partial<CageState>): CageState {
  return {
    bars: 0, inCage: [], panic: {}, hype: 0, noise: 0, louder: 0, megaphone: 0,
    powers: { scaffold: 0, echo: 0, wild: 0, amp: 0 },
    spooked: [], prized: [], cornered: {}, found: [], drawn: 0, popperCount: 0, chalk: { ready: 0, pending: 0 }, marks: [], cells: [], dares: 0,
    spent: { padlock: false, padded: false }, written: 1, arrived: {}, called: [],
    ...o,
  };
}

describe("what a player sees of the cage, read through the rules (T3-cage-screen, T4-cage-marks)", () => {
  // Section 9's fixture, as the owner met it: one D-Class (nerve 8, push 4) in the cage, 3 past its nerve.
  const moth = thing({ uid: 1, left: 0 });
  const names = new Map([[1, "D-Class 1"]]);

  it("the owner's moth with 8 bars: push 7 against 8, the door shuts on one", () => {
    const s = cageWith({ bars: 8, inCage: [1], panic: { "1": 3 } });
    const v = cageView([moth], names, s, board([moth]), ctx(), new Set());
    expect([v.bars, v.push, v.door]).toEqual([8, 7, { heads: 1, short: 0, press: "shut", hold: null, holdOff: null, takes: 8 }]);
    expect(v.things[0]).toMatchObject({ name: "D-Class 1", fright: 11, panic: 3, push: 7, inCage: true, marks: [] });
    expect(doorName("press", v.door)).toBe("End turn: shut the door on one");
  });

  it("the owner's moth with 4 bars: 3 short, hold the door (take 6) or the cage bursts (1 gets out)", () => {
    const s = cageWith({ bars: 4, inCage: [1], panic: { "1": 3 } });
    const port = board([moth]);
    const f = doorForecast(s, port, ctx());
    expect(f).toEqual({ heads: 1, short: 3, press: "burst", hold: 3 * CAGE_TUNING.doorPrice, holdOff: null, takes: 0 });
    expect([doorName("hold", f), doorName("press", f)]).toEqual([`End turn: hold the door (take ${3 * CAGE_TUNING.doorPrice})`, "End turn: the cage bursts (1 gets out)"]);
    // Doorstop: the door's price is the key's a bar; a price that would end the run is not offered (promise 6).
    expect(doorForecast(s, port, ctx({ spare_key: true })).hold).toBe(3 * CAGE_TUNING.spareKey);
    expect(doorForecast(s, board([moth], 6), ctx()).hold).toBeNull();
  });

  it("an empty cage: nothing happens at the turn's end and the control says plain End turn", () => {
    const s = cageWith({ bars: 12 });
    const v = cageView([moth].map((x) => ({ ...x, left: 3 })), names, s, board([{ ...moth, left: 3 }]), ctx(), new Set());
    expect(v.door).toEqual({ heads: 0, short: 0, press: "none", hold: null, holdOff: null, takes: 0 });
    expect(doorName("press", v.door)).toBe("End turn");
    expect(v.things[0]).toMatchObject({ fright: 5, inCage: false, push: 4 });
  });

  it("each mark is drawn with its hover's words: Jumpy, a prize, Hiding until a card is aimed at it", () => {
    const hider = thing({ uid: 2, enemy: "beast_chair", hides: true, left: 8 });
    const all = [thing({ uid: 1, left: 6 }), hider];
    const s = cageWith({ spooked: [1], prized: [1] });
    const v = cageView(all, new Map([[1, "D-Class 1"], [2, "Researcher 2"]]), s, board(all), ctx(), new Set());
    expect(v.things.map((x) => x.marks.map((m) => m.name))).toEqual([["Jumpy", "Prize"], ["Hiding"]]);
    expect(v.things[0]!.marks[0]!.tip).toBe("Every Loud lands on it twice, until a door shuts on it.");
    // A3 r1 (B7): Jumpy stacks, and its chip carries its number.
    expect(cageView(all, new Map(), cageWith({ spooked: [1, 1] }), board(all), ctx(), new Set()).things[0]!.marks[0]!.n).toBe(2);
    const found = cageView(all, new Map(), cageWith({ found: [2] }), board(all), ctx(), new Set());
    expect(found.things[1]!.marks).toEqual([]);
  });

  // T5 r5 triage F8: Hype stood on the screen of decks where nothing read it (a maker's, a trophy's), doing nothing.
  it("Hype is shown once a card in the deck reads it, this turn's Loud while one in his hand reads it (2.9; T3-noise-count)", () => {
    const s = cageWith({ hype: 0, noise: 4 });
    const none = cageView([], new Map(), s, board([]), ctx(), new Set(["scare", "bars", "hype", "wild", "hypeByPanic"]));
    expect([none.hype, none.noise]).toEqual([null, null]);
    const both = cageView([], new Map(), s, board([]), ctx(), new Set(["scareByHype", "barsByNoise"]));
    expect([both.hype, both.noise]).toEqual([0, 4]);
    // T5 r6: a reader in the deck and none in his hand: the noise does nothing this turn, so it is not shown (LN172).
    const drawPile = cageView([], new Map(), s, board([]), ctx(), new Set(["scareByHype", "barsByNoise"]), new Set(["scare", "bars"]));
    expect([drawPile.hype, drawPile.noise]).toEqual([0, null]);
    // T5 r5 triage F8: a trophy's Hype with no card that names it stays off the screen.
    expect(cageView([], new Map(), cageWith({ hype: 3 }), board([]), ctx(), new Set()).hype).toBeNull();
  });

  it("the powers down are said in their cards' words, and this turn's apart", () => {
    const s = cageWith({ powers: { scaffold: 1, echo: 25, wild: 1, amp: 1 }, louder: 1, megaphone: 1 });
    const v = cageView([], new Map(), s, board([]), ctx(), new Set());
    expect(v.fight).toEqual([
      "bars a door does not need stay up, and another Scaffolding puts up 4 at each",
      "what runs in frightens every loose thing by ¼ of what it broke at",
      "each thing shut in gives 1 Hype",
      `each Loud of ${CAGE_TUNING.bigLoud} or more lands once more`,
    ]);
    expect(v.turn).toEqual(["every Loud lands once more", "cards you aim frighten 1 more for each Hype"]);
  });
});

describe("the text game's lines for the view", () => {
  const view = (o: Partial<CageView>): CageView => ({
    bars: 0, push: 0, door: { heads: 0, short: 0, press: "none", hold: null, holdOff: null, takes: 0 }, hype: null, noise: null, spareKey: null, fight: [], turn: [], padlock: false, chalk: 0,
    picks: { runNow: null, lockOne: null, soothe: null }, cells: 0, caged: 0, pays: { at: 0, rungs: [], shut: [] }, things: [], ...o,
  });
  const moth = { uid: 1, name: "D-Class 1", cls: "safe" as const, nerve: 8, fright: 11, panic: 3, push: 7, inCage: true, out: 0, marks: [], family: [] };

  it("the cage, what the end of the turn does, and each thing", () => {
    const lines = cageNarrate(view({ bars: 4, push: 7, door: { heads: 1, short: 3, press: "burst", hold: 6, holdOff: null, takes: 0 }, things: [moth] }) as never, { ...CHASSIS_WORDS, health: "nerve" });
    expect(lines).toEqual([
      "Cage: D-Class 1, pushing 7 against 4 bars: 3 short.",
      "  End of turn: hold the door (take 6), and the cell takes every bar, or the cage bursts: 1 gets out at half the Fright it breaks at, and hits half again as hard, and each point of its hits breaks one of the 4 bars before it reaches you.",
      "  D-Class 1 (class Safe): Fright 11 of 8, extra push 3; in the cage, pushing 7.",
    ]);
    // 2026-12-24: a burst gives no Fright, so one that flew in with little keeps that.
    const flewIn = { ...moth, uid: 2, name: "Hall Moth 2", fright: 2, panic: 0 };
    const burst = (...things: (typeof moth)[]): string => cageNarrate(view({ push: 7, door: { heads: things.length, short: 7, press: "burst", hold: null, holdOff: null, takes: 0 }, things }) as never, CHASSIS_WORDS)[1]!;
    expect(burst(moth, flewIn)).toContain("2 get out at half the Fright they break at, or what they have if that is less, and hit");
    expect(burst(flewIn)).toContain("1 gets out at the Fright it has, and hits");
    // T5 r7, looker-first-timer F5: a hold its price would end the run is not offered, and the line says why.
    const off = cageNarrate(view({ bars: 4, push: 7, door: { heads: 1, short: 3, press: "burst", hold: null, holdOff: 6, takes: 0 }, things: [moth] }) as never, CHASSIS_WORDS);
    expect(off[1]).toBe("  End of turn: the cage bursts: 1 gets out at half the Fright it breaks at, and hits half again as hard, and each point of its hits breaks one of the 4 bars before it reaches you; holding the door would cost 6, the last of your health.");
  });

  it("an empty cage, Hype and this turn's Loud, the powers, the picks, the cells and a thing's marks", () => {
    const loose = { ...moth, fright: 5, panic: 0, push: 4, inCage: false, out: 1, marks: [{ id: "spooked" as const, name: "Jumpy", tip: "Every Loud number lands on it twice." }] };
    const lines = cageNarrate(view({ bars: 6, hype: 3, noise: 0, fight: ["a shut door takes only the bars it needs"], turn: ["every Loud number counts twice"], picks: { runNow: 1, lockOne: null, soothe: null }, cells: 2, caged: 3, things: [loose] }) as never, CHASSIS_WORDS);
    expect(lines).toEqual([
      "Cage: empty, 6 bars up.",
      "  End of turn: the cage is empty, and its bars stay up.",
      "  Hype: 3.",
      "  Loud this turn: 0, the numbers on the cards you played, added up.",
      "  This fight: a shut door takes only the bars it needs.",
      "  This turn: every Loud number counts twice.",
      "  Last One In would run D-Class 1 into the cage.",
      "  Shut in this fight: 3, in two cells.",
      "  D-Class 1 (class Safe): Fright 5 of 8; loose; in the cage it would push 4. It got out once. Jumpy: every Loud number lands on it twice.",
    ]);
  });

  it("The Stick of Chalk's Fright waiting for his next card is said while it waits (T5 r6)", () => {
    expect(cageNarrate(view({ chalk: 3 }) as never, CHASSIS_WORDS)).toContain("  The Stick of Chalk: your next card also gives every loose thing 3 Fright.");
    expect(cageNarrate(view({}) as never, CHASSIS_WORDS).some((l) => l.includes("Chalk"))).toBe(false);
  });

  // Regression (found in a playthrough, 2026-12-24): the list had Little Bear 2 and 3, by which a command names them, and
  // the cage's lines Little Bear 1 and 2.
  it("numbers those of one name as the text game's own list does, in every room", () => {
    let offset = 0;
    for (const { id } of Object.values(pack.content.cases)) {
      const s = encounterState(pack, { caseId: id, difficulty: "regular", soured: false, deck: Array.from({ length: 6 }, () => ({ card: kindId("duck"), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 70 }, 1);
      const o = observe(pack, s), text = renderObservation(o);
      if (o.screen.view !== "encounter") throw new Error(`${id} is no fight`);
      const list = text.slice(text.indexOf("Enemies:"));
      const listed = [...list.matchAll(/^ {2}([^:\n]+): /gm)].map((m) => m[1]!);
      const caged = [...text.matchAll(/^ {2}(\S.*?) \(class (?:Safe|Euclid|Keter)\): Fright /gm)].map((m) => m[1]!);
      // The gap in SCP-3125's room is nobody's nerve.
      expect([id, caged.length]).toEqual([id, o.screen.enemies.filter((e) => thingDataOf(pack, e.enemy)?.aside !== true).length]);
      expect([id, caged.filter((x) => !listed.includes(x))]).toEqual([id, []]);
      const seen = new Map<string, number>();
      for (const e of o.screen.enemies) {
        seen.set(e.name, (seen.get(e.name) ?? 0) + 1);
        if (seen.get(e.name)! > 1 && e.uid !== seen.get(e.name)) offset++;
      }
    }
    expect(offset).toBeGreaterThan(0);
  });

  // T5 r7, looker-first-timer F1: a door takes every bar, and the forecast said only "the door shuts on one".
  it("a door that shuts says so and what bars its cell takes, and The Old Padlock's door says what it leaves", () => {
    const shut = { heads: 2, short: 0, press: "shut" as const, hold: null, holdOff: null, takes: 0 };
    expect(cageNarrate(view({ door: shut }) as never, CHASSIS_WORDS)[1]).toBe("  End of turn: the door shuts on two.");
    expect(cageNarrate(view({ bars: 16, door: { ...shut, takes: 16 } }) as never, CHASSIS_WORDS)[1]).toBe("  End of turn: the door shuts on two, and the cell takes every bar.");
    expect(cageNarrate(view({ bars: 16, door: { ...shut, takes: 7 }, padlock: true }) as never, CHASSIS_WORDS)[1]).toBe("  End of turn: the door shuts on two, and the cell takes 7 bars (The Old Padlock leaves half the bars it does not need).");
  });
});

describe("the cage's words at the chassis's every face", () => {
  it("the cage words every card it fires, so no card of the pack is left blank at any tier (mechanic.card-words)", () => {
    for (const k of KEYS) for (const tier of [0, 1]) expect([k, tier, (cageCardText(game, card(k), tier) ?? "").trim() !== ""]).toEqual([k, tier, true]);
  });
});

// ---- on the probe pack, through the engine (the reading every screen and the text game make) ---------------------

/** A fight of the pack with a deck of these kinds in this order: three D-Class, or the room named. */
function fightOn(deck: readonly KindKey[], room = fightId("moths")): GameState {
  return encounterState(pack, { caseId: room, difficulty: "regular", soured: false, deck: deck.map((k) => ({ card: kindId(k), upgraded: false })), relics: [], flags: [], hp: pack.content.economy.maxHp }, 1);
}

/** Play the first card of this kind in hand, on the first loose thing where it is aimed. */
function playKind(s: GameState, k: KindKey): GameState {
  const o = observe(pack, s);
  const hand = o.screen.view === "encounter" ? o.screen.hand : [];
  const c = hand.find((h) => h.card === kindId(k));
  if (c === undefined) throw new Error(`no ${k} in hand`);
  const play = legalActions(pack, s).find((l) => l.action.t === "play" && l.action.card === c.uid);
  if (play === undefined) throw new Error(`${k} cannot be played`);
  const r = step(pack, s, play.action);
  if (!r.ok) throw new Error(`${k}: ${JSON.stringify(r)}`);
  return r.state;
}

describe("on the probe pack, through the engine", () => {
  it("the pack words every card by the cage, and with the real dare a dare card opens with its stakes, in the budget", () => {
    expect(pack.rules.mechanics.defining.cardText).toBe(cageCardText);
    // A3 r1: the dare's own words for its stakes are P-dares'; the card opens with them.
    for (const k of ["last_to_leave", "bet_i_can", "double_dare"] as const) for (const tier of [0, 1]) expect([k, tier, textAt(k, tier, pack)]).toEqual([k, tier, expect.stringMatching(/^Dare \d+ health for \d+ prize money/)]);
    expect(wordsAlike(seen(pack, 0, PROBE))).toEqual([]);
    expect(wordsAlike(seen(pack, 1, PROBE))).toEqual([]);
  });

  it("a thing frightened into an empty cage: the control's names are payloadName's, and say the burst and the held door's price", () => {
    let s = fightOn(["surprise", "surprise", "surprise", "surprise", "surprise", "surprise", "surprise", "surprise", "surprise", "surprise"], pieceCaseId({ key: "a2_lab" }));
    s = playKind(s, "surprise");
    s = playKind(s, "surprise");
    const es = encSim({ game: pack, state: s, log: createLog(false) });
    const screen = observe(pack, s).screen as { readonly mech?: Readonly<Record<string, unknown>>; readonly mechLines?: readonly string[] };
    const v = screen.mech?.[CAGE] as unknown as CageView;
    const inCage = v.things.filter((x) => x.inCage);
    expect(inCage).toHaveLength(1);
    expect(inCage[0]!.fright).toBeGreaterThanOrEqual(inCage[0]!.nerve);
    expect(v.door).toMatchObject({ heads: 1, press: "burst", short: v.push - v.bars });
    const names = observe(pack, s).endTurnNames ?? {};
    const keys = legalActions(pack, s).filter((l) => l.action.t === "endTurn");
    for (const l of keys) expect([l.key, names[l.key]]).toEqual([l.key, payloadName((l.action as { readonly payload: string }).payload, es)]);
    expect(Object.values(names)).toContain("End turn: the cage bursts (1 gets out)");
    if (v.door.hold !== null) expect(Object.values(names)).toContain(`End turn: hold the door (take ${v.door.hold})`);
    expect(screen.mechLines?.[0]).toMatch(/^Cage: Maz Hatter \d, pushing \d+ against 0 bars: \d+ short\.$/);
  });

  it("the cage's events reach the log in its own words, each a sentence and never a code", () => {
    let s = fightOn(["surprise", "surprise", "surprise", "surprise", "surprise", "surprise", "surprise", "surprise", "surprise", "surprise"]);
    const told: { readonly ev: string; readonly told: string | undefined }[] = [];
    const walk = (x: LogEntry): void => {
      if ("children" in x) x.children.forEach(walk);
      else if (x.e === "mech" && x.by === CAGE) told.push({ ev: x.ev, told: x.told });
    };
    for (let i = 0; i < 2; i++) {
      const o = observe(pack, s);
      const c = (o.screen.view === "encounter" ? o.screen.hand : []).find((h) => h.card === kindId("surprise"))!;
      const play = legalActions(pack, s).find((l) => l.action.t === "play" && l.action.card === c.uid)!;
      const r = step(pack, s, play.action);
      if (!r.ok) throw new Error(JSON.stringify(r));
      r.events.forEach(walk);
      s = r.state;
    }
    expect(told.map((t) => t.ev)).toContain("ran");
    for (const t of told) expect([t.ev, t.told]).toEqual([t.ev, expect.stringMatching(/^[A-Z].*\.$/)]);
    // The port tells each event with the board in hand: the thing by its name, and a count with its new total.
    expect(told.find((t) => t.ev === "ran")?.told).toMatch(/^D-Class( \d)? runs into the cage\.$/);
  });

  // Regression (the fresh player, 2026-12-22): as below, for every event the rules can send and not only those a card's play
  // meets: the names are read from the rules' own files.
  it("every event of the cage has words, or is written down as one that says nothing", () => {
    const dir = new URL("../mechanics/", import.meta.url);
    const sent = readdirSync(dir, { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".ts"))
      .flatMap((f) => [...readFileSync(new URL(f, dir), "utf8").matchAll(new RegExp(`"((?:${[...FAMILY_IDS, "trophies", "dares"].join("|")}):[A-Za-z_]+)"`, "g"))].map((m) => m[1]!));
    const names = [...new Set([...CAGE_EVENTS, ...sent])];
    expect(names).toContain("aims:again");
    expect(names.length).toBeGreaterThan(CAGE_EVENTS.length + 50);
    expect(names.filter((ev) => [0, 1, 2].some((n) => cageLine(ev, n, ["D-Class"]) === null))).toEqual([]);
    for (const ev of names) for (const n of [0, 1, 2]) expect(cageLine(ev, n, ["D-Class"]), ev).not.toMatch(/[a-z]:[a-z]/i);
  });

  // Regression (the fresh player, 2026-12-22): Over Your Shoulder's second hit was read aloud as "Cage: aims:again 0."
  it("no card's play, and no turn's end after it, reads out the name of an event", () => {
    const wordless = new Set<string>();
    for (const k of KIND_KEYS) for (const tier of [0, 1]) {
      const f = foeFight([{ key: "grey", fright: 3 }, { key: "moth", fright: 2 }, { key: "moth", in: true }], [[k, tier], "surprise", "duck"], { bars: 9 });
      const plays = legalActions(f.game, f.s).filter((l) => l.action.t === "play" && l.action.card === f.hand[0]);
      for (const l of plays) {
        const played = act(f.s, l.key, f.game);
        const ends = legalActions(f.game, played.state).find((x) => x.action.t === "endTurn");
        for (const e of flat([...played.events, ...(ends === undefined ? [] : act(played.state, ends.key, f.game).events)])) if (e.e === "mech" && e.told === undefined) wordless.add(`${e.by} ${e.ev} (${k})`);
      }
    }
    expect([...wordless]).toEqual([]);
  });
});

// Regression (a first-time player, 2026-12-23): three words stood for one strip, Fright, nerve and panic, and "Fill its bar"
// beside "Put up 6 bars" was read as the cage's. What fills on a thing is its Fright; it breaks at a number.
describe("one word for what fills on a thing", () => {
  const stringsIn = (x: unknown): readonly string[] => (typeof x === "string" ? [x] : typeof x === "object" && x !== null ? Object.values(x).flatMap(stringsIn) : []);

  it("no card, trophy, rule, line of the fight or page of the wiki says nerve or panic, or calls a thing's Fright a bar", () => {
    const { content } = pack;
    const said = {
      cards: Object.values(content.cards).flatMap((c) => [0, 1].map((tier) => cardTextAt({ game: pack, combat: null }, c, tier))),
      relics: Object.values(content.relics).map((r) => relicText({ game: pack, combat: null }, r)),
      words: stringsIn(pack.words),
      rules: Object.values(pack.rules.mechanics ?? {}).flatMap((m) => ((m as Mechanic).rules ?? []).map((r) => r.text)),
      foes: Object.keys(FOES).flatMap((k) => [...ruleOf(k), saysOf(k, false) ?? "", saysOf(k, true) ?? ""]),
      lines: CAGE_EVENTS.flatMap((ev) => [0, 1, 3].flatMap((n) => [[], ["D-Class 1"], ["D-Class 1", "D-Class 2"]].map((names) => cageLine(ev, n, names) ?? ""))),
      counts: cageCounts().map((c) => c.says),
      marks: [...stringsIn(MARKS), ...stringsIn(IDLE_SAID), REFUSED.runNone()],
      wiki: [...terms.terms.flatMap((x) => [x.name, x.short, ...stringsIn(x.page)]), ...Object.values(QUESTIONS).flat().flatMap((x) => [x.q, x.a])],
    };
    for (const [where, all] of Object.entries(said)) {
      expect(all.length, where).toBeGreaterThan(5);
      expect(all.filter((s) => /\b(?:nerve|panic)|\b(?:its|his|their|whose|thing's) bar\b/i.test(s)), where).toEqual([]);
    }
  });
});
