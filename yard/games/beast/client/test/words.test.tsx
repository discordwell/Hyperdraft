// The words unit's tests (T7 r10, 2026-12-15; round 1's, at the tag beast-v0.5, less the pen): the run's introduction,
// the words the client hands the shell (index.tsx `words`) and its credits, held to docs/yard/harness/WORDS.md, the
// game's voice page, the send-up's lines (LN12, B5.26) and the cage's own rules and numbers.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/words.test.tsx
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { cardTextAt, dealsOf, gameForRun, relicText, topTier } from "../../../../packages/core/src/index.ts";
import { shareAlike } from "../../../../packages/protocol/src/credits.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { keywordsIn } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { creditsMarkup } from "../../../../packages/shell/node/credits-page.tsx";
import { INTRO as TEMPLATE } from "../../../../harness/scaffold/client/intro.ts";
import { periodWordsIn, readVoice } from "../../../../packages/lint/src/voice.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { hardBlowIn } from "../../mechanics/cage/port.ts";
import { cageTuning } from "../../mechanics/cage/tuning.ts";
import { cellPay } from "../../mechanics/cage/value.ts";
import { ON_HARD, hardLine } from "../hard.ts";
import { CLASS_NAME } from "../cage.tsx";
import client, { words } from "../index.tsx";
import { INTRO } from "../intro.ts";
import { keepWords } from "../wiki.tsx";
import { CREDITS, SHARED } from "../credits.ts";
import { ART } from "../shape.tsx";

const REPO = fileURLToPath(new URL("../../../../../", import.meta.url));
const DOCS = join(REPO, "docs/yard/beast");

/** Every card's text at every tier, as the hand prints it (core `cardTextAt`). */
const CARD_TEXTS: readonly { readonly card: string; readonly type: string; readonly text: string }[] = Object.values(game.content.cards).flatMap((def) =>
  Array.from({ length: topTier(game) + 1 }, (_, tier) => ({ card: `${def.name} [${tier}]`, type: def.type, text: cardTextAt({ game, combat: null }, def, tier) })),
);
/** The same cards as a run under each deal prints them, where the deal changes what they say. */
const DEALT_TEXTS: typeof CARD_TEXTS = dealsOf(game).flatMap((d) => {
  const g = gameForRun(game, { tuning: d.tuning });
  return Object.values(g.content.cards).flatMap((def) => Array.from({ length: topTier(g) + 1 }, (_, tier) => ({ card: `${def.name} [${tier}] under ${d.name}`, type: def.type, text: cardTextAt({ game: g, combat: null }, def, tier) })));
});
/** Every trophy's words, as an offer prints them (core `relicText`; the shell marks keywords there too, ui/Offer.tsx). */
const TROPHY_TEXTS: readonly { readonly card: string; readonly text: string }[] = Object.values(game.content.relics).map((def) => ({ card: def.name, text: relicText({ game, combat: null }, def) }));

const screens = INTRO.screens ?? [];
const introLines = screens.flatMap((s) => s.lines.map(introLine));

/** The game's own words to the player here: the drawers' names, the shield's word and line, each keyword's and kind's line, Hard's line, the credits. */
const OWN_WORDS: readonly { readonly where: string; readonly text: string }[] = [
  ...Object.entries(words.drawers).map(([k, v]) => ({ where: `drawer ${k}`, text: v })),
  ...(words.block === undefined ? [] : [{ where: "block word", text: words.block.word }, { where: "block line", text: words.block.line }]),
  ...Object.entries(words.keywords).map(([k, v]) => ({ where: `keyword ${k}`, text: v })),
  ...Object.entries(words.kinds ?? {}).map(([k, v]) => ({ where: `kind ${k}`, text: v })),
  ...(words.hard === undefined ? [] : [{ where: "hard", text: words.hard }]),
  ...(words.credits ?? []).flatMap((p) => [{ where: "credits heading", text: p.title }, ...p.lines.map((l) => ({ where: "credit", text: l.line }))]),
];

/** Text as research/belongs.py `check` reads it: lower case, accents dropped, each run of other characters one space. */
const normalise = (s: string): string => ` ${s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[\W_]+/g, " ").trim()} `;

