// The re-key step's rules (rekey-plan.ts) on small censuses: what follows its string, what a person settles, and that
// a second run changes nothing.
//   pnpm exec vitest run --config tools/words/vitest.config.ts   (from yard/)

import { describe, expect, it } from "vitest";
import { lineMap } from "./git-lines.ts";
import type { Placed, Plan } from "./rekey-plan.ts";
import { applyRekey, planRekey, scopeOf } from "./rekey-plan.ts";
import type { Kind, Row } from "./rows.ts";
import type { SectionEntry, SectionName } from "./section-file.ts";

const F = "yard/packages/client/src/run/hub/Margin.tsx";
const G = "yard/packages/client/src/run/Ledger.tsx";

const row = (key: string, text: string, opts: { kind?: Kind; act?: 1 | 2 | 3 | 4 | null; status?: Row["status"] } = {}): Row => ({
  key,
  text,
  words: text.split(" ").length,
  kind: opts.kind ?? "notice",
  screen: "",
  who: null,
  when: "",
  picture: null,
  status: opts.status ?? "built",
  act: opts.act ?? null,
});
const entry = (key: string, old: string | null, now: string | null, section: SectionName = "chrome"): Placed => ({ key, old, new: now, why: "", section });

/** The plan written into the entries, as rekey.ts writes it, and the entries as they then stand. */
function written(entries: readonly Placed[], plan: Plan): Placed[] {
  const sections = new Map<SectionName, SectionEntry[]>();
  for (const e of entries) sections.set(e.section, [...(sections.get(e.section) ?? []), { key: e.key, old: e.old, new: e.new, why: e.why }]);
  applyRekey(sections, plan);
  return [...sections].flatMap(([section, es]) => es.map((e) => ({ ...e, section })));
}

describe("scopeOf", () => {
  it("is a client key's file, a content key's object, a list's name", () => {
    expect(scopeOf(`${F}:12:2`)).toBe(F);
    expect(scopeOf("noirStory.cases[night_court].cracked[1]")).toBe("noirStory.cases[night_court]");
    expect(scopeOf("content.acts[1].name")).toBe("content.acts[1]");
    expect(scopeOf("noirStory.intro[3].line")).toBe("noirStory.intro");
    expect(scopeOf("wiki.differ.standard[2]")).toBe("wiki.differ.standard");
    expect(scopeOf("noirWords.dayOffName.fence")).toBe("noirWords.dayOffName");
  });
});

