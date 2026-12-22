// The slice whole (T4 unit pool, round 1, 2026-12-19; synthesis 8.1, 8.3, 11.4 and 11.6; LN2013, LN2063, LN2079):
// the eighteen cards beside the named 38, the practised forms 11.6 left open, and the keepsakes. Every card is read on
// the fixture's game with the slice in place of its named cards (`slice`), as the pack will hold them: its shape, its
// data, its words under the gate's own checks, promise 26 and 27 on it, and each new card played in a fight. The
// keepsakes are read as data, then by their words and by the fights that show each new rule at work, at the place
// content/keepsakes.ts names where the fall reads it.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardDef, EncSim, Game, GameState, Json, RelicDef } from "../../../packages/core/src/index.ts";
import { cardTextAt, indexById, legalAction, relicId, relicText } from "../../../packages/core/src/index.ts";
import { cardWords } from "../../../harness/checks/content/card-words.check.ts";
import saidCheck from "../../../harness/checks/mechanic/scales-said.check.ts";
import type { WordsSeen } from "../../../harness/checks/page/look-alike.check.ts";
import { actionCards, wordsAlike } from "../../../harness/checks/page/look-alike.check.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import { TARGETS } from "../../../harness/targets.ts";
import { plan } from "../bible/plan.ts";
import { story } from "../bible/story.ts";
import type { NamedCard } from "../content/cards.ts";
import { NAMED_CARDS, UNPRACTISED } from "../content/cards.ts";
import type { NamedKeepsake, PoolKeepsakeRule } from "../content/keepsakes.ts";
import { NAMED_KEEPSAKES, POOL_KEEPSAKES, POOL_KEEPSAKE_KINDS, keepsakeCore } from "../content/keepsakes.ts";
import { BOSS_KEEPSAKES, KEEPSAKES, KEEPSAKE_POOL, SLICE } from "../content/keys.ts";
import { POOL, POOL_CARDS, PRACTISED_KEYS, sliceCards } from "../content/pool.ts";
import { cardOf, cardDefOf, faceAt, fallCheck, idOf } from "../mechanics/fall/data.ts";
import { sinkNow } from "../mechanics/fall/cardop.ts";
import { join, theHunter } from "../mechanics/fall/floor.ts";
import { fallScales } from "../mechanics/fall/scales.ts";
import { fallTuning } from "../mechanics/fall/tuning.ts";
import { fallOf } from "../mechanics/state.ts";
import type { CardKind, Clause, Colour, FallState, FallTuning, PelagicTuning, ScaleCount } from "../mechanics/types.ts";
import { COLOURS, FALL, SCALE_COUNTS } from "../mechanics/types.ts";
import { edit, endTurn, fallIn, inHand, play, read } from "./helpers/fight.ts";
import { HUNT, KEEPSAKE_RELICS, deal, failsItsCheck, game } from "./helpers/fixture.ts";

// ---- the slice as the pack will hold it --------------------------------------------------------------------------------

const SLICE_CARDS: Readonly<Record<string, NamedCard>> = sliceCards(NAMED_CARDS);
const junk = Object.values(game.content.cards).filter((c) => c.type === "junk");

/** `g` with these cards in place of its named ones (each through `cardDefOf`), and its junk kept. */
const withCards = (g: Game, cards: Readonly<Record<string, NamedCard>>): Game => ({
  ...g,
  content: { ...g.content, cards: indexById([...Object.entries(cards).map(([k, c]) => cardDefOf(k, c)), ...junk]) },
});

/** The fixture's game with the slice's 56, the starter and the basics: the named cards practised, and the eighteen. */
const slice: Game = withCards(game, SLICE_CARDS);

/** `g` under one of the fall's fork arms (a value by path, 14.3). */
const tuned = (g: Game, arm: Partial<FallTuning>): Game => {
  const tuning = g.content.tuning as PelagicTuning;
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, [FALL]: { ...fallTuning(g), ...arm } } } as PelagicTuning } };
};

const cardIn = (g: Game, key: string): CardDef => g.content.cards[idOf(key) as keyof typeof g.content.cards]!;
const words = (g: Game, def: CardDef, tier: number): string => cardTextAt({ game: g, combat: null }, def, tier);
/** A text's sentences, each number as #. */
const masked = (text: string): string[] => (text.match(/[^.!?]+[.!?]/g) ?? [text]).map((s) => s.trim().replace(/\d+/g, "#"));
/** A follower's or a trick's mana value. */
const valueOf = (card: NamedCard): number => {
  const c = card.data.faces[0].cost;
  return c.generic + Object.values(c.pips).reduce((n: number, p) => n + (p ?? 0), 0);
};

