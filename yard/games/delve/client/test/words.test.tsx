import { describe, expect, it } from "vitest";
import { dealsOf, gameForRun, starterTier } from "../../../../packages/core/src/index.ts";
import { keywordsIn } from "../../../../packages/shell/src/ui/card/keywords.ts";
import { game } from "../../content/index.ts";
import { KINDS } from "../../mechanics/course/kinds.ts";
import { edgeBarWords } from "../../mechanics/course/ops/edges.ts";
import { glyphs } from "../glyphs.tsx";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { CourseCardData } from "../../mechanics/types.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";
import { terms } from "../../wiki/terms.ts";
import { words } from "../index.tsx";
import { RULE_WORDS } from "../rule-words.ts";
import { faceLine, opLine, scaleWords } from "../table.tsx";
import { OPENING_RULE, OPENING_STORY } from "../views.tsx";

describe("new run", () => {
  it("starts with a choice instead of a story overlay", () => {
    expect(words.intro).toBeUndefined();
  });
});

describe("the glossary", () => {
  // Every card at every tier its words can reach: the module's names and the first past them.
  const tiers = Array.from({ length: TIER_NAMES.length + 1 }, (_, t) => t);
  const texts = Object.values(game.content.cards).flatMap((c) => tiers.map((t) => cardText(game, c, t) ?? ""));

  it("explains only words a card says", () => {
    // A keyword is marked in card text and nowhere else, so one no card says is never seen (r7's "the Fell" and "built
    // thing", once the pack took the new names).
    const dealt = dealsOf(game).map((d) => gameForRun(game, { tuning: d.tuning })).flatMap((g) => Object.values(g.content.cards).map((c) => cardText(g, c, starterTier(g)) ?? ""));
    const shown = new Set([...texts, ...dealt].flatMap((t) => keywordsIn(t, words.keywords).map((k) => k.keyword.name)));
    expect(Object.keys(words.keywords).filter((k) => !shown.has(k))).toEqual([]);
  });

  it("names the levels as the module does, low to high", () => {
    // Ask T4-tier-names: the line said the old ladder ("bare, slate, bluesilver, salt-iron and roots-metal").
    const line = words.keywords["level"]!;
    const at = TIER_NAMES.map((n) => line.indexOf(n));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
});

describe("the words set bold on a card's face", () => {
  it("are each a term of the game", () => {
    const held = new Set(terms.terms.map((x) => x.id));
    expect([...RULE_WORDS].filter((id) => !held.has(id))).toEqual([]);
  });
});

describe("every string a player reads here", () => {
  const strings = [
    ...Object.entries(words.keywords).flat(),
    ...Object.values(words.drawers),
    words.block?.word ?? "",
    words.block?.line ?? "",
    OPENING_STORY,
    OPENING_RULE,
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
    expect(opLine({ op: "hit", who: "front", size: s(3), overflow: 2 }, 1, t)).toBe("{glyph:hit}15↷×2");
    expect(opLine({ op: "hit", who: "front", size: s(3) }, 1, t)).toBe("{glyph:hit}15");
    expect(opLine(KINDS.dazzle.course.ops[0]!, 1, t)).toBe("{glyph:hit}6+5×{glyph:shaken} {glyph:lit}");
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

  it("each turn, Wall, stands up again, tool and noise say the rules the faces leave to them", () => {
    expect(words.keywords["each turn"]).toMatch(/stays on its block for the rest of the fight and activates every turn/);
    expect(words.keywords["Wall"]).toMatch(/gains the second each turn after that/);
    expect(words.keywords["stands up again"]).toMatch(/stands up again the next time it activates/);
    expect(words.keywords["tool"]).toMatch(/Temper and Anvil lift tools/);
    // A4 r2 (2026-12-18; LN449, LN456): which tools Temper counts is the tool keyword's to say, in the game's own sentence,
    // and only where it counts fewer than every tool.
    const bar = edgeBarWords(COURSE_TUNING, starterTier(game));
    if (bar === null) expect(words.keywords["tool"]).toBe("A card that is a hand tool and hits, like a Pick, a Chisel or a Sledge. Temper and Anvil lift tools.");
    else expect(words.keywords["tool"]).toContain(bar);
    expect(words.keywords["noise"]).toMatch(/A card marked Noise and a number makes that much each time it activates/);
  });
});

// The regression for LN449 and LN451 (the owner: "We are overloading the word 'work' / I thought it was an upgraded
// card"): before A4 r2 the keyword "worked", the glyph "Worked edge", the keyword "Leaves its block" ("it keeps working")
// and a keepsake's offer ("It works for the rest of the run") each said the root for something other than the Work.
describe("A4 r2: 'Work' keeps one meaning on the page (LN449, LN450, LN451)", () => {
  const other = (text: string): boolean => /\bwork(ed|s|ing|er|ers)?\b/i.test(text.replace(/\bWorks?\b/g, ""));
  it("no keyword, and no keyword's words, says 'worked' or 'work' for anything but the Work", () => {
    expect(Object.entries(words.keywords).filter(([k, v]) => other(k) || other(v))).toEqual([]);
  });
  it("no glyph's title says it either", () => {
    expect(Object.entries(glyphs).filter(([, g]) => other(g.title)).map(([k, g]) => `${k}: ${g.title}`)).toEqual([]);
  });
});

// A4 r2 integrator (2026-12-19; LN443, LN448, LN376; ask A3-keyword-words): three keyword lines said what the engine does
// not. "edge" (now "tool") said every card that hits is one; "Cairn" said every Cairn lifts the cards to its right, which Waymark,
// Standing Stone, Guide Stone and Heaped Cairn count as and do not; "lit" left out that on the meadow a foe in the dark
// hits past Guard. Each is read against the pool's own data here.
describe("A4 r2: the keywords say what the pool's cards do (LN443)", () => {
  const cards = Object.values(game.content.cards).flatMap((c) => {
    const d: CourseCardData | undefined = KINDS[c.id.replace(/^delve_/, "") as keyof typeof KINDS]?.course;
    return d === undefined ? [] : [{ name: c.name, d, text: cardText(game, c, 1) ?? "" }];
  });
  const HITS = new Set(["hit", "hits", "hitPer", "hitStanding", "hitStatus", "hitPerStatuses", "hitGuard", "topple", "robWalls", "cairnfall"]);

  it("tool: a card that hits need not be one, so the line says a hand tool", () => {
    const hitters = cards.filter((x) => x.d.kind !== "edge" && x.d.ops.some((op) => HITS.has(op.op))).map((x) => x.name);
    expect(hitters.length).toBeGreaterThan(0);
    expect(words.keywords["tool"]).toMatch(/^A card that is a hand tool and hits/);
  });

  it("Cairn: a card that counts as a Cairn lifts only as its own words say, so the line promises no lift", () => {
    const lifts = (d: (typeof cards)[number]["d"]) => d.ops.some((op) => op.op === "tier" && op.at === "right");
    const quiet = cards.filter((x) => x.d.feeds === "cairn" && !lifts(x.d)).map((x) => x.name);
    expect(quiet).toEqual(expect.arrayContaining(["Waymark", "Standing Stone", "Guide Stone"]));
    expect(words.keywords["Cairn"]).not.toMatch(/every card to its right/i);
    expect(words.keywords["Cairn"]).toMatch(/does only what its own words say/);
  });

  it("lit: on the meadow a foe in the dark hides its move and hits past Guard, as the tuning has it", () => {
    if (COURSE_TUNING.fellDark === "strike") expect(words.keywords["lit"]).toMatch(/hides its next move, and its hits get past your Guard/);
    if (COURSE_TUNING.fellDark === "none") expect(words.keywords["lit"]).not.toMatch(/Guard/);
  });

  it("Raise the Fold's count says the other walls it counts, by number, with none standing too", () => {
    const fold = (count: number, gives: number) => scaleWords("Raise the Fold", { op: "foldMend", count, gives, counts: true }, 5);
    expect(fold(0, 1)).toEqual({ title: "Raise the Fold: no other walls", line: "No other wall stands: each card you lay just left of a wall heals it 5; just right, that wall hits for 5." });
    expect(fold(2, 3).line).toBe("2 other walls stand: each card you lay just left of a wall heals it 15; just right, that wall hits for 15.");
  });

  it("Raise the Fold's count with a second Fold standing says it counts the walls besides the Folds", () => {
    const fold = (count: number, gives: number, folds: number) => scaleWords("Raise the Fold", { op: "foldMend", count, gives, counts: true, folds }, 8);
    expect(fold(1, 1, 1)).toEqual({ title: "Raise the Fold: one wall besides the Folds", line: "One wall stands besides the Folds: each card you lay just left of a wall heals it 8; just right, that wall hits for 8. The other Fold gives its own on top." });
    expect(fold(2, 3, 2).line).toBe("2 walls stand besides the Folds: each card you lay just left of a wall heals it 24; just right, that wall hits for 24. The other Folds give their own on top.");
    expect(fold(0, 1, 1).line).toMatch(/^No wall stands besides the Folds:/);
  });
});
