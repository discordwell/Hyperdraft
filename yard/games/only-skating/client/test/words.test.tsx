// The client's words (index.tsx `words`, hard.ts, credits.ts, and the terms it hands the shell, wiki/terms.ts): every
// string a player reads from them is one the game can stand behind. A keyword is a term the rules text a player sees
// says, and means it; HARD says what Hard does in this pack, read against the engine; the credits are made from the
// bible and the track; and no word of the voice page's list, no rule id and no workshop word reaches a control, a tooltip or a term's
// popout (docs/yard/harness/WORDS.md rules 7 and 9). test/terms.test.tsx holds the terms themselves.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Game, RunState, Seed } from "../../../../packages/core/src/index.ts";
import { cardTextAt, effectiveCase, enemyMaxHp, initialRun, relicText, setPath, topTier } from "../../../../packages/core/src/index.ts";
import { keywordsIn } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { compileTerms, findTerms } from "../../../../packages/wiki/src/registry.ts";
import { periodWordsIn, readVoice } from "../../../../packages/lint/src/voice.ts";
import { trackOf } from "../../../../tools/audio/tracks.ts";
import { TRACK } from "../../audio/track.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { blessingsOf } from "../../mechanics/debt/blessings.ts";
import { debtTuning } from "../../mechanics/debt/tuning.ts";
import { cardLineOf } from "../../mechanics/line/data.ts";
import { creditsOf, CREDITS } from "../credits.ts";
import { hardLine, regularLine, underIt } from "../hard.ts";
import { keywordsOf, registryOf, rulesTexts, termsOf, words } from "../index.tsx";
import { faceKind } from "../table.tsx";

const tc = { game, combat: null };
const tiers = Array.from({ length: Math.max(1, topTier(game)) + 1 }, (_, t) => t);
const cards = Object.values(game.content.cards);
const keywords = keywordsOf(game);

/** Every rules text the shell marks keywords in: each card at each tier a run reaches, each part, each blessing's words. */
const texts: readonly string[] = [
  ...cards.flatMap((c) => tiers.map((t) => cardTextAt(tc, c, t))),
  ...Object.values(game.content.relics).map((r) => relicText(tc, r)),
  ...blessingsOf(debtTuning(game)).map((b) => b.says),
];

/** The game's names (every `name` its content holds, and the story's people): a name keeps its period word. */
const names: readonly string[] = [
  ...cards.map((c) => c.name),
  ...Object.values(game.content.relics).map((r) => r.name),
  ...Object.values(game.content.enemies).map((e) => e.name),
  ...story.cast.map((p) => p.name),
];

describe("the keywords", () => {
  it("explain only terms the rules text a player sees says", () => {
    // A keyword is marked in rules text and nowhere else, so one no card, part or gift says is never seen.
    // One said both ways ("Land:", "when you land") is two keywords that mark each other's.
    const shown = new Set(texts.flatMap((t) => keywordsIn(t, keywords).map((k) => k.keyword.name.toLowerCase())));
    expect(Object.keys(keywords).filter((k) => !shown.has(k.toLowerCase()))).toEqual([]);
  });

  it("mark a capitalised term only where the text says it so", () => {
    // The terms mark a card's words (the shell's keywords do so only for a game with no terms), and a capitalised form
    // matches only as written. A term the cards capitalise (Block, Grip, Hands) must never meet the same word in another
    // sense: "Hold" would mark "the gods you hold" (Count Your Blessings) and "the line holds" (Wind Up) as Hold.
    const c = compileTerms(registryOf(game));
    const wrong = texts.flatMap((t) =>
      findTerms(c, t)
        .filter((h) => (h.term.forms ?? [h.term.name]).every((f) => /^\p{Lu}/u.test(f)) && !(h.term.forms ?? [h.term.name]).some((f) => t.slice(h.start, h.end) === f))
        .map((h) => `${h.term.name} in "${t}"`),
    );
    expect(wrong).toEqual([]);
    // The guard catches such a word: under the shell's keyword matcher, which marks any case, a Hold planted as a keyword
    // marks every text that says "hold" in another sense (the old Wind Up's "the line holds"; since T4 r4 the readers'
    // "you hold a Grip"); as a term written "Hold", it marks none of them.
    const withHold = { ...keywords, Hold: "planted" };
    const oldWindUp = "If the line holds a spin trick when it lands, it turns a half turn more.";
    const caught = [...texts, oldWindUp].filter((t) => keywordsIn(t, withHold).some((k) => k.keyword.name === "Hold" && !t.slice(k.start, k.end).startsWith("Hold")));
    expect(caught).toContain(oldWindUp);
    expect(caught).toEqual([...texts, oldWindUp].filter((t) => /\bholds?\b/.test(t)));
    const planted = compileTerms({ game: "only-skating", terms: [{ id: "hold", name: "Hold", kind: "term", forms: ["Hold"], short: "planted", page: [], rules: [], makes: [], reads: [] }] });
    expect([...texts, oldWindUp].filter((t) => findTerms(planted, t).length > 0)).toEqual([]);
  });

  it("read the pack's own rules text, every term kept being one some text says", () => {
    expect(rulesTexts(game).length).toBeGreaterThan(cards.length);
    expect(Object.keys(keywords).length).toBeGreaterThan(0);
  });

  // 2026-12-19, LN605: the owner's spin figures (x1.25, x1.5, x1.75, x4 at the 720) and LN619's closing-in hit, said as
  // the tuning plays them, so a tuned number never leaves a meaning behind (test/terms.test.tsx tunes them).
  it("take their meanings from the game's terms, at the pack's tuning", () => {
    const terms = termsOf(game);
    expect(terms["spin"]).toContain("Four spins is a 720, ×4.");
    expect(terms["closing in"]).toContain("2 at first, doubling each turn");
    expect(terms["Grip"]).toContain("wipe out");
    // The keywords are those of the terms the rules text says, each meaning the term's own.
    // A keyword is the word as the text says it: one of its term's forms, its first letter in either case.
    for (const [k, v] of Object.entries(keywords)) expect(v, k).toBe(terms[k] ?? terms[`${k.charAt(0).toLowerCase()}${k.slice(1)}`]);
    expect(words.block?.line).toBe(terms["Block"]);
  });
});