/** A colour's cards: its named ones and the pool's. */
const ofColour = (colour: Colour): [string, NamedCard][] => Object.entries(SLICE_CARDS).filter(([, c]) => c.line === colour);
const kindsOf = (cards: readonly [string, NamedCard][]): Record<CardKind, number> => {
  const n: Record<CardKind, number> = { follower: 0, trick: 0, source: 0 };
  for (const [, c] of cards) n[c.data.kind] += 1;
  return n;
};

// ---- the slice's shape (11.4) ------------------------------------------------------------------------------------------

/** 11.4's rarity split: four common, two uncommon and one rare in every seven. */
const SPLIT = { common: 4, uncommon: 2, rare: 1 } as const;

describe("the slice's cards (11.4)", () => {
  it("each colour holds 11.4's fourteen: followers, tricks and sources beyond the basic", () => {
    for (const colour of COLOURS) {
      const cards = ofColour(colour);
      expect([colour, cards.length]).toEqual([colour, SLICE.colour.cards]);
      expect([colour, kindsOf(cards)]).toEqual([colour, { follower: SLICE.colour.followers, trick: SLICE.colour.tricks, source: SLICE.colour.sources }]);
    }
    const lines = Object.values(SLICE_CARDS).map((c) => c.line);
    expect(lines.filter((l) => l === "bridge").length).toBe(SLICE.bridges);
    expect(lines.filter((l) => l === "own").length).toBe(SLICE.own);
    expect(lines.filter((l) => l !== "starter" && l !== "basic").length).toBe(SLICE.cards);
  });

  it("each colour's rarity is 11.4's split, and the pool's keys by line are its cards", () => {
    const seven = Object.values(SPLIT).reduce((a, b) => a + b, 0);
    for (const colour of COLOURS) {
      const rarity = { common: 0, uncommon: 0, rare: 0 } as Record<string, number>;
      for (const [, c] of ofColour(colour)) rarity[c.rarity] = (rarity[c.rarity] ?? 0) + 1;
      const share = Object.fromEntries(Object.entries(SPLIT).map(([r, n]) => [r, (n * SLICE.colour.cards) / seven]));
      expect([colour, rarity]).toEqual([colour, share]);
    }
    const byLine = Object.fromEntries(COLOURS.map((c) => [c, Object.keys(POOL_CARDS).filter((k) => POOL_CARDS[k]!.line === c)]));
    expect(byLine).toEqual({ glow: [...POOL.glow], drift: [...POOL.drift], heat: [...POOL.heat] });
  });

  it("each colour's followers cost 1 to 4, Glow and Heat twice at each; Drift's named six leave it one short at 1 and 3", () => {
    const curve = (colour: Colour): number[] => {
      const at = [0, 0, 0, 0];
      for (const [, c] of ofColour(colour)) if (c.data.kind === "follower") at[valueOf(c) - 1]! += 1;
      return at;
    };
    expect(curve("glow")).toEqual([2, 2, 2, 2]);
    expect(curve("heat")).toEqual([2, 2, 2, 2]);
    // Sea Cucumber at 1; Grenadier, Brittle Star, Sea Lily and Feather Star at 2; the Pelican Eel at 4 (8.1).
    expect(curve("drift")).toEqual([1, 4, 1, 2]);
  });

  it("every source beyond the basic comes in rested or does a small thing once, and is not basic", () => {
    for (const [key, c] of Object.entries(POOL_CARDS)) {
      if (c.data.kind !== "source") continue;
      const src = c.data.source!;
      expect([key, src.basic]).toEqual([key, undefined]);
      expect([key, src.rested === true || (src.onLay ?? []).length === 1]).toEqual([key, true]);
      // A seam is rested: the fall spends an unrested seam the turn it is laid (mana.ts), against its words.
      if (src.colours.length > 1) expect([key, src.rested]).toEqual([key, true]);
    }
    // The three seams, one a pair of colours.
    const pairs = Object.values(POOL_CARDS).flatMap((c) => (c.data.source !== undefined && c.data.source.colours.length > 1 ? [[...c.data.source.colours].sort().join("+")] : []));
    expect(pairs.sort()).toEqual(["drift+glow", "drift+heat", "glow+heat"]);
  });

  it("every card of the slice parses at both faces", () => {
    expect(fallCheck(slice)).toEqual([]);
  });

  it("no key of the pool carries a word of the title or a person's name", () => {
    const wordsOf = (key: string): readonly string[] => key.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 0);
    const title = wordsOf((JSON.parse(readFileSync(new URL("../game.json", import.meta.url), "utf8")) as { readonly title: string }).title);
    // A person's name, not a minor part's ("the crab", "a sea pig": plain animals, which keys may be; content/keys.ts).
    const people = story.cast.filter((p) => p.role !== "minor").flatMap((p) => wordsOf(p.name));
    expect(title.length).toBeGreaterThan(0);
    const keys = [...Object.keys(POOL_CARDS), ...Object.keys(POOL_KEEPSAKES)];
    expect(keys.filter((k) => wordsOf(k).some((w) => title.includes(w) || people.includes(w)))).toEqual([]);
  });
});