describe("planRekey: a built string at a new key", () => {
  it("follows a file whose lines shifted, a chain of keys each moving onto the next one's", () => {
    // Two lines inserted above line 10: each key's string now stands two lines down, onto the key the next entry held.
    const entries = [entry(`${F}:10`, "Fill the steps.", "Fill the steps to close the case."), entry(`${F}:12`, "Spend it.", "Drag a card here."), entry(`${F}:14`, "More come.", null)];
    const rows = [row(`${F}:10`, "NEW"), row(`${F}:12`, "Fill the steps."), row(`${F}:14`, "Spend it."), row(`${F}:16`, "More come.")];
    const plan = planRekey(rows, entries);
    expect(plan.renames.map((r) => [r.from, r.to])).toEqual([
      [`${F}:10`, `${F}:12`],
      [`${F}:12`, `${F}:14`],
      [`${F}:14`, `${F}:16`],
    ]);
    expect(plan.listed).toEqual([]);
    expect(plan.unheld.map((r) => r.key)).toEqual([`${F}:10`]);
    // Written all at once: each entry lands on its own string, and a second run changes nothing.
    const after = written(entries, plan);
    expect(after.map((e) => [e.key, e.old])).toEqual([
      [`${F}:12`, "Fill the steps."],
      [`${F}:14`, "Spend it."],
      [`${F}:16`, "More come."],
    ]);
    const again = planRekey(rows, after);
    expect(again.renames).toEqual([]);
    expect(again.retired).toEqual([]);
  });

  it("follows a string already in its new words (applied before the lines moved)", () => {
    const plan = planRekey([row(`${F}:9`, "Fill the steps to close the case.")], [entry(`${F}:8`, "Fill the steps.", "Fill the steps to close the case.")]);
    expect(plan.renames.map((r) => r.to)).toEqual([`${F}:9`]);
  });

  it("lists a string whose text stands at two keys of its file", () => {
    const plan = planRekey([row(`${F}:3`, "BACK"), row(`${F}:7`, "BACK")], [entry(`${F}:5`, "BACK", "BACK")]);
    expect(plan.renames).toEqual([]);
    expect(plan.listed[0]!.why).toMatch(/stands at 2 keys of its file, for 1 entry/);
  });

  it("pairs same-worded strings in order when they stand at as many keys: a symbol's name and its tooltip's title", () => {
    const S = "yard/packages/client/src/shared/theme/symbols.ts";
    const entries = [entry(`${S}:427`, "Stakeout", "Stakeout"), entry(`${S}:428`, "Stakeout", "Stakeout")];
    const plan = planRekey([row(`${S}:436`, "Stakeout"), row(`${S}:437`, "Stakeout")], entries);
    expect(plan.renames.map((r) => [r.from, r.to])).toEqual([
      [`${S}:427`, `${S}:436`],
      [`${S}:428`, `${S}:437`],
    ]);
    // The same words set once more (three keys, two entries): a person says which two are the table's.
    const more = planRekey([row(`${S}:436`, "Stakeout"), row(`${S}:437`, "Stakeout"), row(`${S}:612`, "Stakeout")], entries);
    expect(more.renames).toEqual([]);
    expect(more.listed.map((l) => l.why)).toEqual([expect.stringMatching(/3 keys of its file, for 2 entries/), expect.stringMatching(/3 keys/)]);
  });

  it("lists a string whose text a settled entry shows worded otherwise: which is which is a person's", () => {
    // Two moves named Fire: the table names one Smoke, the other Flames. The Flames key still shows Fire; a free key
    // shows Fire too, which may be either, so the Flames entry is listed beside it (check A2: its key may be the copy's).
    const entries = [entry(`${F}:5`, "Fire", "Smoke"), entry(`${F}:9`, "Fire", "Flames")];
    const plan = planRekey([row(`${F}:7`, "Fire"), row(`${F}:9`, "Fire")], entries);
    expect(plan.renames).toEqual([]);
    expect(plan.listed.map((l) => l.key)).toEqual([`${F}:5`, `${F}:9`]);
    expect(plan.listed[0]!.why).toMatch(/words otherwise/);
    expect(plan.listed[1]!.why).toMatch(new RegExp(`also stands at ${F}:7`));
  });

  it("does not follow a string to another file, and says where it stands", () => {
    // The story branch moved the Ledger's front page from Over.tsx to Ledger.tsx.
    const plan = planRekey([row(`${G}:23`, "THE HARROW LEDGER")], [entry("yard/packages/client/src/run/Over.tsx:43", "THE HARROW LEDGER", "THE HARROW LEDGER", "act3")]);
    expect(plan.renames).toEqual([]);
    expect(plan.listed[0]).toMatchObject({ now: null });
    expect(plan.listed[0]!.why).toContain(`outside its file at ${G}:23`);
  });

  it("follows a content string within its object, never into another case", () => {
    const entries = [entry("noirStory.cases[a].cracked[0]", "Here's one.", null, "act1")];
    const rows = [row("noirStory.cases[a].cracked[1]", "Here's one."), row("noirStory.cases[b].cracked[0]", "Here's one.")];
    const plan = planRekey(rows, entries);
    expect(plan.renames.map((r) => r.to)).toEqual(["noirStory.cases[a].cracked[1]"]);
  });

  it("counts a cut whose key and string are both gone as done, and lists nothing", () => {
    const plan = planRekey([row(`${F}:1`, "Other.")], [entry(`${F}:4`, "CASE CLOSED", null), entry(`${F}:1`, "Other.", "Other.")]);
    expect(plan.counts.gone).toBe(1);
    expect(plan.listed).toEqual([]);
    // The same words in another case are another string: apply.ts removed this case's opening, and it is done.
    const other = planRekey([row("content.cases[b].opening.says", "Next stop.")], [entry("content.cases[a].opening.says", "Next stop.", null, "act2"), entry("content.cases[b].opening.says", "Next stop.", null, "act1")]);
    expect(other.counts.gone).toBe(1);
    expect(other.listed).toEqual([]);
    // Words no entry holds in another file may be the string, moved there: listed with where they stand.
    const moved = planRekey([row(`${G}:14`, "LEAGUE NAMES NEW CHAIRMAN")], [entry("yard/packages/client/src/run/Over.tsx:50", "LEAGUE NAMES NEW CHAIRMAN", null, "act3")]);
    expect(moved.counts.gone).toBe(0);
    expect(moved.listed[0]!.why).toContain(`outside its file at ${G}:14`);
  });

  it("retires a cut whose string is gone when another string follows to its key", () => {
    // A unit took the cut line out; the line below moved up onto its key.
    const entries = [entry(`${F}:4`, "CASE CLOSED", null), entry(`${F}:5`, "The run is won.", "You won.")];
    const plan = planRekey([row(`${F}:4`, "The run is won.")], entries);
    expect(plan.renames.map((r) => [r.from, r.to])).toEqual([[`${F}:5`, `${F}:4`]]);
    expect(plan.retired.map((r) => r.key)).toEqual([`${F}:4`]);
    expect(planRekey([row(`${F}:4`, "The run is won.")], written(entries, plan)).renames).toEqual([]);
  });

  it("lists an entry whose key a copy of its string took, the string itself one line down (check A2)", () => {
    // The story team adds a Fact with the same tooltip line on the line the Goes cold Fact stood at; the Goes cold Fact
    // moves down one. The entry still finds its words at its key, but which of the two strings is its own is a guess.
    const L = "yard/packages/client/src/run/LeadCard.tsx";
    const entries = [entry(`${L}:230`, "Goes cold", "Goes cold"), entry(`${L}:230:2`, "After day {l.lastDay} it leaves the board.", "After day {l.lastDay} it comes off the map.")];
    const rows = [row(`${L}:230`, "Fades"), row(`${L}:230:2`, "After day {l.lastDay} it leaves the board."), row(`${L}:231`, "Goes cold"), row(`${L}:231:2`, "After day {l.lastDay} it leaves the board.")];
    const plan = planRekey(rows, entries);
    expect(plan.listed.map((l) => l.key)).toEqual([`${L}:230:2`]);
    expect(plan.listed[0]!.why).toMatch(new RegExp(`also stands at ${L}:231:2, which no entry holds`));
    expect(plan.counts.settled).toBe(0);
    // Once a person gives the other string its entry, nothing is listed: the table holds both.
    const settledBoth = [...written(entries, plan), { ...entry(`${L}:231:2`, "After day {l.lastDay} it leaves the board.", "After day {l.lastDay} it comes off the map."), why: "the Goes cold Fact's" }];
    expect(planRekey(rows, settledBoth).listed).toEqual([]);
    // A copy in another file is another string: a settled entry is not listed for it.
    expect(planRekey([...rows.slice(0, 2), row(`${G}:5`, "After day {l.lastDay} it leaves the board.")], [entry(`${L}:230:2`, "After day {l.lastDay} it leaves the board.", "x")]).listed).toEqual([]);
  });

  it("keeps an entry from landing on a key whose holder cannot move, and lists both", () => {
    // :4's string was reworded (it stands nowhere), and it is no cut: a person decides it before :5 may follow.
    const entries = [entry(`${F}:4`, "Old words.", "New words."), entry(`${F}:5`, "The run is won.", "You won.")];
    const plan = planRekey([row(`${F}:4`, "The run is won.")], entries);
    expect(plan.renames).toEqual([]);
    expect(plan.listed.map((l) => l.key).sort()).toEqual([`${F}:4`, `${F}:5`]);
    expect(plan.listed.find((l) => l.key === `${F}:5`)!.why).toMatch(/settles .*:4 first/);
  });
});