describe("the kind tags", () => {
  it("give every kind of card the pack deals its line", () => {
    for (const kind of new Set(cards.map((c) => faceKind({ type: c.type, card: c.id })))) expect(words.kinds?.[kind], kind).toBeDefined();
  });

  it("call a card a trick exactly when it puts a symbol on the bar", () => {
    // The face's tag (table.tsx `faceKind`): `trick` for a card the pool files under a kind, `plain` for a line card of none, `style` for one that stays in play.
    for (const c of cards) {
      if (c.type === "junk") continue;
      const line = cardLineOf(game, c);
      const kind = faceKind({ type: c.type, card: c.id });
      expect(kind, c.name).toBe(c.type === "habit" ? "style" : line === null ? c.type : line.kind !== null ? "trick" : "plain");
      expect(words.kinds?.[kind], `${c.name}: ${kind}`).toBeDefined();
    }
  });
});

describe("HARD", () => {
  const run = (difficulty: "regular" | "hard"): RunState => initialRun(game, { seed: 7 as Seed, difficulty });
  const regular = run("regular");
  const hard = run("hard");

  // Regression (T7 r1, unit words): the template's hardLine said "Harder fights." here, read from the healing alone.
  it("says what Hard does in this pack, as the engine does it", () => {
    const deck = (r: RunState) => Object.values(r.deck).map((c) => String(c.card)).sort();
    const added = deck(hard).filter((c, i, all) => all.indexOf(c) === i && all.filter((x) => x === c).length > deck(regular).filter((x) => x === c).length);
    expect(added).toEqual([String(game.content.hardJunk)]);
    const junk = game.content.cards[game.content.hardJunk]!;
    expect(words.hard).toContain(`You start with a ${junk.name} card in your deck.`);
    // The verifier's break M52 (T7 r1, 2026-12-15): HARD's words lost that the junk stays, and no test saw it.
    expect(junk.type === "junk" && junk.leaves).toBe("never");
    expect(words.hard).toContain("It does nothing and can't be removed.");
    // The acts' foes have more health and hit harder on Hard (content/level.ts); no fight's waves or steps differ, and no
    // fight heals after it on either.
    const foes = Object.values(game.content.enemies);
    for (const e of foes) expect(enemyMaxHp(game, hard, e), e.name).toBeGreaterThanOrEqual(enemyMaxHp(game, regular, e));
    expect(foes.some((e) => enemyMaxHp(game, hard, e) > enemyMaxHp(game, regular, e))).toBe(true);
    for (const c of Object.values(game.content.cases)) expect(effectiveCase(game, hard, c.id, false)).toEqual(effectiveCase(game, regular, c.id, false));
    const e = game.content.economy;
    expect(e.healAfterCase.hard).toBe(e.healAfterCase.regular);
    expect(e.bossHealMissing.hard).toBeLessThan(e.bossHealMissing.regular);
    expect(words.hard).toMatch(/^Harder fights, and less healing between acts\. You start with/);
    expect(words.regular).toMatch(/^Foes hit softer and fall sooner than on Hard\./);
  });

  it("says it in one line under each, from the same numbers", () => {
    const junk = game.content.cards[game.content.hardJunk]!, e = game.content.economy;
    expect(underIt(game.content)).toEqual({ regular: "Foes hit softer and fall sooner.", hard: `Harder fights, less healing between acts, and a ${junk.name} stuck in your deck.` });
    expect(underIt({ ...game.content, economy: { ...e, bossHealMissing: { regular: 10000, hard: 10000 } } }).hard).toBe(`Harder fights and a ${junk.name} stuck in your deck.`);
  });

  it("says harder fights and less healing where a pack's Hard has them", () => {
    const e = game.content.economy;
    const even = { ...e, bossHealMissing: { regular: 10000, hard: 10000 } };
    // The pack with its foes the same on both.
    const pack = { ...game.content, enemies: Object.fromEntries(Object.entries(game.content.enemies).map(([id, { hardBaseHp: _, ...x }]) => [id, { ...x, pattern: { ...x.pattern, actions: x.pattern.actions.map(({ hardEffect: __, ...a }) => a) } }])) as unknown as typeof game.content.enemies };
    expect(regularLine(pack)).toBeNull();
    expect(hardLine({ ...pack, economy: { ...even, hard: { ...e.hard, eliteBossHp: 11000 } } })).toMatch(/^Harder fights\. You start with/);
    expect(hardLine({ ...pack, economy: { ...e, hard: { ...e.hard, eliteBossHp: 11000 } } })).toMatch(/^Harder fights, and less healing between acts\. You start with/);
    expect(hardLine({ ...pack, economy: { ...even, healAfterCase: { regular: 10, hard: 5 } } })).toMatch(/^Less healing after fights\./);
    expect(hardLine({ ...pack, economy: { ...e, healAfterCase: { regular: 10, hard: 5 } } })).toMatch(/^Less healing after fights and between acts\./);
  });
});