// ---- the words, under the gate's checks --------------------------------------------------------------------------------

const YARD = new URL("../../..", import.meta.url).pathname;
const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
const ctx: Ctx = { gameId: "pelagic", plan, root: YARD, stamp, workers: 1, plant: null };

/** The look-alike gate's fate for a card, by its kind: a follower and a laid source stand on the board, a trick is spent. */
const FATE: Readonly<Record<CardKind, string>> = { follower: "board", source: "board", trick: "discard" };

function openingsTell(g: Game): void {
  const seen: WordsSeen[] = actionCards(g).map((def) => {
    const fc = cardOf(g, def.id);
    return { id: def.id, name: def.name, text: words(g, def, 0), fate: fc === null ? null : FATE[fc.kind] };
  });
  expect(wordsAlike(seen)).toEqual([]);
}

describe("the slice's words", () => {
  it("every card at every tier holds within the words a card holds", async () => {
    const read = await cardWords(slice);
    expect(read.length).toBeGreaterThan(0);
    expect(read.filter((r) => r.words > TARGETS["cards.words"].value)).toEqual([]);
  });

  it("no two cards of the slice open alike and part differently", () => {
    openingsTell(slice);
  });

  it("every card's statement agrees with its words (mechanic.scales-said)", async () => {
    const v: Verdict = await saidCheck.run(slice, ctx);
    expect(v.faults ?? []).toEqual([]);
    expect(v.state).toBe("pass");
  });

  it("each new card says what it does", () => {
    const SAID: Readonly<Record<string, readonly [string, string]>> = {
      krill: ["Shoal. Rich 1.", "Shoal. Rich 1. It may strike or eat the turn it joins."],
      "reef-edge": ["Gives Glow mana. When it is laid, the floor glows next round.", "Gives Glow mana. When it is laid, the floor glows next round."],
      "dim-water": ["Gives Glow or Drift mana. It gives nothing the turn it is laid.", "Gives Glow or Drift mana. It gives nothing the turn it is laid."],
      "drop-off": ["Gives Drift mana. When it is laid, put 1 into the fall.", "Gives Drift mana. When it is laid, put 1 into the fall."],
      "hot-seep": ["Gives Heat mana. When it is laid, Vent 1.", "Gives Heat mana. When it is laid, Vent 1."],
    };
    for (const [key, [plain, practised]] of Object.entries(SAID)) {
      expect([key, words(slice, cardIn(slice, key), 0)]).toEqual([key, plain]);
      expect([key, words(slice, cardIn(slice, key), 1)]).toEqual([key, practised]);
    }
  });
});

// ---- promise 26 and 27 on the forms 11.6 left open ----------------------------------------------------------------------

/** The cards the pool practises: the named ones 11.6 left open, and the eighteen's followers and tricks. */
const PRACTISED = [...PRACTISED_KEYS, ...Object.keys(POOL_CARDS).filter((k) => POOL_CARDS[k]!.data.kind !== "source")];

/** Promise 27, as `g` plays and words its cards (words.test.ts's example, on the pool's cards). */
function practisedDoesMore(g: Game): void {
  for (const key of PRACTISED) {
    const def = cardIn(g, key);
    const fc = cardOf(g, def.id)!;
    const face = (tier: number): string => JSON.stringify(faceAt(g, fc, tier)).replace(/\d+/g, "#");
    expect([key, face(1)]).not.toEqual([key, face(0)]);
    const plain = masked(words(g, def, 0));
    expect([key, masked(words(g, def, 1)).filter((s) => !plain.includes(s))]).not.toEqual([key, []]);
  }
}

