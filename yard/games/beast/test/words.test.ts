// The cage's words (synthesis 2, 2.9, 4 and 13.1; T4 unit "words"): every card's text read from its operations at both
// tiers, the rules one an entry, the narration's line for each of the cage's events, the end-turn control's names
// (LN17, LN24), and what the cage shows of itself (asks T3-cage-screen, T3-noise-count, T4-cage-marks). The cards are
// the probe pack's 53 kinds as `cardDefOf` makes them, on the scaffold's chassis, with the real `cage` and a stand-in
// for the dare's words (the dare words its own bet; its test is the dare unit's). The gate's own readers are used where
// a gate reads the words: `cardWords` (content.card-words) and `wordsAlike` (page.look-alike).

import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, Game, Mechanic } from "../../../packages/core/src/index.ts";
import { cardTextAt, legalActions, observe, relicText, topTier } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/text.ts";
import { encounterState } from "../../../packages/sim/src/bot.ts";
import type { WordsSeen } from "../../../packages/lint/src/look-alike.ts";
import { wordsAlike } from "../../../packages/lint/src/look-alike.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { game as pack } from "../content/index.ts";
import { cageCounts } from "../mechanics/cage/counts.ts";
import { cage } from "../mechanics/cage/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { CARDS as SKELETON } from "../content/pool/skeleton.ts";
import { KINDS, KIND_KEYS, cardDefOf, kindId } from "../mechanics/cage/cards.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import { IDLE_SAID, MARKS, REFUSED, cageLine, cageView } from "../mechanics/cage/words.ts";
import type { CagePort, CageState, RuleCtx, ThingView, Trophies } from "../mechanics/types.ts";
import { thingDataOf } from "../mechanics/cage/data.ts";
import { CAGE_EVENTS, DARE, FAMILY_IDS, TROPHY_KEYS } from "../mechanics/types.ts";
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

/** Every kind's words (or those of `keys`) and where it is once played, as `page.look-alike` reads them: a used-up card exhausted, any other discarded. */
function seen(g: Game, tier: number, keys: readonly KindKey[] = KEYS): WordsSeen[] {
  return keys.map((k) => ({ id: kindId(k), name: KINDS[k].name, text: textAt(k, tier, g), fate: "usedUp" in KINDS[k] ? "exhausted" : "discard" }));
}

/** The probe's 53 kinds, as the pool's parts rewrite them (A3 r1). */
const PROBE = KEYS.filter((k) => (SKELETON as Readonly<Record<string, { readonly probe: boolean } | undefined>>)[k]?.probe === true);

describe("a card's words, read from its operations", () => {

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

describe("openings: no two cards read alike and differ in what stays or leaves (page.look-alike)", () => {

  // A3 r1: the probe's kinds, as the pool rewrites them; the pool's new kinds are read whole by the gate's page.look-alike.
  it("read by the gate's own reader, no pair of the probe's kinds opens alike and differs in staying or leaving, at either tier", () => {
    expect(wordsAlike(seen(game, 0, PROBE))).toEqual([]);
    expect(wordsAlike(seen(game, 1, PROBE))).toEqual([]);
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
    draw: () => 0,
    replace: () => 0,
    block: () => {},
    hurt: () => {},
    heal: () => 0,
    health: () => health,
    row: () => 1,
    came: () => 0,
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
    calls: (_round, pool) => pool[0]!,
    cardName: () => "",
    hand: () => [],
    deck: () => [],
    take: () => {},
    letGo: () => {},
    give: () => {},
    letOut: () => [],
    bringBack: () => [],
    moveOut: () => {},
    playedOut: () => [],
    purse: () => 0,
    pay: () => {},
    places: () => 8,
    bringIn: () => [],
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

  // T5 r5 triage F8: Hype stood on the screen of decks where nothing read it (a maker's, a trophy's), doing nothing.
  it("Hype is shown once a card in the deck reads it, this turn's Loud while one in his hand reads it (2.9; T3-noise-count)", () => {
    const s = cageWith({ hype: 0, noise: 4 });
    const none = cageView([], new Map(), s, board([]), ctx(), new Set(["scare", "bars", "hype", "wild", "hypeByHits"]));
    expect([none.hype, none.noise]).toEqual([null, null]);
    const both = cageView([], new Map(), s, board([]), ctx(), new Set(["scareByHype", "hypeByNoise"]));
    expect([both.hype, both.noise]).toEqual([0, 4]);
    // T5 r6: a reader in the deck and none in his hand: the noise does nothing this turn, so it is not shown (LN172).
    const drawPile = cageView([], new Map(), s, board([]), ctx(), new Set(["scareByHype", "hypeByNoise"]), new Set(["scare", "bars"]));
    expect([drawPile.hype, drawPile.noise]).toEqual([0, null]);
    // T5 r5 triage F8: a trophy's Hype with no card that names it stays off the screen.
    expect(cageView([], new Map(), cageWith({ hype: 3 }), board([]), ctx(), new Set()).hype).toBeNull();
  });
});

describe("the text game's lines for the view", () => {
  const view = (o: Partial<CageView>): CageView => ({
    bars: 0, push: 0, door: { heads: 0, short: 0, press: "none", hold: null, holdOff: null, takes: 0 }, hype: null, noise: null, spareKey: null, fight: [], turn: [], padlock: false, chalk: 0,
    picks: { runNow: null, lockOne: null, soothe: null }, cells: 0, caged: 0, pays: { at: 0, rungs: [], shut: [] }, things: [], ...o,
  });
  const moth = { uid: 1, name: "D-Class 1", cls: "safe" as const, nerve: 8, fright: 11, panic: 3, push: 7, inCage: true, out: 0, marks: [], family: [] };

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
});

// ---- on the probe pack, through the engine (the reading every screen and the text game make) ---------------------

describe("on the probe pack, through the engine", () => {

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
