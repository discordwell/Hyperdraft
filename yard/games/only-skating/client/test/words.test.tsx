// The client's words (index.tsx `words`, hard.ts, credits.ts): every string a player reads from them is one the game
// can stand behind. A keyword is a term the rules text a player sees says, and means it; HARD says what Hard does in
// this pack, read against the engine; the credits are made from the bible; and no word of the voice page's list, no
// rule id and no workshop word reaches a control or a tooltip (docs/yard/harness/WORDS.md rules 7 and 9).

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Game, RunState, Seed } from "../../../../packages/core/src/index.ts";
import { cardTextAt, effectiveCase, enemyMaxHp, initialRun, relicText, setPath, topTier } from "../../../../packages/core/src/index.ts";
import { keywordsIn } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { periodWordsIn, readVoice } from "../../../../harness/readers/voice.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { giftGives } from "../../mechanics/debt/hub.ts";
import { lineTuning } from "../../mechanics/line/tuning.ts";
import { creditsOf, CREDITS } from "../credits.ts";
import { hardLine } from "../hard.ts";
import { keywordsOf, words } from "../index.tsx";
import { GIFTS } from "../shape.tsx";

const tc = { game, combat: null };
const tiers = Array.from({ length: Math.max(1, topTier(game)) + 1 }, (_, t) => t);
const cards = Object.values(game.content.cards);

/** Every rules text the shell marks keywords in: each card at each tier a run reaches, each part, each gift's line. */
const texts: readonly string[] = [
  ...cards.flatMap((c) => tiers.map((t) => cardTextAt(tc, c, t))),
  ...Object.values(game.content.relics).map((r) => relicText(tc, r)),
  ...GIFTS.map((g) => giftGives(game, g)),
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
    const shown = new Set(texts.flatMap((t) => keywordsIn(t, words.keywords).map((k) => k.keyword.name)));
    expect(Object.keys(words.keywords).filter((k) => !shown.has(k))).toEqual([]);
  });

  it("mark a capitalised term only where the text says it so", () => {
    // The shell marks a keyword in any case. A term the cards capitalise (Block, Rattle) must never meet the same word
    // in another sense: "Hold" would mark "the gods you hold" (Owe It) and "the line holds" (Wind Up) as Hold.
    const wrong = texts.flatMap((t) =>
      keywordsIn(t, words.keywords)
        .filter((k) => /^\p{Lu}/u.test(k.keyword.name) && !t.slice(k.start, k.end).startsWith(k.keyword.name))
        .map((k) => `${k.keyword.name} in "${t}"`),
    );
    expect(wrong).toEqual([]);
    // The guard catches such a word: a Hold planted as a keyword marks a text that says "holds" in another sense. Since
    // T5 (ask T7-hold-word) no text of the pack says it so, so the planted text is the old Wind Up's.
    const withHold = { ...words.keywords, Hold: "planted" };
    const oldWindUp = "If the line holds a spin trick when it lands, it turns a half turn more.";
    const caught = [...texts, oldWindUp].filter((t) => keywordsIn(t, withHold).some((k) => k.keyword.name === "Hold" && !t.slice(k.start, k.end).startsWith("Hold")));
    expect(caught).toEqual([oldWindUp]);
  });

  it("take their numbers from the pack's tuning", () => {
    const t = lineTuning(game);
    expect(words.keywords["ridden"]).toContain(`${t.closing} more for each turn`);
    expect(words.keywords["flip"]).toContain(`adds ${t.spotBonus} more`);
    expect(words.keywords["half turn"]).toContain("×1.25, ×1.5 and ×1.75 at one to three, and ×4 at four, which is a 720.");
    const at = (g: Game, path: string, value: unknown): Game => ({ ...g, content: setPath(g.content, path.split("."), value) as Game["content"] });
    const tuned = at(at(game, "tuning.mech.line.closing", 3), "tuning.mech.line.spotBonus", 5);
    expect(keywordsOf(tuned)["ridden"]).toContain("3 more for each turn");
    expect(keywordsOf(tuned)["grind"]).toContain("adds 5 more");
  });
});

describe("the kind tags", () => {
  it("give every kind of card the pack deals its line", () => {
    for (const type of new Set(cards.map((c) => c.type))) expect(words.kinds?.[type], type).toBeDefined();
  });

  it("call a card a trick exactly when it joins the line", () => {
    // The attack's tag says it is a trick: every attack card's words begin "+N to the line", and no other card's do.
    const joins = (c: (typeof cards)[number]) => /^\+\d+ to the line\b/.test(cardTextAt(tc, c, 0));
    expect(cards.filter((c) => (c.type === "attack") !== joins(c)).map((c) => c.name)).toEqual([]);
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
    // No foe's health and no fight's waves or steps differ on Hard, and no fight heals after it, so HARD says none of
    // them; the heal between acts is less on Hard (T5: the story's seams), so HARD says that (T7 r2, looker-rules 9).
    for (const e of Object.values(game.content.enemies)) expect(enemyMaxHp(game, hard, e), e.name).toBe(enemyMaxHp(game, regular, e));
    for (const c of Object.values(game.content.cases)) expect(effectiveCase(game, hard, c.id, false)).toEqual(effectiveCase(game, regular, c.id, false));
    const e = game.content.economy;
    expect(e.healAfterCase.hard).toBe(e.healAfterCase.regular);
    expect(e.bossHealMissing.hard).toBeLessThan(e.bossHealMissing.regular);
    expect(words.hard).toMatch(/^Less healing between acts\. You start with/);
    expect(words.hard).not.toMatch(/harder|after fights/i);
  });

  it("says harder fights and less healing where a pack's Hard has them", () => {
    const e = game.content.economy;
    const even = { ...e, bossHealMissing: { regular: 10000, hard: 10000 } };
    expect(hardLine({ ...game.content, economy: { ...even, hard: { ...e.hard, eliteBossHp: 11000 } } })).toMatch(/^Harder fights\. You start with/);
    expect(hardLine({ ...game.content, economy: { ...e, hard: { ...e.hard, eliteBossHp: 11000 } } })).toMatch(/^Harder fights, and less healing between acts\. You start with/);
    expect(hardLine({ ...game.content, economy: { ...even, healAfterCase: { regular: 10, hard: 5 } } })).toMatch(/^Less healing after fights\./);
    expect(hardLine({ ...game.content, economy: { ...e, healAfterCase: { regular: 10, hard: 5 } } })).toMatch(/^Less healing after fights and between acts\./);
  });
});

describe("the credits", () => {
  it("credit each of the bible's credits/ strings, and nothing else", () => {
    const lines = (story.strings ?? []).filter((s) => s.path.startsWith("credits/"));
    expect(CREDITS.flatMap((p) => p.lines).length).toBe(lines.length);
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
  const strings = [
    ...Object.values(words.keywords),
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
    expect([...strings, ...Object.keys(words.keywords)].filter((s) => WORKSHOP.some((re) => re.test(s)))).toEqual([]);
  });

  it("calls the map the Map", () => {
    expect(words.drawers["map"]).toBe("Map");
  });
});