describe("promise 26 and 27 on the pool", () => {
  it("every card of the slice but a source has a practised form, those 11.6 left open among them", () => {
    // The forms are joined into cards.ts, so UNPRACTISED holds the sources alone.
    expect(UNPRACTISED.filter((k) => !PRACTISED_KEYS.includes(k) && SLICE_CARDS[k]!.data.kind !== "source")).toEqual([]);
    const same = (c: NamedCard): boolean => JSON.stringify(c.data.faces[0]) === JSON.stringify(c.data.faces[1]);
    expect(Object.entries(SLICE_CARDS).filter(([, c]) => c.line !== "basic" && c.data.kind !== "source" && same(c)).map(([k]) => k)).toEqual([]);
  });

  it("promise 27: a practised card does something its plain form does not", () => {
    practisedDoesMore(slice);
  });

  it("break: one number raised (F10's numbers arm), caught by promise 27's example", () => {
    failsItsCheck(() => practisedDoesMore(tuned(slice, { practice: "numbers" })));
  });

  it("promise 26: no card of the slice aims at one of Maren's followers, and each that helps one names its pick", () => {
    const helps = (c: Clause): boolean => c.do === "pump" || c.do === "eat" || c.do === "sink";
    for (const [key, card] of Object.entries(SLICE_CARDS)) {
      expect([undefined, "foe", "kin"], key).toContain(card.data.aim);
      const clauses = card.data.faces.flatMap((f) => [...(f.does ?? []), ...(f.triggers ?? []).flatMap((t) => t.does)]);
      for (const c of clauses) if (helps(c) && "who" in c) expect(["biggest", "smallest", "all", "self"], key).toContain(c.who);
    }
  });
});

// ---- makers among the commons (LN2013) ---------------------------------------------------------------------------------

/** What makes each count a card can read: a clause, a keyword or a source's laying that adds to it. */
function makes(card: NamedCard, count: ScaleCount): boolean {
  const face = card.data.faces[0];
  const clauses = [...(face.does ?? []), ...(face.triggers ?? []).flatMap((t) => t.does), ...(card.data.source?.onLay ?? [])];
  const kw = (k: string): boolean => (face.keywords ?? []).some((x) => x.kw === k);
  const { fall: theFall, food, putDown, shoalStriking, shoal } = SCALE_COUNTS;
  if (count === shoal || count === shoalStriking) return kw("shoal") || clauses.some((c) => c.do === "fry");
  if (count === theFall || count === food || count === putDown) return kw("rich") || kw("tend") || clauses.some((c) => c.do === "feed");
  return false;
}

describe("makers among the commons (LN2013)", () => {
  it("every count a coloured card reads has a common maker in that colour", () => {
    const { inks, gulpBites } = SCALE_COUNTS;
    const missing: string[] = [];
    let read = 0;
    for (const [key, card] of Object.entries(SLICE_CARDS)) {
      if (!COLOURS.includes(card.line as Colour)) continue;
      // The ink is its own maker, a button always held (5); the Eel's bites are its own.
      for (const count of fallScales(slice, cardIn(slice, key)).filter((c) => c !== inks && c !== gulpBites)) {
        read += 1;
        const commons = ofColour(card.line as Colour).filter(([, c]) => c.rarity === "common" && makes(c, count));
        if (commons.length === 0) missing.push(`${key} reads ${count}`);
      }
    }
    expect(read).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });
});

// ---- the eighteen in a fight -------------------------------------------------------------------------------------------

/** A planted state: these followers on her floor (ready), all mana she needs, and the fall at `fall`. */
const planted = (g: Game, s: GameState, kinds: readonly string[], fall?: number): GameState =>
  edit(g, s, (es) => {
    const f = fallOf(es)!;
    for (const k of kinds) join(es, f, idOf(k), null, 0)!.isNew = false;
    f.mana = { glow: 9, drift: 9, heat: 9, any: 0 };
    if (fall !== undefined) f.fall = fall;
  });
const first = (g: Game, s: GameState, key: string): number => {
  const [uid] = inHand(g, s, idOf(key));
  if (uid === undefined) throw new Error(`no ${key} in the hand`);
  return uid;
};
const hunterHp = (g: Game, s: GameState): number => {
  const es = read(g, s);
  return es.enc.enemies.find((e) => e.uid === theHunter(es))!.hp;
};