/** A page's words as the credits check reads them: tags dropped, entities said, one space between words. */
const textOf = (html: string): string =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

/** Every string inside a value, at any depth. */
const stringsIn = (v: unknown): string[] => (typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(stringsIn) : v !== null && typeof v === "object" ? Object.values(v).flatMap(stringsIn) : []);

describe("the run's introduction", () => {
  it("is two or three pictured screens, the story's intro pictures in order, each a line or two", () => {
    expect(screens.length === 2 || screens.length === 3).toBe(true);
    expect(screens.map((s) => s.picture)).toEqual([ART.intro(1), ART.intro(2), ART.intro(3)].slice(0, screens.length));
    // Regression bar (the shell's IntroScreen and screen.intro-pictured's own words: "a picture and a line or two each";
    // B5.24-intro-pictured: few words). Ask T7-intro-lines: the gameplay lane's content/intro.ts gives three and four.
    for (const [i, s] of screens.entries()) expect([i + 1, s.lines.length === 1 || s.lines.length === 2], "ask T7-intro-lines").toEqual([i + 1, true]);
  });

  it("is the game's own, not the client template's", () => {
    expect(INTRO.who).not.toBe(TEMPLATE.who);
    expect(INTRO.doing).not.toBe(TEMPLATE.doing);
  });

  it("is said by the story's cast, each by the name the cast gives them", () => {
    const cast = new Set(story.cast.map((c) => c.name.toLowerCase()));
    for (const l of introLines) expect([l.text, l.by === null ? null : cast.has(l.by.toLowerCase())]).toEqual([l.text, true]);
  });

  it("says who the player is on its first screen, by the name `who` gives him", () => {
    const name = story.cast.find((c) => c.id === "player")!.name;
    expect(INTRO.who.toLowerCase().startsWith(name.toLowerCase())).toBe(true);
    expect(screens[0]!.lines.map(introLine).some((l) => l.text.toLowerCase().includes(name.replace(/^the /i, "").toLowerCase()))).toBe(true);
  });

  it("speaks in whole sentences, nothing from the workshop", () => {
    for (const l of introLines) {
      expect([l.text, /^[A-Z].*[.!?]$/.test(l.text)]).toEqual([l.text, true]);
      expect(l.text).not.toMatch(/\b(?:draft|stub|todo|stand-in|placeholder)\b|\b(?:LN|T|S|M|L|B)\d/i);
    }
  });

  // LN119 (ask T7-call-twice): the call is told once, as the intro's last picture, where the bible puts it. A row scene
  // of the map that says it again opens a new run on the call twice in a row (all three T7 r1 lookers).
  it("tells the call once: no scene of the map says a line of the call", () => {
    const call = story.scenes.find((s) => s.slot === "call" && s.act === 1);
    expect(call).toBeDefined();
    const told = new Set([...(call!.lines ?? []).map((l) => l.text), ...screens.at(-1)!.lines.map((l) => introLine(l).text)]);
    const again = stringsIn(game.content.map?.scenes ?? []).filter((s) => told.has(s));
    expect(again).toEqual([]);
    // The intro tells the call: its last screen holds the call's opening answer to the Porter.
    expect(screens.at(-1)!.lines.map(introLine).some((l) => call!.lines!.some((c) => c.text === l.text))).toBe(true);
  });
});

