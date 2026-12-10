// The story checks (BUILD.md D2): the fifteen registered with the class DESIGN 6.2 gives them; each passes Her Mark's
// bible (the first game's third story, story-v3) and fails its plant; on the trunk's content they find what the owner
// found.

import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { RULES } from "../../../../packages/lint/src/story/index.ts";
import type { Story } from "../../../../packages/lint/src/story/index.ts";
import { story as bible } from "../../../../games/four-dollars/bible/story.ts";
import { openHarness } from "../../registry.ts";
import type { Check, Ctx, Game, Plant, Verdict } from "../../types.ts";
import { bibleOf, contentOf, placesOf } from "../run.ts";
import type { StoryCtx } from "../run.ts";
import { literals } from "../scan.ts";

const YARD = resolve(import.meta.dirname, "../../../..");
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "four-dollars", plan: { source: "a test", counts: {} }, root: YARD, stamp: STAMP, workers: 1, plant: null };

let checks: ReadonlyMap<string, Check>;
let plants: ReadonlyMap<string, Plant>;
let game: Game;
let realBible: Story;
let content: Story;

beforeAll(async () => {
  const h = await openHarness(join(YARD, "harness"));
  expect(h.registry.refused.filter((r) => r.id.startsWith("story."))).toEqual([]);
  checks = new Map([...h.registry.checks].filter(([id]) => id.startsWith("story.")));
  plants = new Map([...h.registry.plants].filter(([id]) => id.startsWith("story.")));
  game = ((await import(pathToFileURL(join(YARD, "packages/content-noir/src/index.ts")).href)) as { noir: Game }).noir;
  realBible = (await bibleOf(YARD, "four-dollars"))!;
  content = (await contentOf(game, "four-dollars", realBible)).story;
});

const onBible = (id: string, story: Story = realBible): Promise<Verdict> => checks.get(id)!.run(game, { ...ctx, story: { bible: story, content: null } } as StoryCtx);
const onContent = (id: string): Promise<Verdict> => checks.get(id)!.run(game, { ...ctx, story: { bible: null, content } } as StoryCtx);
const codes = (v: Verdict): string[] => [...(v.faults ?? []).map((f) => f.path), ...(v.entries ?? []).map((e) => e.path)];

describe("the fifteen story checks, as DESIGN 6.2 classes them", () => {
  it("registers one check a rule, every file found by name", () => {
    expect([...checks.keys()].sort()).toEqual(RULES.map((r) => `story.${r.id}`).sort());
    const files = readdirSync(join(YARD, "harness/checks/story")).filter((f) => f.endsWith(".check.ts"));
    expect(files).toHaveLength(15);
  });

  it("gates the five rules for any story and lists the ten defaults of method", () => {
    const gates = [...checks.values()].filter((c) => c.cls === "gate").map((c) => c.id).sort();
    expect(gates).toEqual(["story.dates-agree", "story.no-text-says-no-effect", "story.one-face-one-person", "story.pieces-read-as-intended", "story.spine-must"]);
    for (const r of RULES) expect(checks.get(`story.${r.id}`)!.cls).toBe(r.kind === "any-story" ? "gate" : "advisory");
    expect(RULES.filter((r) => r.kind === "method").map((r) => r.method).sort()).toEqual(["10", "11", "12", "2", "3", "4", "5", "6", "7", "8"]);
  });

  it("gives every check a plant of its own, and every plant to a check", () => {
    for (const c of checks.values()) expect(c.plants.length).toBeGreaterThan(0);
    expect([...plants.keys()].sort()).toEqual([...checks.values()].flatMap((c) => c.plants).sort());
  });
});

describe("on Her Mark's bible", () => {
  it("passes every gate and every default, but lists the one recurring person STORY.md gives no line", async () => {
    for (const c of checks.values()) {
      const v = await onBible(c.id);
      if (c.id === "story.cast-wants") {
        expect(codes(v)).toEqual(["bible:joe: Whistling Joe Mercer recurs and no line of theirs plays"]);
        continue;
      }
      expect({ id: c.id, state: v.state, faults: codes(v) }).toEqual({ id: c.id, state: "pass", faults: [] });
      expect(v.examined).toBeGreaterThan(0);
    }
  });

  it("prints the counts the ledger's brief rows observe: spine lines an act, cases by slot, kinds of pay", async () => {
    expect((await onBible("story.spine-must")).evidence).toMatch(/act 1: \d+ spine lines/);
    expect((await onBible("story.pieces-read-as-intended")).evidence).toMatch(/act 1: \d+ spine, \d+ pool \(\d+ linked as follow-ups\)/);
    expect((await onBible("story.optional-step-pays")).evidence).toMatch(/pays by kind: .*gold \d/);
  });
});