describe("the credits", () => {
  it("credit each of the bible's credits/ strings and the track, and nothing else", () => {
    const lines = (story.strings ?? []).filter((s) => s.path.startsWith("credits/"));
    expect(CREDITS.flatMap((p) => p.lines).length).toBe(lines.length + 1);
    expect(CREDITS.at(-1)!.lines[0]!.line).toContain(trackOf(TRACK).title);
  });

  it("say a share-alike work is shared alike, as written otherwise", () => {
    const made = creditsOf([
      { path: "credits/scp", text: "The Weeping Thing is from the SCP Wiki, under CC BY-SA 3.0: https://scp-wiki.example/scp-1" },
      { path: "credits/font", text: "The zine's hand is a font given to the public domain under CC0." },
      { path: "gods/let-off", text: "yeah, consequences are for other people." },
    ]);
    expect(made).toHaveLength(1);
    const [scp, font] = made[0]!.lines;
    expect(scp!.line).toMatch(/shared under the same licence\.$/);
    expect(scp!.page).toBe("https://scp-wiki.example/scp-1");
    expect(font).toEqual({ line: "The zine's hand is a font given to the public domain under CC0.", page: null });
    expect(creditsOf([])).toEqual([]);
  });
});

describe("every string a player reads here", () => {
  const registry = registryOf(game);
  const strings = [
    ...Object.values(keywords),
    ...registry.terms.flatMap((t) => [t.name, t.short, ...t.page]),
    ...Object.values(words.drawers),
    ...Object.values(words.kinds ?? {}),
    words.block?.word ?? "",
    words.block?.line ?? "",
    words.hard ?? "",
  ].filter((s) => s !== "");

  it("holds no word of the voice page's list but a name's", () => {
    // The game's own words to the player stay plain (WORDS.md rule 9; the cold read fails such a line by rule).
    const voice = readVoice(readFileSync(new URL("../../../../../docs/yard/only-skating/words/VOICE.md", import.meta.url), "utf8"), "VOICE.md");
    expect(voice.words.length).toBeGreaterThan(0);
    expect(strings.flatMap((s) => periodWordsIn(voice, s, names).map((w) => `"${w}" in "${s}"`))).toEqual([]);
  });

  it("holds no rule id, stage or workshop word", () => {
    const WORKSHOP = [/\(rule\b/i, /\b[a-z]+\.[a-z][a-z-]+\b/, /\b(?:LN|L|B|T|A|G|F|W|P)\d+\b/, /\bdraft\b/i, /\bmeasured\b/i, /\bstand-?in\b/i, /\bplaceholder\b/i, /\bTODO\b/, /\bslice\b/i, /\bharness\b/i, /\bprobe\b/i];
    expect([...strings, ...Object.keys(keywords)].filter((s) => WORKSHOP.some((re) => re.test(s)))).toEqual([]);
  });

  it("calls the map the Map", () => {
    expect(words.drawers["map"]).toBe("Map");
  });

  // 2026-12-19, LN535, the owner's words, kept exactly: the game's description on its title, its page and the shelf.
  // The client's hook is the manifest's (the build hands it in as VITE_YARD_HOOK).
  it("gives the owner's description, exactly as he wrote it", () => {
    const manifest = JSON.parse(readFileSync(new URL("../../game.json", import.meta.url), "utf8")) as { readonly hook?: string };
    expect(manifest.hook).toBe("In the grim darkness of the far future, there is only skating");
  });
});
