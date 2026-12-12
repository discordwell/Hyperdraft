// The words unit's tests (T7 r1, 2026-12-11): the run's introduction and the words the client hands the shell
// (index.tsx `words`), held to docs/yard/harness/WORDS.md, the game's voice page and the send-up's lines (LN12, B5.26).
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/words.test.tsx
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { cardTextAt, topTier } from "../../../../packages/core/src/index.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { keywordsIn } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { INTRO as TEMPLATE } from "../../../../harness/scaffold/client/intro.ts";
import { periodWordsIn, readVoice } from "../../../../harness/readers/voice.ts";
import { story } from "../../bible/story.ts";
import { game } from "../../content/index.ts";
import { dareTuning } from "../../mechanics/dare/tuning.ts";
import { penTuning } from "../../mechanics/pen/tuning.ts";
import { words } from "../index.tsx";
import { INTRO } from "../intro.ts";
import { ART } from "../shape.tsx";

const REPO = fileURLToPath(new URL("../../../../../", import.meta.url));
const DOCS = join(REPO, "docs/yard/beast");

/** Every card's text at every tier, as the hand prints it (core `cardTextAt`). */
const CARD_TEXTS: readonly { readonly card: string; readonly text: string }[] = Object.values(game.content.cards).flatMap((def) =>
  Array.from({ length: topTier(game) + 1 }, (_, tier) => ({ card: `${def.name} [${tier}]`, text: cardTextAt({ game, combat: null }, def, tier) })),
);

const screens = INTRO.screens ?? [];
const introLines = screens.flatMap((s) => s.lines.map(introLine));

/** The game's own words to the player here: the drawers' names, the shield's word and line, each keyword's line. */
const OWN_WORDS: readonly { readonly where: string; readonly text: string }[] = [
  ...Object.entries(words.drawers).map(([k, v]) => ({ where: `drawer ${k}`, text: v })),
  ...(words.block === undefined ? [] : [{ where: "block word", text: words.block.word }, { where: "block line", text: words.block.line }]),
  ...Object.entries(words.keywords).map(([k, v]) => ({ where: `keyword ${k}`, text: v })),
];

/** Text as research/belongs.py `check` reads it: lower case, accents dropped, each run of other characters one space. */
const normalise = (s: string): string => ` ${s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[\W_]+/g, " ").trim()} `;

describe("the run's introduction", () => {
  it("is three pictured screens, the story's three intro pictures in order, each a line or two", () => {
    expect(screens.map((s) => s.picture)).toEqual([ART.intro(1), ART.intro(2), ART.intro(3)]);
    for (const s of screens) expect(s.lines.length === 1 || s.lines.length === 2).toBe(true);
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
});

describe("the client's words", () => {
  it("marks every keyword on some card's text, as the shell marks it", () => {
    const said = new Set(CARD_TEXTS.flatMap((c) => keywordsIn(c.text, words.keywords).map((h) => h.keyword.name)));
    expect(Object.keys(words.keywords).filter((k) => !said.has(k))).toEqual([]);
  });

  it("marks every term the chassis capitalises on a card: a capital inside a sentence, or a sentence of one word", () => {
    const unmarked: string[] = [];
    for (const c of CARD_TEXTS) {
      const marked = keywordsIn(c.text, words.keywords);
      for (const m of c.text.matchAll(/(?<=[a-z0-9,] )[A-Z][a-z]+|(?<=^|\. )[A-Z][a-z]+(?=\.)/g)) {
        if (!marked.some((h) => h.start <= m.index && m.index < h.end)) unmarked.push(`${c.card}: ${m[0]}`);
      }
    }
    expect(unmarked).toEqual([]);
  });

  it("tells the rules' own numbers: the rattle, the lock, the dare's pay and forfeit", () => {
    const pen = penTuning(game);
    const dare = dareTuning(game);
    for (const n of Object.values(pen.rattle)) expect(words.keywords["rattle"]).toMatch(new RegExp(`\\b${n}\\b`));
    if (pen.hundredDays === "as-given") expect(words.keywords["day"]).toContain(`${pen.hundred} days`);
    expect(words.keywords["dare"]).toContain(`pays ${dare.paysPerHead} prize money`);
    expect(words.keywords["dare"]).toContain(`hits you for ${dare.forfeit}`);
    expect(words.keywords["dare"]).toContain(`${dare.step} more`);
    // Regression (the first-timer, T7 r3, 2026-12-12): Hype's tip said only that it does nothing by itself, never how it
    // is gained; the cards that gain it say "gain N Hype".
    expect(words.keywords["Hype"]).toMatch(/gain Hype/);
    expect(CARD_TEXTS.some((c) => /\bgain \d+ Hype\b/i.test(c.text))).toBe(true);
  });

  it("keeps the game's own words plain: whole sentences, none of the voice page's period words", () => {
    const voice = readVoice(readFileSync(join(DOCS, "words/VOICE.md"), "utf8"), "VOICE.md");
    expect(voice.words.length).toBeGreaterThan(0);
    for (const w of OWN_WORDS) expect([w.where, periodWordsIn(voice, w.text)]).toEqual([w.where, []]);
    for (const [k, line] of Object.entries(words.keywords)) expect([k, /^[A-Z].*\.$/.test(line)]).toEqual([k, true]);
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

// Regression (the looker-rules, T7 r6, 2026-12-12): SKILL's tooltip said "A card that does something else: bars, Block,
// cards or Hype." on six cards that do none of those. Each kind's meaning names what every card of that kind does.
describe("each kind of card's meaning", () => {
  it("names what every card of the kind does", () => {
    const SAID: Readonly<Record<string, string>> = { bars: "bars", block: "Block", draw: "cards", hype: "Hype", pot: "pot", potDouble: "pot", days: "days", daysDouble: "days", chain: "rule for the rest of the fight", megaphone: "rule for the rest of the fight", barsByHeld: "bars", barsByHype: "bars", barsByKinds: "bars", drawByHeld: "cards" };
    const kinds = words.kinds ?? {};
    for (const def of Object.values(game.content.cards)) {
      if (def.type === "junk") continue;
      const said = kinds[def.type === "attack" ? "scare" : "skill"] ?? "";
      for (const face of [def.base, def.upgraded]) {
        const evs = face.effect.flatMap((op) => (op.op === "block" ? ["block"] : op.op === "draw" ? ["draw"] : op.op === "mech" && op.ev !== "aimed" && op.ev !== "loud" ? [String(op.ev)] : []));
        if (def.type === "attack") {
          expect(evs.some((e) => e === "scare" || e.startsWith("fright")), def.name).toBe(true);
          continue;
        }
        if (evs.length === 0) expect(said, `${def.name}: its Loud number alone`).toContain("Loud number alone");
        else expect(evs.some((e) => SAID[e] !== undefined && said.includes(SAID[e])), `${def.name}: ${evs.join(", ")} in "${said}"`).toBe(true);
      }
    }
  });
});


// Regression (the drawing loop, T7 r6, 2026-12-12): "Never Seen Anything Like It" stood whole on a hand card at 1440 by
// 900 and read as a block of five words at rest on the fight screen (screen.words-at-rest-fight, L108). A card's name is
// four words at most.
describe("a card's name", () => {
  it("is four words at most, so a hand card's name is never a block of words at rest", () => {
    for (const def of Object.values(game.content.cards)) expect(def.name.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length, def.name).toBeLessThanOrEqual(4);
  });
});