describe("the eighteen in a fight", () => {
  it("each follower and trick of the pool plays at both tiers", () => {
    for (const [key, card] of Object.entries(POOL_CARDS)) {
      if (card.data.kind === "source") continue;
      for (const practised of [false, true]) {
        let s = planted(slice, deal(slice, HUNT.fed, [key], practised ? { practised: [0] } : {}), ["rockfish"], 6);
        const uid = first(slice, s, key);
        expect([key, practised, legalAction(slice, s, `play:${uid}`) !== null]).toEqual([key, practised, true]);
        s = play(slice, s, uid).state;
        expect([key, inHand(slice, s, idOf(key))]).toEqual([key, []]);
        if (card.data.kind === "follower") expect([key, fallIn(slice, s).followers.some((f) => f.kind === idOf(key))]).toEqual([key, true]);
      }
    }
  });

  it("a seam gives nothing the turn it is laid, and either colour after", () => {
    let s = deal(slice, HUNT.alone, ["warm-silt", "limpet"]);
    s = play(slice, s, first(slice, s, "warm-silt")).state;
    const laid = fallIn(slice, s);
    expect(laid.sources.map((x) => [x.colours, x.rested])).toEqual([[["drift", "heat"], true]]);
    expect(legalAction(slice, s, `play:${first(slice, s, "limpet")}`)).toBeNull();
    s = endTurn(slice, s).state;
    expect(fallIn(slice, s).sources.map((x) => x.rested)).toEqual([false]);
    s = play(slice, s, first(slice, s, "limpet")).state;
    expect(fallIn(slice, s).followers.map((f) => f.kind)).toEqual([idOf("limpet")]);
  });

  it("Reef Edge glows the floor the round after it is laid, not the round it is", () => {
    let s = deal(slice, HUNT.alone, ["reef-edge"]);
    s = play(slice, s, first(slice, s, "reef-edge")).state;
    expect([fallIn(slice, s).glowing, fallIn(slice, s).glowNext]).toEqual([false, true]);
    s = endTurn(slice, s).state;
    expect(fallIn(slice, s).glowing).toBe(true);
  });

  it("Drop-off puts 1 into the fall as put down by her, and Hot Seep vents 1", () => {
    let s = deal(slice, HUNT.fed, ["drop-off", "hot-seep"]);
    const fall = fallIn(slice, s).fall;
    s = play(slice, s, first(slice, s, "drop-off")).state;
    expect([fallIn(slice, s).fall, fallIn(slice, s).putDown]).toEqual([fall + 1, 1]);
    s = endTurn(slice, s).state;
    const before = { fall: fallIn(slice, s).fall, hp: hunterHp(slice, s) };
    s = play(slice, s, first(slice, s, "hot-seep")).state;
    expect([fallIn(slice, s).fall, hunterHp(slice, s)]).toEqual([before.fall - 1, before.hp - fallTuning(slice).vent]);
  });

  it("Flashlight Fish brings two fry, Little Fry one and a card, and Boil Up feeds 2 and vents 1", () => {
    let s = planted(slice, deal(slice, HUNT.fed, ["flashlight-fish", "little-fry", "boil-up", "nip", "nip", "nip", "nip", "nip"]), [], 6);
    s = play(slice, s, first(slice, s, "flashlight-fish")).state;
    expect(fallIn(slice, s).followers.map((f) => f.kind)).toEqual([idOf("flashlight-fish"), "fry", "fry"]);
    const hand = read(slice, s).enc.piles.hand.length;
    s = play(slice, s, first(slice, s, "little-fry")).state;
    expect([fallIn(slice, s).followers.length, read(slice, s).enc.piles.hand.length]).toEqual([4, hand]);
    const hp = hunterHp(slice, s);
    s = play(slice, s, first(slice, s, "boil-up")).state;
    expect([fallIn(slice, s).fall, hunterHp(slice, s)]).toEqual([6 + 2 - 1, hp - fallTuning(slice).vent]);
  });
});

// ---- the keepsakes (8.3) -----------------------------------------------------------------------------------------------

/** A keepsake as the pack builds it: a relic with its rule as `mech` and no passives (the fixture's own builder). */
const relicOf = (key: string, k: NamedKeepsake): RelicDef => ({ id: relicId(idOf(key)), name: k.name, rarity: k.rarity, passives: { triggers: [], statics: [] }, mech: k.data as unknown as Json, ...keepsakeCore(k.data) });
const ruleOf = (k: NamedKeepsake): PoolKeepsakeRule => (k.data as { readonly [FALL]: PoolKeepsakeRule })[FALL];

/** The slice holding the pool's ten keepsakes beside the fixture's twelve. */
const kept: Game = { ...slice, content: { ...slice.content, relics: { ...slice.content.relics, ...indexById(Object.entries(POOL_KEEPSAKES).map(([k, v]) => relicOf(k, v))) } } };

