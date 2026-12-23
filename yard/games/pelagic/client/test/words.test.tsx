// The client's words (index.tsx `words`, words.ts, hard.ts, credits.ts): every string a player reads from them is one the
// game can stand behind. A keyword is a term of the game's own list (wiki/terms.ts, LN2087) and marks only where the
// wiki finds that term; a kind's tag says what its term says; HARD says what Hard does with this pack, read against the
// engine; the title says the hook alone (LN2064d); and no word of the voice page's list, no rule id and no workshop word
// reaches a control, a tip or a page's line (docs/yard/harness/WORDS.md rules 7 and 9).

import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { RunState, Seed } from "../../../../packages/core/src/index.ts";
import { effectiveCase, enemyMaxHp, initialRun } from "../../../../packages/core/src/index.ts";
import { keywordsIn } from "../../../../packages/shell/src/ui/card/keywords.ts";
import type { GameTerms } from "../../../../packages/wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../../packages/wiki/src/registry.ts";
import { periodWordsIn, readVoice } from "../../../../packages/lint/src/voice.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import manifest from "../../game.json" with { type: "json" };
import { terms } from "../../wiki/terms.ts";
import { printedFaceOf } from "../cards.tsx";
import { BEDS } from "../../audio/beds.ts";
import { MADE_HERE, audio } from "../../audio/table.ts";
import { CREDITS } from "../credits.ts";
import { hardLine } from "../hard.ts";
import client, { words } from "../index.tsx";
import { KEYWORDS, keywordsOf, rulesTexts, WORDS } from "../words.ts";

const texts = rulesTexts(game);
const compiled = compileTerms(terms, manifest.title);
const shorts = new Set(terms.terms.map((t) => t.short));
const term = (id: string) => terms.terms.find((t) => t.id === id)!;

/** The game's names (every name its content holds, the story's people, its depths): a name keeps its period word. */
const names: readonly string[] = [
  ...Object.values(game.content.cards).map((c) => c.name),
  ...Object.values(game.content.relics).map((r) => r.name),
  ...Object.values(game.content.enemies).map((e) => e.name),
  ...game.content.acts.map((a) => a.name),
  ...story.cast.map((p) => p.name),
];

/** A word two terms share, told apart by its case: a stand-in, for no two terms of the pack's share one today. */
const PAIR = [{ word: "Brood", short: "It hatches fry." }, { word: "brood", short: "A clutch of eggs." }] as const;
const shared: GameTerms = { ...terms, terms: [...terms.terms, ...PAIR.map((p, i) => ({ ...terms.terms[0]!, id: `pair-${i}`, name: p.word, forms: [p.word], short: p.short }))] };

