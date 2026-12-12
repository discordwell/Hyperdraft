// The words unit's tests (T7 r9, 2026-12-11): the run's introduction is two or three pictured screens of a line or two,
// each over the art run's picture when it is built; a speaker is named by the telling before speaking; the glossary's
// words are ones a card says, the tiers named off the module; and no string names the old story, a rule or the
// workshop. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/words.test.tsx

import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { IntroScreen } from "../../../../packages/shell/src/game.ts";
import { introLine } from "../../../../packages/shell/src/game.ts";
import { keywordsIn } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { game } from "../../content/index.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";
import { art } from "../art.tsx";
import { words } from "../index.tsx";
import { INTRO } from "../intro.ts";
import { INTRO_PANELS, panelKey } from "../shape.tsx";
import { faceLine, opLine } from "../table.tsx";

const ROOT = new URL("../../../../../", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("yard/games/delve/game.json", ROOT), "utf8")) as { art: { run: string; style: string } };
const FINAL_DIR = new URL(`${manifest.art.run}/final/${manifest.art.style}/`, ROOT);

const screens: readonly IntroScreen[] = INTRO.screens ?? [];
/** Every line of the intro in order, with who says it (null: the telling). */
const said = screens.flatMap((s) => s.lines.map(introLine));

describe("the run's introduction", () => {
  it("is two or three pictured screens, each with a line or two", () => {
    expect(INTRO.screens).toBeDefined();
    expect(screens.length).toBeGreaterThanOrEqual(2);
    expect(screens.length).toBeLessThanOrEqual(3);
    for (const s of screens) expect([1, 2], s.picture).toContain(s.lines.length);
  });

  it("stands each screen on the story's pictures, in order", () => {
    expect(screens.map((s) => s.picture)).toEqual(INTRO_PANELS.slice(0, screens.length).map(panelKey));
  });

  it("draws the art run's picture where it is built, and a stand-in where it is not", () => {
    const finals = readdirSync(FINAL_DIR);
    for (const s of screens) {
      const built = finals.some((f) => f.startsWith(`${s.picture.replaceAll("/", ".")}.`));
      if (built) expect(art.picture(s.picture), s.picture).not.toBeNull();
      else expect(art.standIn(s.picture)({ w: 1440, h: 900 }), s.picture).toMatch(/<svg/);
    }
  });

  it("says who the player is", () => {
    expect(said.some((l) => l.text.includes(INTRO.who))).toBe(true);
  });

  it("names who speaks before they speak, and gives the King his one line", () => {
    // WORDS.md rule 3: no name before the game has shown it. A speaker's name is the telling's word for them first.
    said.forEach((l, i) => {
      if (l.by === null) return;
      const name = l.by.toLowerCase().replace(/^the /, "");
      expect(said.slice(0, i).some((e) => e.text.toLowerCase().includes(name)), l.by).toBe(true);
    });
    expect(said.filter((l) => l.by !== null).map((l) => l.by)).toEqual(["The King"]);
  });
});