/** Each new keepsake as the game words it under the built tuning (eat 2), for words.ts `keepsakeText`. */
const KEEPSAKE_SAID: Readonly<Record<string, string>> = {
  "cracked-jar": "Each tend puts 1 more into the fall.",
  "picked-bones": "All followers gain +1 Rich.",
  "bright-pebble": "Each fight starts with a fry on your floor.",
  "pearl-shell": "At the start of your turn, if your sources give two or more colours, put 1 into the fall.",
  jawbone: "Gulp eats up to 1 more.",
  "gizzard-stone": "Gulp also works when a follower guards, eats or tends. Strikers gulp first.",
  "sea-glass": "When you have three or more Shoal strikers, Vent 1.",
  "crab-claw": "What the hunt's dead put into the fall counts as put down by you.",
  cuttlebone: "When you ink, Vent 1.",
  "sunken-log": "An eater takes up to 3 from the fall, not 2.",
  pumice: "When you Vent, each kin takes 1 too.",
};

describe("the keepsakes (8.3)", () => {
  it("the pool holds twenty-one beside the bosses' two, and the named twelve are the fixture's", () => {
    expect(Object.keys(NAMED_KEEPSAKES)).toEqual([...KEEPSAKES, ...BOSS_KEEPSAKES]);
    expect(KEEPSAKES.length + Object.keys(POOL_KEEPSAKES).length).toBe(KEEPSAKE_POOL);
    expect(Object.entries(NAMED_KEEPSAKES).map(([k, v]) => relicOf(k, v))).toEqual(KEEPSAKE_RELICS);
  });

  it("each new keepsake names a rule of its own, of whole numbers", () => {
    const rules = Object.values(POOL_KEEPSAKES).map(ruleOf);
    expect(rules.map((r) => r.k)).toEqual([...POOL_KEEPSAKE_KINDS]);
    expect(Object.keys(KEEPSAKE_SAID)).toEqual(Object.keys(POOL_KEEPSAKES));
    for (const r of rules) for (const [f, v] of Object.entries(r)) if (f !== "k") expect([r.k, f, Number.isInteger(v) && (v as number) >= 0]).toEqual([r.k, f, true]);
  });

  it("each new keepsake says what it does, plainly and within a card's words", () => {
    for (const [key, said] of Object.entries(KEEPSAKE_SAID)) {
      const relic = kept.content.relics[relicId(idOf(key)) as keyof typeof kept.content.relics]!;
      expect([key, relicText({ game: kept, combat: null }, relic)]).toEqual([key, said]);
      expect(said.split(/\s+/).length).toBeLessThanOrEqual(TARGETS["cards.words"].value);
    }
  });
});

// ---- each new rule at work ---------------------------------------------------------------------------------------------

type FallHooks = { readonly hooks: { readonly turnStart: (es: EncSim, s: FallState) => void; readonly turnEnd: (es: EncSim, s: FallState, end: { readonly payload: string; readonly heard: readonly never[] }) => void } };
const hooksOf = (g: Game): FallHooks["hooks"] => (g.rules.mechanics.defining as unknown as FallHooks).hooks;

/** A fight of `hunt` holding these keepsakes (by key), with `kinds` ready on her floor, all mana and the fall at `fall`. */
const holding = (keepsakes: readonly string[], hunt: string, deck: readonly string[], kinds: readonly string[], fall: number): GameState =>
  planted(kept, deal(kept, hunt, deck, { keepsakes: keepsakes.map(idOf) }), kinds, fall);
/** Her round alone on a copy (no hunt's turn after it), with these orders. */
const roundAlone = (s: GameState, payload: string): GameState => edit(kept, s, (es) => hooksOf(kept).turnEnd(es, fallOf(es)!, { payload, heard: [] }));
/** Her next turn's start alone on a copy. */
const startAlone = (s: GameState, change: (f: FallState) => void = () => {}): GameState =>
  edit(kept, s, (es) => {
    es.enc.turn += 1;
    change(fallOf(es)!);
    hooksOf(kept).turnStart(es, fallOf(es)!);
  });
const kinHp = (s: GameState): number[] => read(kept, s).enc.enemies.filter((e) => e.uid !== theHunter(read(kept, s))).map((e) => e.hp);