describe("the client's words", () => {
  it("marks every keyword on some card's or trophy's words, as the shell marks it", () => {
    const said = new Set([...CARD_TEXTS, ...DEALT_TEXTS, ...TROPHY_TEXTS].flatMap((c) => keywordsIn(c.text, words.keywords).map((h) => h.keyword.name)));
    expect(Object.keys(words.keywords).filter((k) => !said.has(k))).toEqual([]);
  });

  it("marks every term the chassis capitalises on a card: a capital inside a sentence, or a sentence of one word", () => {
    // A person of the cast is a name, not a term.
    const people = new Set(story.cast.map((c) => c.name.replace(/^the /i, "")));
    // So is another card's ("Use up your hand but Put Up Bars, Duck and Hello, Everybody!", 2026-12-22).
    const cards = Object.values(game.content.cards).map((c) => c.name);
    const inCardName = (text: string, at: number): boolean => cards.some((n) => text.indexOf(n) >= 0 && text.indexOf(n) <= at && at < text.indexOf(n) + n.length);
    const unmarked: string[] = [];
    for (const c of [...CARD_TEXTS, ...DEALT_TEXTS]) {
      const marked = keywordsIn(c.text, words.keywords);
      for (const m of c.text.matchAll(/(?<=[a-z0-9,] )[A-Z][a-z]+|(?<=^|\. )[A-Z][a-z]+(?=\.)/g)) {
        if (people.has(m[0]) || inCardName(c.text, m.index)) continue;
        if (!marked.some((h) => h.start <= m.index && m.index < h.end)) unmarked.push(`${c.card}: ${m[0]}`);
      }
    }
    expect(unmarked).toEqual([]);
  });

  it("tells the cage's own numbers: the door's price, Cornered, the big noise and what a cell pays", () => {
    const t = cageTuning(game);
    expect(words.keywords["bar"]).toContain(`${t.doorPrice} health for each bar short`);
    expect(words.keywords["Cornered"]).toContain(`${{ 2500: "a quarter", 5000: "half", 7500: "three quarters" }[t.cornerBps] ?? `${t.cornerBps / 100} percent`} again as hard`);
    expect(words.keywords["big noise"]).toContain(`Loud ${t.bigLoud} or more`);
    for (const heads of [1, 2, 3]) expect(words.keywords["cell"]).toMatch(new RegExp(`\\b${cellPay({ heads, classes: [] }, false)} for (?:a cell of )?(?:one|two|three)\\b`));
    // Regression (the first-timer, T7 r3, 2026-12-12): Hype's tip said only that it does nothing by itself, never how it
    // is gained; the cards that gain it say "gain N Hype".
    expect(words.keywords["Hype"]).toMatch(/gain Hype/);
    expect(CARD_TEXTS.some((c) => /\bgain \d+ Hype\b/i.test(c.text))).toBe(true);
  });

  it("says what the big noise is on the hover of each trophy offered that names it, and on no other", () => {
    const offered = Object.values(game.content.relics).map((def) => ({ name: def.name, text: relicText({ game, combat: null }, def) }));
    const names = offered.filter((t) => /big noise/i.test(t.text));
    expect(names.length).toBeGreaterThan(0);
    for (const t of offered) expect(keepWords(t).line.includes(`The big noise is the Loud of every card of Loud ${cageTuning(game).bigLoud} or more`), t.name).toBe(names.includes(t));
  });

  it("keeps the game's own words plain: whole sentences, none of the voice page's period words", () => {
    const voice = readVoice(readFileSync(join(DOCS, "words/VOICE.md"), "utf8"), "VOICE.md");
    expect(voice.words.length).toBeGreaterThan(0);
    // The sign under a thing shows its class by name, so the one tip that says what a class is names all three.
    const classes: readonly string[] = Object.values(CLASS_NAME);
    for (const w of OWN_WORDS) expect([w.where, periodWordsIn(voice, w.text).filter((x) => w.where !== "keyword class" || !classes.includes(x))]).toEqual([w.where, []]);
    for (const [k, line] of Object.entries({ ...words.keywords, ...words.kinds })) expect([k, /^[A-Z].*\.$/.test(line)]).toEqual([k, true]);
  });

  it("takes nothing the send-up's lines keep out: no string matches the research's belongs list", () => {
    const dir = join(DOCS, "research/belongs");
    const rows = readdirSync(dir)
      .filter((f) => f.endsWith(".json"))
      .flatMap((f) => (JSON.parse(readFileSync(join(dir, f), "utf8")) as { readonly rows: readonly { readonly id: string; readonly match: readonly string[] }[] }).rows);
    expect(rows.length).toBeGreaterThan(0);
    const strings = [...OWN_WORDS.map((w) => w.text), ...introLines.flatMap((l) => [l.text, l.by ?? ""]), INTRO.who, INTRO.doing];
    const hits = strings.flatMap((s) => rows.flatMap((r) => r.match.filter((m) => m.trim() !== "" && normalise(s).includes(normalise(m))).map((m) => `${r.id} "${m}" in "${s}"`)));
    expect(hits).toEqual([]);
  });
});