describe("the keywords", () => {
  it("are the game's own terms, each meaning what its popout says", () => {
    expect(Object.keys(words.keywords).length).toBeGreaterThan(0);
    expect(Object.entries(words.keywords).filter(([, meaning]) => !shorts.has(meaning)).map(([k]) => k)).toEqual([]);
  });

  it("mark no word where the wiki finds no term", () => {
    const plain = texts.flatMap((t) => {
      const spans = new Set(findTerms(compiled, t).map((h) => `${h.start}:${h.end}`));
      return keywordsIn(t, words.keywords)
        .filter((k) => !spans.has(`${k.start}:${k.end}`))
        .map((k) => `${k.keyword.name} in "${t}"`);
    });
    expect(plain).toEqual([]);
  });

  it("mark every term the cards and keepsakes say, but a word the shell cannot mark alone", () => {
    const out = new Set(KEYWORDS.leftOut.map((w) => w.toLowerCase()));
    const unmarked = texts.flatMap((t) => {
      const marked = new Set(keywordsIn(t, words.keywords).map((k) => `${k.start}:${k.end}`));
      return findTerms(compiled, t)
        .filter((h) => !marked.has(`${h.start}:${h.end}`) && !out.has(t.slice(h.start, h.end).toLowerCase()))
        .map((h) => `${h.term.name} in "${t}"`);
    });
    expect(unmarked).toEqual([]);
  });

  // Regression (T7 r1, unit words): the shell marks a keyword in any case, so Through, the keyword, put its meaning on
  // "lives through the hunt's turn" on nine of the pack's texts. A word that would mark a plain word is left out.
  it("leave out a word that would mark a plain word too", () => {
    const k = keywordsOf(["Through.", "When it lives through the hunt's turn, it eats up to 1."], terms, manifest.title);
    expect(k.leftOut).toEqual(["Through"]);
    expect(k.keywords).toEqual({ eats: term("eat").short });
  });

  it("give a word two terms share in two cases the meaning the texts give it most", () => {
    const [a, b] = PAIR;
    const k = keywordsOf([`${a.word} 2.`, `${a.word} 1.`, `Each ${b.word} puts 1 more in.`], shared, manifest.title);
    expect(k.keywords[a.word]).toBe(a.short);
    expect(Object.keys(k.keywords).filter((w) => w.toLowerCase() === b.word)).toEqual([a.word]);
  });

  it("follow a card the probes add: its terms come with it", () => {
    const k = keywordsOf([...texts, "Gulp 3. Shoal."], terms, manifest.title);
    expect(k.keywords["Gulp"]).toBe(term("gulp").short);
    expect(k.keywords["Shoal"]).toBe(term("shoal").short);
  });
});

describe("the kind tags", () => {
  it("give every kind a face shows its line, a follower, a trick and a source as their terms say", () => {
    const kinds = new Set(Object.keys(game.content.cards).map((id) => printedFaceOf(id, 0)!.kind));
    for (const kind of kinds) expect(words.kinds?.[kind], kind).toBeDefined();
    expect(words.kinds?.["follower"]).toBe(term("follower").short);
    expect(words.kinds?.["trick"]).toBe(term("trick").short);
    expect(words.kinds?.["source"]).toBe(term("source").short);
  });
});

describe("HARD", () => {
  const run = (difficulty: "regular" | "hard"): RunState => initialRun(game, { seed: 7 as Seed, difficulty });
  const regular = run("regular");
  const hard = run("hard");

  // Regression (T7 r1, unit words): the template's hardLine said "Harder fights." for this pack, whose Hard changes no
  // fight and no heal.
  it("says what Hard does with this pack, as the engine does it", () => {
    const deck = (r: RunState) => Object.values(r.deck).map((c) => String(c.card));
    const count = (d: readonly string[], c: string) => d.filter((x) => x === c).length;
    const added = [...new Set(deck(hard))].filter((c) => count(deck(hard), c) > count(deck(regular), c));
    expect(added).toEqual([String(game.content.hardJunk)]);
    const junk = game.content.cards[game.content.hardJunk]!;
    // In words a player has before a run (T7 r2's first-timer 14: "Silt" and "cleaned out" before either is met).
    expect(words.hard).toContain(`You start with a useless card in your deck, ${junk.name}.`);
    expect(junk.type === "junk" && junk.leaves).toBe("never");
    expect(words.hard).toContain("it can never leave your deck");
    expect(words.hard).not.toMatch(/clean/i);
    const fightsSame = Object.values(game.content.enemies).every((e) => enemyMaxHp(game, hard, e) === enemyMaxHp(game, regular, e)) && Object.values(game.content.cases).every((c) => JSON.stringify(effectiveCase(game, hard, c.id, false)) === JSON.stringify(effectiveCase(game, regular, c.id, false)));
    const e = game.content.economy;
    const healSame = e.healAfterCase.hard === e.healAfterCase.regular && e.bossHealMissing.hard === e.bossHealMissing.regular;
    if (fightsSame) expect(words.hard).not.toMatch(/harder/i);
    if (healSame) expect(words.hard).not.toMatch(/healing/i);
  });

  it("says harder fights and less healing where a pack's Hard has them", () => {
    const e = game.content.economy;
    // The pack's own Hard changes fights too (a foe's `hardBaseHp`, a strike's `hardEffect`): each part is said apart
    // from it, over no foes.
    const pack = { ...game.content, enemies: {} };
    expect(hardLine(pack)).toMatch(/^You start with/);
    expect(hardLine({ ...pack, economy: { ...e, hard: { ...e.hard, eliteBossHp: 11000 } } })).toMatch(/^Harder fights\. You start with/);
    expect(hardLine({ ...pack, economy: { ...e, bossHealMissing: { regular: 9000, hard: 7500 } } })).toMatch(/^Less healing between depths\. You start with/);
    expect(hardLine({ ...pack, economy: { ...e, healAfterCase: { regular: 10, hard: 5 }, hard: { ...e.hard, eliteBossHp: 11000 } } })).toMatch(/^Harder fights, and less healing after fights\./);
  });
});