describe("each new keepsake at work", () => {
  it("Cracked Jar: a tend puts its Tend and 1 more into the fall", () => {
    const tend = (held: readonly string[]): number => fallIn(kept, roundAlone(holding(held, HUNT.alone, ["nip"], ["vent-shrimp"], 0), "1:t")).fall;
    expect([tend([]), tend(["cracked-jar"])]).toEqual([1, 2]);
  });

  it("promise 14: Picked Bones: each of her dead has +1 Rich, put down by her, added to the Rich it has", () => {
    const dies = (held: readonly string[], kinds: readonly string[] = ["rockfish", "rockfish"]): number[] => {
      const s = edit(kept, holding(held, HUNT.alone, ["nip"], kinds, 0), (es) => {
        const f = fallOf(es)!;
        for (const x of f.followers) x.damage = 9;
        sinkNow(es, f);
      });
      return [fallIn(kept, s).fall, fallIn(kept, s).putDown];
    };
    // Two Rockfish (2/2) leave 2 each; with the Bones, 3 each.
    expect([dies([]), dies(["picked-bones"])]).toEqual([[4, 4], [6, 6]]);
    // A Slime Eel (1/1, Rich 2) leaves 3; with the Bones, 4.
    expect([dies([], ["slime-eel"]), dies(["picked-bones"], ["slime-eel"])]).toEqual([[3, 3], [4, 4]]);
  });

  it("Bright Pebble: the fight opens with a fry on her floor", () => {
    const opens = (held: readonly string[]): string[] => fallIn(kept, deal(kept, HUNT.alone, ["nip"], { keepsakes: held.map(idOf) })).followers.map((f) => f.kind);
    expect([opens([]), opens(["bright-pebble"])]).toEqual([[], ["fry"]]);
  });

  it("Pearl Shell: a turn that starts with two colours among her sources puts 1 into the fall", () => {
    const two = (f: FallState): void => {
      f.sources = [{ card: 900, colours: ["glow"], laid: 1, rested: false }, { card: 901, colours: ["heat"], laid: 1, rested: false }];
    };
    const one = (f: FallState): void => {
      f.sources = [{ card: 900, colours: ["glow"], laid: 1, rested: false }];
    };
    const starts = (held: readonly string[], change: (f: FallState) => void): number[] => {
      const s = startAlone(holding(held, HUNT.alone, ["nip"], [], 0), change);
      return [fallIn(kept, s).fall, fallIn(kept, s).putDown];
    };
    expect([starts(["pearl-shell"], one), starts([], two), starts(["pearl-shell"], two)]).toEqual([[0, 0], [0, 0], [1, 1]]);
  });

  it("Jawbone: a Gulp striker eats up to its Gulp and 1 more, a Gulp Hollow Stone gives too (promise 14)", () => {
    const gulps = (held: readonly string[], kind = "basket-star"): number => fallIn(kept, roundAlone(holding(held, HUNT.alone, ["nip"], [kind], 6), "1:s")).followers[0]!.bites;
    expect([gulps([]), gulps(["jawbone"])]).toEqual([2, 3]);
    expect([gulps([], "rockfish"), gulps(["hollow-stone"], "rockfish"), gulps(["hollow-stone", "jawbone"], "rockfish")]).toEqual([0, 2, 3]);
  });

  // The owner, 2026-12-21: "Gulp triggers on any action, not only attacking (attackers eat first)".
  it("Gizzard Stone: a Gulp follower gulps as it guards, eats or tends too, and not as it waits; strikers gulp first, the rest in the order they joined", () => {
    // Basket Star has Gulp 2; Feather Star practised is no Gulp body, so Sea Lily under Hollow Stone tends with Gulp 2.
    const bites = (held: readonly string[], kinds: readonly string[], payload: string, fall = 6): number[] => fallIn(kept, roundAlone(holding(held, HUNT.alone, ["nip"], kinds, fall), payload)).followers.map((f) => f.bites);
    const star = (held: readonly string[], order: string) => bites(held, ["basket-star"], `1:${order}`)[0];
    expect(["s", "g>h", "e", "w"].map((o) => star([], o))).toEqual([2, 0, 2, 0]);
    expect(["s", "g>h", "e", "w"].map((o) => star(["gizzard-stone"], o))).toEqual([2, 2, 4, 0]);
    expect(bites(["gizzard-stone", "hollow-stone"], ["sea-lily"], "1:t")).toEqual([2]);
    // Three food: the striker, though it joined last, gulps its 2 first, and the first guard to join the 1 left.
    expect(bites(["gizzard-stone"], ["basket-star", "basket-star", "basket-star"], "1:g>h,2:g>h,3:s", 3)).toEqual([1, 0, 2]);
    // Jawbone's one more goes to these gulps as to any.
    expect(bites(["gizzard-stone", "jawbone"], ["basket-star"], "1:g>h")).toEqual([3]);
  });

  it("Gizzard Stone: a follower that joined this turn guards with what it gulped, and lives through the strike it would have died to", () => {
    const after = (held: readonly string[]) => {
      const s = holding(held, HUNT.alone, ["nip"], ["rockfish"], 4);
      const fresh = edit(kept, s, (es) => void (fallOf(es)!.followers[0]!.isNew = true));
      return fallIn(kept, endTurn(kept, fresh, "1:g>h").state).followers.map((f) => f.bites);
    };
    // The fixture's hunter strikes for 3: a Rockfish is 2/2, and 4/4 with the two it gulps.
    expect([after(["hollow-stone"]), after(["hollow-stone", "gizzard-stone"])]).toEqual([[], [2]]);
  });

  // Regression (2026-12-21): a card's eat was worded "gulps", and Jawbone ("Gulp eats up to 1 more") added nothing to it.
  it("Jawbone: a follower a card makes gulp eats 1 more too: Gobble's now, and Curl Up practised's as her next turn starts (promise 14)", () => {
    const gobbled = (held: readonly string[]): number => {
      const s = holding(held, HUNT.alone, ["gobble"], ["rockfish"], 6);
      return fallIn(kept, play(kept, s, first(kept, s, "gobble")).state).followers[0]!.bites;
    };
    const lived = (held: readonly string[]): number => fallIn(kept, startAlone(holding(held, HUNT.alone, ["nip"], ["rockfish"], 6), (f) => void (f.followers[0]!.eatsIfLives = 1))).followers[0]!.bites;
    expect([gobbled([]), gobbled(["jawbone"])]).toEqual([3, 4]);
    expect([lived([]), lived(["jawbone"])]).toEqual([1, 2]);
  });

  it("Sea Glass: three Shoal strikers vent 1, two do not", () => {
    const vents = (held: readonly string[], krill: number): number => fallIn(kept, roundAlone(holding(held, HUNT.alone, ["nip"], Array.from({ length: krill }, () => "krill"), 6), Array.from({ length: krill }, (_, i) => `${i + 1}:s`).join(","))).fall;
    expect([vents([], 3), vents(["sea-glass"], 2), vents(["sea-glass"], 3)]).toEqual([6, 6, 5]);
  });

  it("Crab Claw: a kin she kills leaves its food put down by her", () => {
    const kills = (held: readonly string[]): number[] => {
      let s = holding(held, HUNT.fed, ["nip"], [], 6);
      const kin = read(kept, s).enc.enemies.find((e) => e.uid !== theHunter(read(kept, s)))!.uid;
      s = play(kept, s, first(kept, s, "nip"), kin as number).state;
      return [fallIn(kept, s).fall, fallIn(kept, s).putDown];
    };
    expect([kills([]), kills(["crab-claw"])]).toEqual([[8, 0], [8, 2]]);
  });

  it("Cuttlebone: the turn she inks vents 1, and a turn she does not ink vents nothing", () => {
    const inks = (held: readonly string[], payload: string): number[] => {
      const s = roundAlone(holding(held, HUNT.alone, ["nip"], [], 6), payload);
      return [fallIn(kept, s).fall, hunterHp(kept, s)];
    };
    const hp = hunterHp(kept, deal(kept, HUNT.alone, ["nip"]));
    expect([inks([], ";ink"), inks(["cuttlebone"], ";ink"), inks(["cuttlebone"], "")]).toEqual([[6, hp], [5, hp - fallTuning(kept).vent], [6, hp]]);
  });

  it("Sunken Log: an eater takes up to 1 more", () => {
    const eats = (held: readonly string[]): number => fallIn(kept, roundAlone(holding(held, HUNT.alone, ["nip"], ["rockfish"], 6), "1:e")).followers[0]!.bites;
    expect([eats([]), eats(["sunken-log"])]).toEqual([fallTuning(kept).eat, fallTuning(kept).eat + 1]);
  });

  it("Pumice: a Vent that takes food wounds each kin 1 too", () => {
    const vents = (held: readonly string[]): number[] => {
      const s = holding(held, HUNT.fed, ["spout"], [], 6);
      return kinHp(play(kept, s, first(kept, s, "spout")).state);
    };
    expect([vents([]), vents(["pumice"])]).toEqual([[2], [1]]);
  });
});