describe("planRekey: a plan line built, a new string set in code", () => {
  const caseName = row("content.cases[night_court].name", "Night Court", { kind: "case card", act: 1 });
  const other = row("content.cases[fulton].name", "Fulton Street", { kind: "case card", act: 1 });

  it("gives a built plan line's entry its key, in the case the plan's slot names", () => {
    const plan = planRekey(
      [caseName, other, row("content.cases[night_court].opening.says", "Better be quick, Sloane."), row("content.cases[fulton].opening.says", "Better be quick, Sloane.")],
      [entry("plan:STORY.md §6.5 [Night Court, opening]", "Better be quick, Sloane.", "Be quick.", "act1"), entry("content.cases[night_court].name", "Night Court", "Night Court", "act1"), entry("content.cases[fulton].name", "Fulton Street", "Fulton Street", "act1")],
    );
    expect(plan.renames).toEqual([{ section: "act1", from: "plan:STORY.md §6.5 [Night Court, opening]", to: "content.cases[night_court].opening.says", how: "plan", text: "Better be quick, Sloane." }]);
    expect(plan.unheld.map((r) => r.key)).toEqual(["content.cases[fulton].opening.says"]);
  });

  it("takes a plan line built in the table's words while the census still lists it as planned", () => {
    const entries = [entry("plan:STORY.md §10.3 [Act 3, optional step]", "The night wire", "Read the telegrams", "act3")];
    const rows = [row("plan:STORY.md §10.3 [Act 3, optional step]", "The night wire", { status: "planned", act: 3 }), row("content.cases[stop_press].optional.name", "Read the telegrams", { kind: "step name", act: 3 }), row("content.cases[x].optional.name", "Read the telegrams", { kind: "step name", act: 2 })];
    const plan = planRekey(rows, entries);
    expect(plan.renames.map((r) => r.to)).toEqual(["content.cases[stop_press].optional.name"]);
    // The plan's row leaves the census once it is made again; it is no string the table lacks.
    expect(plan.unheld.map((r) => r.key)).toEqual(["content.cases[x].optional.name"]);
  });

  it("retires the cut a built plan line replaced at its key", () => {
    // yard-story wrote the plan's day-off line over the one the table cut.
    const entries = [entry("plan:STORY.md §10.1 [Act 2, Rest]", "Rain on the glass all night.", null, "seams"), entry("noirStory.daysOff[2/rest].line[0]", "Doc lent me a slab.", null, "seams")];
    const plan = planRekey([row("noirStory.daysOff[2/rest].line[0]", "Rain on the glass all night.", { act: 2 })], entries);
    expect(plan.renames.map((r) => [r.from, r.to])).toEqual([["plan:STORY.md §10.1 [Act 2, Rest]", "noirStory.daysOff[2/rest].line[0]"]]);
    expect(plan.retired).toEqual([{ section: "seams", key: "noirStory.daysOff[2/rest].line[0]", old: "Doc lent me a slab.", by: "plan:STORY.md §10.1 [Act 2, Rest]" }]);
  });

  it("lists a built plan line over an entry the table keeps or rewrites: a person decides both", () => {
    const entries = [entry("plan:STORY.md §5.3 [Day 9]", "A lamp was lit on my landing.", null, "act3"), entry("content.flags[tenants_out].meaning", "The Long Night is close.", "A League lamp was lit on your landing.", "act3")];
    const plan = planRekey([row("content.flags[tenants_out].meaning", "A lamp was lit on my landing.", { act: 3 })], entries);
    expect(plan.renames).toEqual([]);
    expect(plan.retired).toEqual([]);
    expect(plan.listed.map((l) => l.key).sort()).toEqual(["content.flags[tenants_out].meaning", "plan:STORY.md §5.3 [Day 9]"]);
  });

  it("counts a cut plan line done when the census lost it because a string whose entry holds its words shows them", () => {
    // Her Mark 4b: plan.ts reads the names too, so «Glass Edge», which the table cut as "said by key" the intent's name,
    // leaves the census; the intent's own entry holds the words.
    const I = "content.enemies[ashworth].pattern.actions[glass_edge].name";
    const entries = [entry("plan:STORY.md §8.4 [behind the glass, his pattern]", "Glass Edge", null, "act3"), entry(I, "Glass Edge", "Glass Edge", "act3")];
    const plan = planRekey([row(I, "Glass Edge", { kind: "intent name", act: 3 })], entries);
    expect([plan.renames, plan.listed, plan.counts.gone]).toEqual([[], [], 1]);
    // Its words as the old words of a built string's entry: the table rewrote that string («Make You Look»), so done too.
    const S = "content.enemies[ashworth].pattern.actions[show_you_yourself].name";
    const rewrote = planRekey([row(S, "Make You Look", { kind: "intent name", act: 3 })], [entry("plan:STORY.md §8.4 [behind the glass, his pattern] #2", "Show You Yourself", null, "act3"), entry(S, "Show You Yourself", "Make You Look", "act3")]);
    expect([rewrote.listed, rewrote.counts.gone]).toEqual([[], 1]);
    // Words no built entry holds are still a person's.
    const other = planRekey([row(I, "Mirror Edge", { kind: "intent name", act: 3 })], [entries[0]!, entry(I, "Mirror Edge", "Edge", "act3")]);
    expect(other.counts.gone).toBe(0);
  });

  it("lists a plan line built with other punctuation, never renaming it to a key join.ts would reject", () => {
    const plan = planRekey([caseName, row("content.cases[night_court].opening.says", "Better be quick, Sloane!")], [entry("plan:STORY.md §6.5 [Night Court, opening]", "Better be quick, Sloane.", "Be quick.", "act1")]);
    expect(plan.renames).toEqual([]);
    expect(plan.listed[0]!.why).toMatch(/other punctuation/);
  });

  it("lists a plan line still planned when a built string reads within a word of it (check A2: built in other words)", () => {
    // yard-story builds Closing Act 1's panel 3 with a word added; plan.ts finds no built string with the plan's words, so
    // the plan row stays, and the built line is a string no entry holds. The table's decision for it must not be left on
    // a plan line nobody will build.
    const P = "plan:STORY.md §7.2 [Closing Act 1, panel 3]";
    const entries = [entry(P, "I'd witnessed two years of them and never read one.", "I signed the Ragman's papers for two years and never read one.", "seams")];
    const rows = [row(P, "I'd witnessed two years of them and never read one.", { status: "planned", act: 1 }), row("content.acts[0].closing[2][0].says[0].says", "I'd witnessed two years of them and never read a one.", { act: 1 })];
    const plan = planRekey(rows, entries);
    expect(plan.renames).toEqual([]);
    expect(plan.listed.map((l) => l.key)).toEqual([P]);
    expect(plan.listed[0]!.why).toMatch(/within a word or two of it .*never read a one.* at content\.acts\[0\]\.closing\[2\]\[0\]\.says\[0\]\.says/);
    // The plan's day-off line built over the cut's key with a word changed: both the cut and the plan line are listed.
    const R = "plan:STORY.md §10.1 [Act 2, Rest]";
    const day = planRekey(
      [row(R, "Rain on the glass all night. Doc came up at six and sewed what he could.", { status: "planned", act: 2 }), row("noirStory.daysOff[2/rest].line[0]", "Rain on the glass all night. Doc came down at six and sewed what he could.", { act: 2 })],
      [entry(R, "Rain on the glass all night. Doc came up at six and sewed what he could.", null, "seams"), entry("noirStory.daysOff[2/rest].line[0]", "Doc lent me a slab.", null, "seams")],
    );
    expect(day.listed.map((l) => l.key).sort()).toEqual(["noirStory.daysOff[2/rest].line[0]", R]);
    // A short line one word off is not near (too many short strings differ by a word), nor is another line of its act.
    const far = planRekey(
      [
        row("plan:STORY.md §7.3 [Opening Act 3, panel 3]", "Plaintiff's name?", { status: "planned", act: 3 }),
        row("plan:STORY.md §7.3 [Opening Act 3, panel 1]", "You burned it? That was the evidence, mister.", { status: "planned", act: 3 }),
        row("content.acts[2].opening[2][0].says[0].says", "Defendant's name?", { act: 3 }),
        row("content.acts[2].opening[0][0].says[0].says", "You burned it? That was evidence.", { act: 3 }),
      ],
      [entry("plan:STORY.md §7.3 [Opening Act 3, panel 3]", "Plaintiff's name?", null, "seams"), entry("plan:STORY.md §7.3 [Opening Act 3, panel 1]", "You burned it? That was the evidence, mister.", null, "seams")],
    );
    expect(far.listed).toEqual([]);
  });

  it("gives a new string set in code its key, and waits for one not set yet", () => {
    const entries = [entry("new:act2-close-panel-3:headline", null, "MAYOR LOST IN MINE FLOOD", "seams"), entry("new:office:padlock-yesterday", null, "You can't take a day off two days running.", "chrome")];
    const plan = planRekey([row(`${G}:13`, "MAYOR LOST IN MINE FLOOD", { act: 2 })], entries);
    expect(plan.renames.map((r) => [r.from, r.to, r.how])).toEqual([["new:act2-close-panel-3:headline", `${G}:13`, "new"]]);
    expect(plan.counts.newWaiting).toBe(1);
  });
});