// Regression (the looker-rules, T7 r6, 2026-12-12): a kind's tooltip named things six of its cards do not do. Each
// kind's meaning is true of every card that wears it: a scare is aimed at one thing, a skill at none.
describe("each kind of card's meaning", () => {
  it("is true of every card of the kind", () => {
    const kinds = words.kinds ?? {};
    expect(kinds["scare"]).toMatch(/one loose thing/);
    expect(kinds["skill"]).toMatch(/no pick/);
    // A face is aimed when an operation of its acts on the thing the player picks (core target `chosen`).
    const aimed = (effect: readonly unknown[]): boolean => effect.some((op) => (op as { readonly target?: { readonly sel?: string } }).target?.sel === "chosen");
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      for (const face of [def.base, def.upgraded]) expect([def.name, def.type, aimed(face.effect)]).toEqual([def.name, def.type, def.type === "attack"]);
    }
  });
});

describe("the hard setting's line", () => {
  // Regression (ask T7-hard-healing): the shell said "less healing" whatever the game did. Beast heals after a boss
  // alone, less on Hard, and Hard deals a card that can't be played.
  it("says what Hard changes in the pack", () => {
    expect(words.hard).toBe("Harder fights, less healing after a boss, and a card in your deck that can't be played.");
    expect(hardLine({ healAfterCase: { regular: 0, hard: 0 }, bossHealMissing: { regular: 1, hard: 1 } })).toBe("Harder fights, and a card in your deck that can't be played.");
    expect(hardLine({ healAfterCase: { regular: 3000, hard: 2000 }, bossHealMissing: { regular: 1, hard: 1 } })).toMatch(/less healing after a fight/);
  });
});

describe("the line of its own where a run begins", () => {
  it("says of Hard what the pack does on it", () => {
    const cases = Object.values(game.content.cases);
    expect(ON_HARD).toMatch(/more come in/);
    expect(cases.some((c) => c.hardWaves !== undefined)).toBe(true);
    expect(ON_HARD).toMatch(/hit harder/);
    expect(cases.some((c) => hardBlowIn(game, c, c.enemies[0]!.enemy, 1, 2) > 0)).toBe(true);
    expect(ON_HARD).toMatch(/one card in your deck can't be played/);
    expect(game.content.hardJunk).toBeDefined();
  });
});

describe("the credits", () => {
  const credited = (story.strings ?? []).filter((s) => s.path.startsWith("credits/"));
  const shown = creditsMarkup(client as never);
  const lines = [...shown.page.matchAll(/<p[^>]*data-credit[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({ text: textOf(m[1]!), html: m[1]! }));

  it("holds each of the bible's credit lines as written, on a line of the credits page, reached from the title and the settings", () => {
    expect(credited.length).toBeGreaterThan(0);
    expect(shown.title).toContain('data-control="credits"');
    expect(shown.settings).toContain('data-control="credits"');
    for (const s of credited) expect([s.path, lines.some((l) => l.text.includes(s.text.replace(/\s+/g, " ")))]).toEqual([s.path, true]);
  });

  // LN356 (the HV check: a client that copied the bible's line as written said nothing of sharing alike).
  it("says on a share-alike source's own line that what the game makes from it is shared under the same licence", () => {
    for (const s of credited.filter((x) => shareAlike(x.text))) expect([s.path, lines.some((l) => l.text.includes(s.text) && l.text.includes(SHARED))]).toEqual([s.path, true]);
  });

  it("credits the SCP Wiki and its authors with the licence's page, links each entry's page, and says the wiki does not endorse the game", () => {
    const all = CREDITS.flatMap((p) => p.lines);
    expect(all.some((l) => /SCP Wiki and the many authors/.test(l.line) && l.page === "https://creativecommons.org/licenses/by-sa/3.0/")).toBe(true);
    for (const s of credited.filter((x) => x.path.startsWith("credits/entries/"))) {
      const page = `https://scp-wiki.wikidot.com/${s.path.slice("credits/entries/".length)}`;
      expect([s.path, lines.some((l) => l.text.includes(s.text) && l.html.includes(`href="${page}"`))]).toEqual([s.path, true]);
    }
    expect(all.some((l) => /not endorsed/.test(l.line))).toBe(true);
  });
});