describe("the glossary", () => {
  // Every card at every tier its words can reach: the module's names and the first past them.
  const tiers = Array.from({ length: TIER_NAMES.length + 1 }, (_, t) => t);
  const texts = Object.values(game.content.cards).flatMap((c) => tiers.map((t) => cardText(game, c, t) ?? ""));

  it("explains only words a card says", () => {
    // A keyword is marked in card text and nowhere else, so one no card says is never seen (r7's "the Fell" and "built
    // thing", once the pack took the new names).
    const shown = new Set(texts.flatMap((t) => keywordsIn(t, words.keywords).map((k) => k.keyword.name)));
    expect(Object.keys(words.keywords).filter((k) => !shown.has(k))).toEqual([]);
  });

  it("names the tiers as the module does, low to high", () => {
    // Ask T4-tier-names: the line said the old ladder ("bare, slate, bluesilver, salt-iron and roots-metal").
    const line = words.keywords["tier"]!;
    const at = TIER_NAMES.map((n) => line.indexOf(n));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
});

describe("every string a player reads here", () => {
  const strings = [
    ...said.flatMap((l) => [l.text, l.by ?? ""]),
    INTRO.who,
    INTRO.doing,
    ...Object.entries(words.keywords).flat(),
    ...Object.values(words.drawers),
    words.block?.word ?? "",
    words.block?.line ?? "",
  ].filter((s) => s !== "");

  const OLD_STORY = [/\bStowe\b/, /\bAldous\b/, /\bsplinter\b/i, /\bsun\b/i, /\bthe well\b/i, /\bHanging House\b/i, /\bthe Salt\b/, /\bNoon Hall\b/, /\bthe Fell\b/, /\bHester\b/, /\bAmos\b/, /\bPip\b/, /\bMaren\b/, /\bvillage\b/i, /\bmother\b/i, /\bslate\b/i, /\bsalt-iron\b/i];
  const WORKSHOP = [/\(rule\b/i, /\b[a-z]+\.[a-z][a-z-]+\b/, /\b(?:LN|L|B|T|A|G|F|W|P)\d+\b/, /\bdraft\b/i, /\bmeasured\b/i, /\bstand-?in\b/i, /\bplaceholder\b/i, /\bTODO\b/, /\bslice\b/i, /\bharness\b/i, /\bdelve\b/i];

  it("names nothing of the story the run left behind", () => {
    expect(strings.filter((s) => OLD_STORY.some((re) => re.test(s)))).toEqual([]);
  });

  it("holds no rule id, stage or workshop word", () => {
    expect(strings.filter((s) => WORKSHOP.some((re) => re.test(s)))).toEqual([]);
  });
});

// A3 r1 (P-roads, 2026-12-12): the face lines of the roads' rules the pool changed. Drive Home's hits are separate (bold
// B2), so its line reads one hit's size and how many hits, laid or not; a hit whose overflow goes on carries a mark
// (S38); a wall's line reads its own fields (S16).
describe("the roads' face lines (A3 r1)", () => {
  const t = COURSE_TUNING;
  const s = (m: number, plus = 0) => ({ m, plus });

  it("Drive Home reads its size and its hits by its Cairns, and laid, the hits the Work gives it", () => {
    const op = KINDS.drive.course.ops[0]!;
    expect(opLine(op, 1, t)).toBe("{glyph:hit}5×1/2/4{glyph:cairn}");
    expect(opLine(op, 2, t, 7)).toBe("{glyph:hit}8×7");
  });

  it("a hit whose overflow goes on to the next foe carries its mark", () => {
    expect(opLine({ op: "hit", who: "front", size: s(3), overflow: true }, 1, t)).toBe("{glyph:hit}15↷");
    expect(opLine({ op: "hit", who: "front", size: s(3) }, 1, t)).toBe("{glyph:hit}15");
  });

  it("a wall reads its health by a count, the status it bites with, and the Guard it gives", () => {
    const heap = faceLine({ kind: "stands", ops: [], wall: { health: s(0), mend: s(0), healthPer: { count: "oreDug", per: s(1) } } }, 1, 1, t);
    expect(heap).toContain("{glyph:wall}5×");
    expect(heap).not.toContain("+0");
    const hurdle = faceLine({ kind: "stands", ops: [], wall: { health: s(1, 2), mend: s(1), bites: { status: "blinded", stacks: s(0, 1) } } }, 1, 1, t);
    expect(hurdle).toContain("{glyph:wall}7\u00a0+5\u00a0{glyph:shaken}1");
    const rampart = faceLine({ kind: "stands", ops: [], wall: { health: s(3), mend: s(1), guards: true } }, 1, 1, t);
    expect(rampart).toContain("{glyph:guard}+");
  });
});

// A3 r1 (LN159): a rule every card of a kind follows is the keyword's tooltip, so these hold what the cards no longer say:
// asks T7-lamp-words and T7-lamp-place (the meadow's shy, and the place it names) and T7-dig-words (when a card digs).
describe("the keywords that carry a kind's rule (A3 r1, LN159)", () => {
  it("lit says the meadow's shy as the Work does it, and names the meadow", () => {
    expect(words.keywords["lit"]).toContain("a night thing still in the dark when a light you set reaches it loses its next move");
    expect(words.keywords["lit"]).toMatch(/\bmeadow\b/);
  });

  it("seam says when a card digs, in the tuning's reach", () => {
    expect(words.keywords["seam"]).toContain(`no more than ${COURSE_TUNING.digReach === 1 ? "one metal" : `${COURSE_TUNING.digReach} metals`} softer than the seam`);
  });

  it("Stays, Wall, flat, edge, worked and noise say the rules the faces leave to them", () => {
    expect(words.keywords["Stays"]).toMatch(/keeps its block for the rest of the fight and fires at every Work/);
    expect(words.keywords["Wall"]).toMatch(/gains the second each time it fires after that/);
    expect(words.keywords["flat"]).toMatch(/stands again the next time it fires/);
    expect(words.keywords["edge"]).toMatch(/Temper lifts edges/);
    expect(words.keywords["worked"]).toMatch(/bluesilver or better/);
    expect(words.keywords["noise"]).toMatch(/A card marked Noise and a number makes that much each time it fires/);
  });
});