describe("planRekey: a person's answers", () => {
  it("moves an answered entry onto a key whose entry moves away in the same run, and an automatic move gives way", () => {
    // :328's line was reworded (a person answers it to :336); :336's string moved on to :345; :325's to :328.
    const N = "yard/packages/protocol/src/narrate.ts";
    const entries = [entry(`${N}:325`, "(not an attack)", "(not an attack)"), entry(`${N}:328`, "the hit, as it was", "the hit, decided"), entry(`${N}:336`, "You heal.", "You heal.")];
    const rows = [row(`${N}:328`, "(not an attack)"), row(`${N}:336`, "the hit, as built"), row(`${N}:345`, "You heal.")];
    const plan = planRekey(rows, entries, new Map([[`${N}:328`, `${N}:336`]]));
    expect(plan.renames.map((r) => [r.from, r.to, r.how])).toEqual([
      [`${N}:325`, `${N}:328`, "moved"],
      [`${N}:328`, `${N}:336`, "answer"],
      [`${N}:336`, `${N}:345`, "moved"],
    ]);
    // An automatic move onto the answer's key gives way to the answer.
    const clash = planRekey([row(`${N}:336`, "the hit, as it was")], [entry(`${N}:328`, "the hit, as it was", "x"), entry(`${N}:330`, "y", "y")], new Map([[`${N}:330`, `${N}:336`]]));
    expect(clash.renames.map((r) => r.from)).toEqual([`${N}:330`]);
    expect(clash.listed.map((l) => l.key)).toEqual([`${N}:328`]);
  });
});