describe("the title and the forms", () => {
  // 2026-12-19, LN2064d: the title says the hook alone, with no second sentence.
  // The manifest's line goes on for the shelf (2026-12-22), so the title takes its first sentence.
  it("says the manifest's title and the first sentence of its hook, alone", () => {
    expect(words.title).toBe(manifest.title);
    expect(words.hook).toBe("You are an octopus fighting your way down to a dead whale.");
    expect(manifest.hook.startsWith(words.hook!)).toBe(true);
  });

  it("is drawn for the desk and for a phone (LN2009)", () => {
    expect(client.forms).toEqual(["desk", "phone"]);
  });
});

describe("the credits", () => {
  it("credit each of the bible's credits/ strings and each bed taken from elsewhere, and nothing else", () => {
    const lines = (story.strings ?? []).filter((s) => s.path.startsWith("credits/"));
    const taken = audio.beds.filter((b) => b.author !== MADE_HERE);
    expect(audio.beds.length).toBe(BEDS.length);
    expect(CREDITS.flatMap((p) => p.lines).length).toBe(lines.length + taken.length);
    expect(words.credits).toBe(CREDITS);
  });
});

/** Every string of a table, read deep: a function's words are its own tests' (the unit's that draws it). */
function stringsOf(x: unknown): string[] {
  if (typeof x === "string") return [x];
  if (x === null || typeof x !== "object") return [];
  return Object.values(x).flatMap(stringsOf);
}

describe("every string a player reads here", () => {
  const strings = [...stringsOf(WORDS), ...stringsOf(words.drawers), words.title, words.hook ?? ""].filter((s) => s !== "");

  it("holds no word of the voice page's list but a name's", () => {
    const voice = readVoice(readFileSync(new URL("../../../../../docs/yard/pelagic/words/VOICE.md", import.meta.url), "utf8"), "VOICE.md");
    expect(voice.words.length).toBeGreaterThan(0);
    expect(strings.flatMap((s) => periodWordsIn(voice, s, names).map((w) => `"${w}" in "${s}"`))).toEqual([]);
    // The guard catches one: a stand-in card called Falling snow (LN2053, ask T4-snow-word).
    expect(periodWordsIn(voice, "Falling snow", names)).toEqual(["snow"]);
  });

  it("holds no rule id, stage or workshop word", () => {
    const WORKSHOP = [/\(rule\b/i, /\b[a-z]+\.[a-z][a-z-]+\b/, /\b(?:LN|L|B|T|A|G|F|W|P)\d+\b/, /\bdraft\b/i, /\bmeasured\b/i, /\bstand-?in\b/i, /\bplaceholder\b/i, /\bTODO\b/, /\bslice\b/i, /\bharness\b/i, /\bprobe\b/i];
    expect([...strings, ...Object.keys(words.keywords)].filter((s) => WORKSHOP.some((re) => re.test(s)))).toEqual([]);
  });
});