/** The check that names a plant, the plant's finding it must show, and the source its red is on. */
const PLANTED: readonly (readonly [string, string, RegExp])[] = [
  ["story.pieces-read-as-intended", "story.unintroduced-person", /a1\.shakedown.*person nell before any scene of the run introduces it/],
  ["story.spine-must", "story.reason-off-spine", /hale-floods.*not stated by a scene every run sees; only a2\.rosa states it: shown in its picture or said/],
  ["story.one-face-one-person", "story.painting-two-names", /person\.chairman carries two names: Matt Gorski and the old miner/],
  ["story.no-text-says-no-effect", "story.says-no-effect", /a1\.jungle\/line \d+.*has no effect/],
  ["story.dates-agree", "story.year-disagrees", /puts tom-died in 1923; the chronology has 1921/],
  ["story.turn-on-spine", "story.turn-in-pool", /genre turn .* is not stated by a scene every run sees/],
  ["story.boss-reason-felt", "story.reason-in-fight", /no spine line before .*Ledger Cage says what Silas Fenn did/],
  ["story.villain-graph", "story.boss-untied", /no line every run hears ties Ambrose Hale to Corwin Ashworth/],
  ["story.cast-wants", "story.gone-speaks", /Harlan Dunne speaks in The Civic Improvement Ball, after Sluice Gate Nine/],
  ["story.collectible", "story.kit-overflows", /the finale holds 5 pieces, outside the promised 3 to 4/],
  ["story.turn-teased", "story.turn-sprung", /cobbler's shadow.*before Closing Act 1.*no plain cover story/],
  ["story.seams", "story.fight-after-boss", /Section Four is a forced fight between act 1's boss and the next safe place/],
  ["story.optional-step-pays", "story.step-pays-nothing", /Learn the marks .* pays nothing when it fills/],
  ["story.seams", "story.act-ends-bare", /content:seam 1-2: no closing cutscene caps act 1\ncontent:seam 1-2: no opening cutscene sets up act 2/],
  ["story.optional-step-pays", "story.tip-pays-nothing", /content:rosa_hears_things\/optional: Rosa's tip \(Rosa Hears Things\) pays nothing when it fills/],
  ["story.hook-object", "story.hook-coincidence", /names the hook in Rosa Hears Things, which does not carry Ida's carbon/],
  ["story.refrains", "story.refrain-twice", /ida says "bring my dot home" in 2 scenes/],
];

describe("each check fails its plant", () => {
  it.each(PLANTED)("%s fails %s", async (checkId, plantId, finding) => {
    const check = checks.get(checkId)!;
    expect(check.plants).toContain(plantId);
    const made = await plants.get(plantId)!.make(game, ctx);
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect([...(v.faults ?? []).map((f) => `${f.path} ${f.message}`), ...(v.entries ?? []).map((e) => e.path)].join("\n")).toMatch(finding);
  });

  it("names the BUILD.md plants: an unintroduced person, a painting with two names, a string that says no effect", () => {
    expect(plants.get("story.unintroduced-person")!.what).toMatch(/names Nell Pacek, whom the spine introduces only in Act 2/);
    expect(plants.get("story.painting-two-names")!.what).toMatch(/shown as "the old miner"/);
    expect(plants.get("story.says-no-effect")!.what).toMatch(/says it has no effect/);
  });
});

describe("a default the bible drops", () => {
  it("is not judged, and is listed as a departure when a kept row of this game holds its check", async () => {
    const dropped: Story = { ...realBible, method: { ...realBible.method, "8": { taken: false, because: "a test drops the cutscenes" } }, seams: [] };
    const v = await onBible("story.seams", dropped);
    expect(v.evidence).toMatch(/default 8 is dropped in the bible: a test drops the cutscenes/);
    expect(codes(v)).toEqual([expect.stringMatching(/drops default 8 .* against kept row B5\.14-seams: log it in "Decided in your seat" and build both variants/)]);
  });

  it("cannot be a gate: the bible's method has no slot for the five rules for any story", () => {
    expect(Object.keys(bible.method).sort()).toEqual(["10", "11", "12", "2", "3", "4", "5", "6", "7", "8"]);
  });
});

describe("on the trunk's content, which still holds the story before the rewrite", () => {
  it("rule 9 names the woman the owner saw as three people: Dot, on two figures", async () => {
    const v = await onContent("story.one-face-one-person");
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).map((f) => f.message)).toContain("Dot Pruitt keeps 2 looks as a bystander: person.dot, person.dot_league");
  });

  it("rule 9 names the names on another kind's painting that the story audit found", async () => {
    const msgs = ((await onContent("story.one-face-one-person")).faults ?? []).map((f) => f.message).join("\n");
    expect(msgs).toMatch(/char\.pickpocket\.idle carries two names: pickpocket and .*Stanley Kowalczyk/);
    expect(msgs).toMatch(/char\.mack\.idle carries two names: mack and Leon Hatch \(night_court\)/);
    expect(msgs).toMatch(/char\.sandhog\.idle carries two names: sandhog and the shift boss/);
  });

  // Her Mark stage 4, wave a (R7 with K6, 2026-12-09) took the optional step's "The case never needs it." out of
  // band.ts, the one finding this rule had on the first game; the planted fixture above still proves the rule fails.
  it("rule 10 finds no text on the first game that says a thing has no effect", async () => {
    const v = await onContent("story.no-text-says-no-effect");
    expect(v.state).toBe("pass");
    expect(v.faults ?? []).toEqual([]);
  });

  // Her Mark 4a (2026-12-09) built each act's closing and opening cutscenes and a day-1 office in Acts 2 and 3 with the
  // cold open its one pin, and two tips that pay; the content reader saw none of them and listed 8 seam findings and 2
  // steps that pay nothing that were not so (HI-A). The plants story.act-ends-bare and story.tip-pays-nothing hold the
  // rules on this content.
  it("default 8 reads the cutscenes and the day-1 office, and finds the seams whole; default 10 lists the steps that pay nothing", async () => {
    const seams = await onContent("story.seams");
    expect([seams.state, codes(seams)]).toEqual(["pass", []]);
    expect(seams.evidence).toMatch(/seam 1-2: boss-close > rewards > closing > heal \d+%\/\d+% of missing HP > act-card > opening > safe > case/);
    // The joined content (2026-12-07): the retune made Act 1's optional steps pay (Learn the marks gives a card and sets
    // tuesday_taught, gameplay-client-asks.md), so what is left is Acts 2 and 3's.
    const pays = codes(await onContent("story.optional-step-pays")).join("\n");
    expect(pays).toMatch(/The lamp on the floor .* pays nothing when it fills; it only sets lapel_lamp/);
    expect(pays).not.toMatch(/Learn the marks|Rosa's tip|The night wire/);
  });

  it("does not judge what the content does not carry", async () => {
    for (const id of ["story.spine-must", "story.villain-graph", "story.cast-wants", "story.collectible", "story.hook-object"]) {
      const v = await onContent(id);
      expect({ id, state: v.state }).toEqual({ id, state: "undecided" });
      expect(v.evidence).toMatch(/content: not read: four-dollars's content.* carries no /);
    }
  });
});

describe.skipIf(process.env["YARD_ART_RUNS"] === undefined)("the likeness list, with the first game's pictures", () => {
  it("hands a reader the pairs that put Dot's figures beside other women", async () => {
    const v = await checks.get("story.one-face-one-person")!.run(game, ctx);
    const listed = (v.entries ?? []).map((e) => e.path).join("\n");
    expect(listed).toMatch(/likeness, for a reader: .*Lottie Brandt.* ~ person\/dot \(Dot Pruitt\)/);
    expect(listed).toMatch(/person\/dot_league \(Dot Pruitt\)/);
    // With the pictures on disk, a key whose own picture is missing is read on the one the client falls back to.
    expect((v.faults ?? []).map((f) => f.message).join("\n")).toMatch(/char\.pickpocket\.idle carries two names: pickpocket and The Runner/);
  });
});

// T1-story-table (HA, 2026-12-08): a table in run.ts named two games, so the second game's gates read no telling and
// scanned no word a player reads. Each game's places come from its manifest now.
describe("where a game keeps its telling and the words a player reads, from its manifest", () => {
  it("reads the first game's as the table had them: its pack's story export, the text game, the client and the wiki", () => {
    const p = placesOf("four-dollars")!;
    expect(p.telling).toEqual({ module: join(YARD, "packages/content-noir/src/index.ts"), export: "noirStory" });
    expect([...p.words].sort()).toEqual(["packages/client/src", "packages/protocol/src", "packages/wiki/src"]);
  });

  // On the probe pack, a fixed game: the second game, which this read before, is live and gains its parts as its stages
  // end (ask T6-pinned-tests).
  it("gives a game that names no client, no wiki and no telling the text game's words", async () => {
    expect(placesOf("probe")).toEqual({ telling: null, words: ["packages/protocol/src"] });
    const probe = ((await import(pathToFileURL(join(YARD, "packages/content-probe/src/index.ts")).href)) as { probe1: Game }).probe1;
    const seen = (await contentOf(probe, "probe", await bibleOf(YARD, "probe"))).story;
    // Its content's own strings were read before; the text game's words, which its player reads too, were not.
    expect(seen.strings.filter((x) => x.path.startsWith("packages/protocol/src/")).length).toBeGreaterThan(0);
  });

  // Regression (HB, 2026-12-08): a client the shell draws is a module, and its words were looked for in
  // `<module>/src`, which is no folder, so a game's client words would have gone unread from its slice on.
  it("reads the words of a client the shell draws in its module's folder", () => {
    expect(placesOf("stub")!.words).toEqual(["packages/protocol/src", "harness/scaffold/client"]);
  });

  it("knows no places for a game with no manifest", () => {
    expect(placesOf("no-such-game")).toBeNull();
  });
});

describe("the words a player reads in source files", () => {
  it("takes strings and JSX text and leaves comments out", () => {
    const src = [
      "// a click does nothing here",
      "const tip = `Done: ${reward} The case never needs it.`;",
      "/* no effect at all */ const a = 'Take the case now';",
      "return <p className=\"x\">It does nothing to you</p>;",
      "const f = (a) => a > b ? 1 : 2;",
    ].join("\n");
    expect(literals(src).map((l) => `${l.line}: ${l.text}`)).toEqual([
      "2: Done: ${reward} The case never needs it.",
      "3: Take the case now",
      "4: It does nothing to you",
    ]);
  });
});