describe("lineMap: git's diff of one file", () => {
  // set-words.ts from the table's commit to the story team's: two lines added at 22, line 47 rewritten as three, and
  // Act 3's copy of the intro's words added after 82; Office.tsx's map line indented into a new ternary.
  const diff = [
    "diff --git a/f b/f",
    "--- a/f",
    "+++ b/f",
    "@@ -22,0 +23,2 @@ export type WordBlock = {",
    "+  turn?: number;",
    "+  // a comment",
    "@@ -47 +49,3 @@ function witnessColumn(): WordBlock[] {",
    "-  const pages = [left, right];",
    "+  const pages = [",
    "+    left, right,",
    "+  ];",
    "@@ -82,0 +87,3 @@",
    '+          [{ text: "IDA PRUITT,", ink: "carbon" }],',
    '+          [{ text: "WITNESS ", ink: "print" }],',
    "+  },",
    "@@ -90,2 +98,5 @@",
    '-        <Hot thing="wall_map" label="THE MAP" />',
    "-        {walk}",
    "+        {shut !== undefined ? (",
    '+          <ShutHot thing="wall_map" label="THE MAP" />',
    "+        ) : (",
    '+          <Hot thing="wall_map" label="THE MAP" />',
    "+        )}",
  ].join("\n");
  const map = lineMap(diff);

  it("moves a line outside every hunk by the lines added and removed above it", () => {
    expect(map(22)).toBe(22);
    expect(map(23)).toBe(25);
    expect(map(59)).toBe(63);
    expect(map(82)).toBe(86);
    expect(map(83)).toBe(90);
    expect(map(95)).toBe(105);
  });

  it("maps a changed line only when its text, indent aside, stands once on each side of its hunk", () => {
    expect(map(47)).toBeNull();
    expect(map(90)).toBe(101);
    expect(map(91)).toBeNull();
  });
});

describe("planRekey: git's diff first", () => {
  const S = "yard/packages/client/src/run/set-words.ts";

  it("follows the intro's painted word where git takes its line, and leaves Act 3's copies for a writer", () => {
    // The story team set the intro's words again for Act 3's opening: "X" stands at three keys for one entry.
    const entries = [entry(`${S}:75`, "X", "X", "seams")];
    const rows = [row(`${S}:63:3`, "X"), row(`${S}:79`, "X"), row(`${S}:97:3`, "X")];
    expect(planRekey(rows, entries).listed[0]!.why).toMatch(/3 keys of its file, for 1 entry/);
    const plan = planRekey(rows, entries, new Map(), new Map([[`${S}:75`, `${S}:79`]]));
    expect(plan.renames.map((r) => [r.from, r.to, r.how])).toEqual([[`${S}:75`, `${S}:79`, "git"]]);
    expect(plan.listed).toEqual([]);
    expect(plan.unheld.map((r) => r.key)).toEqual([`${S}:63:3`, `${S}:97:3`]);
    // Run again on what it wrote, git's map now from the new keys: nothing moves.
    expect(planRekey(rows, written(entries, plan), new Map(), new Map([[`${S}:79`, `${S}:79`]])).renames).toEqual([]);
  });

  it("follows git past a copy set on the entry's own line (check A2), and lists nothing", () => {
    const L = "yard/packages/client/src/run/LeadCard.tsx";
    const entries = [entry(`${L}:230:2`, "After day {l.lastDay} it leaves the board.", "After day {l.lastDay} it comes off the map.")];
    const rows = [row(`${L}:230:2`, "After day {l.lastDay} it leaves the board."), row(`${L}:231:2`, "After day {l.lastDay} it leaves the board.")];
    const plan = planRekey(rows, entries, new Map(), new Map([[`${L}:230:2`, `${L}:231:2`]]));
    expect(plan.renames.map((r) => [r.from, r.to, r.how])).toEqual([[`${L}:230:2`, `${L}:231:2`, "git"]]);
    expect(plan.listed).toEqual([]);
    expect(plan.unheld.map((r) => r.key)).toEqual([`${L}:230:2`]);
  });

  it("keeps an entry git leaves in place settled, though a copy stands elsewhere in its file", () => {
    const entries = [entry(`${S}:51`, "A. Sloane", "A. Sloane", "seams")];
    const rows = [row(`${S}:51`, "A. Sloane"), row(`${S}:99`, "A. Sloane")];
    const plan = planRekey(rows, entries, new Map(), new Map([[`${S}:51`, `${S}:51`]]));
    expect(plan.renames).toEqual([]);
    expect(plan.listed).toEqual([]);
    expect(plan.counts.settled).toBe(1);
  });

  it("falls back to the text rules where git's line shows another string, and no text-follow takes git's key", () => {
    const entries = [entry(`${F}:10`, "Fill the steps.", "Fill the steps to close the case."), entry(`${F}:20`, "Spend it.", "Spend it.")];
    // Git's line for :10 now shows other words (edited in place); the text rule finds its string at :12. :20 goes by
    // git to :30, where "Spend it." stands twice; the free copy at :31 is left for a writer.
    const rows = [row(`${F}:11`, "Fill the steps, then."), row(`${F}:12`, "Fill the steps."), row(`${F}:30`, "Spend it."), row(`${F}:31`, "Spend it.")];
    const plan = planRekey(rows, entries, new Map(), new Map([[`${F}:10`, `${F}:11`], [`${F}:20`, `${F}:30`]]));
    expect(plan.renames.map((r) => [r.from, r.to, r.how])).toEqual([[`${F}:10`, `${F}:12`, "moved"], [`${F}:20`, `${F}:30`, "git"]]);
    expect(plan.unheld.map((r) => r.key)).toEqual([`${F}:11`, `${F}:31`]);
  });
});
