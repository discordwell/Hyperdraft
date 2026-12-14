// The story checks (BUILD.md D2): the fifteen registered with the class DESIGN 6.2 gives them; each passes Her Mark's
// bible (the first game's third story, story-v3, in the words build's lines) and fails its plant; on the game's content
// they find what the owner found and what the words build's telling holds.

import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { RULES, linesOf } from "../../../../packages/lint/src/story/index.ts";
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

/**
 * What the defaults list on the bible as the words build tells it (BUILD-WORDS W12, 2026-12-10), each a true reading the
 * story's owner decides: Joe, whom STORY.md gives no line; the cobbler, whom the lead cards bring back in every act and
 * the bible gives no want; Act 2's hints, no more than Act 1's since Rosa's tell lost its simile; the seams, which no
 * office opens since WORDS rule 8 (W3), so the Ball is a fight after Act 2's boss; and the road kid's "Old Tuesday sent
 * me.", the joint of every card he brings.
 */
const BIBLE_LISTS: Readonly<Record<string, readonly string[]>> = {
  "story.cast-wants": ["bible:joe: Whistling Joe Mercer recurs and no line of theirs plays", "bible:feld: Feld the cobbler recurs in acts 1, 2, 3 and has no want"],
  "story.turn-teased": ["bible:act 2: act 2 holds 10 hints against act 1's 10; the count should rise act by act"],
  "story.seams": ["bible:seam 1-2: act 2 starts with no safe place before its first case", "bible:seam 2-3: act 3 starts with no safe place before its first case", "bible:a3.ball: The Civic Improvement Ball is a forced fight between act 2's boss and the next safe place"],
  "story.refrains": [`bible:road_kid: old tuesday sent me: road_kid says "old tuesday sent me" in 2 scenes: a1.water-tower, a1.day9`],
};

describe("on Her Mark's bible", () => {
  it("passes every gate, and the defaults list only what the words build's story holds", async () => {
    for (const c of checks.values()) {
      const v = await onBible(c.id);
      expect(v.examined).toBeGreaterThan(0);
      const lists = BIBLE_LISTS[c.id];
      if (lists !== undefined) {
        expect({ id: c.id, cls: c.cls, listed: codes(v) }).toEqual({ id: c.id, cls: "advisory", listed: lists });
        continue;
      }
      expect({ id: c.id, state: v.state, faults: codes(v) }).toEqual({ id: c.id, state: "pass", faults: [] });
    }
  });

  // W12: the bible's lines are the words table's, each beside the face that says it, and "carbon" is in none of them.
  it("says the table's lines, by the speakers the game shows, and names Ida's paper", () => {
    const lines = realBible.scenes.flatMap((s) => linesOf(s));
    expect(lines.filter((l) => /carbon/i.test(l.text))).toEqual([]);
    const intro = realBible.scenes.find((s) => s.key === "a1.intro")!;
    expect(intro.lines!.map((l) => l.by)).toEqual(["ida", "ida", "ida", "augie"]);
    expect(realBible.objects.find((o) => o.id === "hook")).toMatchObject({ name: "Ida's paper", hook: ["her mark", "Ida's paper"] });
    expect(realBible.limits).toEqual({ cutsceneWords: 31 });
    for (const m of realBible.seams) expect(m.steps.filter((x) => x.kind === "safe" || (x.kind === "act-card" && x.words.includes("·")))).toEqual([]);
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
  ["story.pieces-read-as-intended", "story.away-speaks", /Ida Pruitt speaks in .* while away \(from a1\.call until a1\.close\)/],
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
  ["story.optional-step-pays", "story.step-pays-nothing", /Learn the chalk marks .* pays nothing when it fills/],
  ["story.seams", "story.act-ends-bare", /content:seam 1-2: no closing cutscene caps act 1\ncontent:seam 1-2: no opening cutscene sets up act 2/],
  ["story.optional-step-pays", "story.tip-pays-nothing", /content:rosa_hears_things\/optional: Rosa's tip \(Rosa Hears Things\) pays nothing when it fills/],
  ["story.hook-object", "story.hook-coincidence", /"Rosa keeps a paper on every tab, with her mark on it\." names the hook in Rosa Hears Things, which does not carry Ida's paper/],
  ["story.refrains", "story.refrain-twice", /ida says "will you bring her home" in 2 scenes: a1\.intro, a1\.sorkin/],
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

describe("on the first game's content, as the words build tells it", () => {
  // The words build staged Dot in the Ragman's vault, loft and cage on figures of their own (W13), and Act 2's wave put
  // her at the clerk's table of the Last Rally (C4, 2026-12-10), so she keeps six bystander's figures where the owner
  // saw two as other women (BUILD-WORDS W12, 2026-12-10: listed for the owner). Act 3's wave seats her at the Reading
  // Room's ledgers in place of the old house's League figure (Her Mark 4c, C8, 2026-12-11): the same count.
  it("rule 9 names the woman the owner saw as three people: Dot, on six figures", async () => {
    const v = await onContent("story.one-face-one-person");
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).map((f) => f.message)).toContain("Dot Pruitt keeps 6 looks as a bystander: person.dot, person.dot_vault, person.dot_loft, person.dot_cage, person.dot_clerk, person.dot_ledgers");
  });

  // The table names the steward's Sandhog "the gang boss" (it was "the shift boss", a person's name), so that painting no
  // longer carries a person's name (BUILD-WORDS W12, 2026-12-10).
  it("rule 9 names the names on another kind's painting that the story audit found, and not the sandhog's", async () => {
    const msgs = ((await onContent("story.one-face-one-person")).faults ?? []).map((f) => f.message).join("\n");
    expect(msgs).toMatch(/char\.pickpocket\.idle carries two names: pickpocket and .*Stanley Kowalczyk/);
    expect(msgs).toMatch(/char\.mack\.idle carries two names: mack and Leon Hatch \(night_court\)/);
    expect(msgs).not.toMatch(/char\.sandhog\.idle carries two names/);
  });

  // Her Mark stage 4, wave a (R7 with K6, 2026-12-09) took the optional step's "The case never needs it." out of
  // band.ts, the one finding this rule had on the first game; the planted fixture above still proves the rule fails.
  it("rule 10 finds no text on the first game that says a thing has no effect", async () => {
    const v = await onContent("story.no-text-says-no-effect");
    expect(v.state).toBe("pass");
    expect(v.faults ?? []).toEqual([]);
  });

  // Her Mark 4a (2026-12-09) built each act's closing and opening cutscenes, and two tips that pay; the content reader
  // saw none of them and listed 8 seam findings and 2 steps that pay nothing that were not so (HI-A). The plants
  // story.act-ends-bare and story.tip-pays-nothing hold the rules on this content. Since the words build no office opens
  // an act's day 1 (WORDS rule 8, BUILD-WORDS W3), so default 8 lists the seams with no safe place, and the cold opens
  // after them as fights (BUILD-WORDS W12, 2026-12-10: listed for the owner). Act 2 now opens on Section Four, which has
  // no enemies (Her Mark 4b, C3, 2026-12-10), so Last Call is no longer listed; Act 3's cold open waits on its wave.
  it("default 8 reads the cutscenes and lists the seams no office opens; default 10 lists the steps that pay nothing", async () => {
    const seams = await onContent("story.seams");
    expect([seams.state, codes(seams)]).toEqual([
      "fail",
      [
        "content:seam 1-2: act 2 starts with no safe place before its first case",
        "content:seam 2-3: act 3 starts with no safe place before its first case",
        "content:the_civic_improvement_ball: The Civic Improvement Ball is a forced fight between act 2's boss and the next safe place",
      ],
    ]);
    expect(seams.evidence).toMatch(/seam 1-2: boss-close > rewards > closing > heal \d+%\/\d+% of missing HP > act-card > opening > case/);
    // The joined content (2026-12-07): the retune made Act 1's optional steps pay (Learn the chalk marks gives a card and
    // sets tuesday_taught, gameplay-client-asks.md). Act 2's wave made the pin under the seats pay 10 gold (Her Mark 4b,
    // C4, 2026-12-10). Act 3's wave made Read one more page pay a second card choice and retired Talk Dot down with the
    // old boss (Her Mark 4c, C8 and C10, 2026-12-11), so every optional step pays.
    expect(codes(await onContent("story.optional-step-pays"))).toEqual([]);
  });

  // Regression (BUILD-WORDS W12, 2026-12-10): the words build took the case card away, and the reader still read each
  // case's `opening`, so the suite threw before any check ran. A case is brought in by its lead card, or, where no card
  // brings it, by the line its fight opens on over its name; each is read as the screen shows it.
  it("reads each case's way in from the lead card that brings it, else from its fight's first frame", async () => {
    const pack = (await import(pathToFileURL(join(YARD, "packages/content-noir/src/index.ts")).href)) as Record<string, unknown>;
    const cardWords = pack["cardWords"] as (story: unknown, lead: string, act: number, scene: null) => { corner: string | null; says: readonly string[] };
    const told = pack["noirStory"];
    const leads = game.content.leads as Readonly<Record<string, { readonly title: string; readonly act: number; readonly target: { readonly kind: string; readonly case?: string; readonly routes?: readonly { readonly case: string }[] } }>>;
    const cases = game.content.cases as Readonly<Record<string, { readonly name: string; readonly opening: { readonly says: string } | null }>>;
    const scene = (id: string) => content.scenes.find((s) => s.key === id)!;
    const cardTo = (lead: string) => { const t = leads[lead]!.target; return t.kind === "case" ? [t.case!] : t.routes!.map((r) => r.case); };
    // A card with a speech: its bringer says it (the Jungle: Tuesday at his fire).
    const jungle = Object.keys(leads).find((l) => cardTo(l).includes("the_jungle_under_the_viaduct"))!;
    const w = cardWords(told, jungle, leads[jungle]!.act, null);
    expect(scene("the_jungle_under_the_viaduct").opening).toEqual({ by: w.corner!.replace(/^bust\//, ""), text: w.says.join(" ") });
    // A card whose title says it: the title, as the screen's.
    const packard = Object.keys(leads).find((l) => cardTo(l).includes("the_gray_homburg"))!;
    expect(cardWords(told, packard, 1, null).says).toEqual([]);
    expect(scene("the_gray_homburg").opening).toEqual({ by: "narrator", text: leads[packard]!.title });
    // No card: the line the fight opens on (the landlady in Dot's doorway), or the case's name over its first frame.
    expect(scene("somebodys_been_in_her_room").opening?.text).toBe(cases["somebodys_been_in_her_room"]!.opening!.says);
    expect(cases["the_ashworth_house_bell_candle"]!.opening).toBeNull();
    expect(scene("the_ashworth_house_bell_candle").opening).toEqual({ by: "narrator", text: cases["the_ashworth_house_bell_candle"]!.name });
    // Every case has a way in and a way out, read as the screens tell them.
    expect(codes(await onContent("story.pieces-read-as-intended"))).toEqual([]);
  });

  // The words build gives the road kid "Old Tuesday sent me." before each card he brings (W5): default 12 lists it. A
  // split lead's one card brings two routes, a run follows one, so its speech is no refrain (BUILD-WORDS W12, 2026-12-10).
  it("default 12 lists the road kid's joint on every card he brings, and not a split lead's one card", async () => {
    const listed = codes(await onContent("story.refrains"));
    expect(listed.join("\n")).toMatch(/road_kid says "old tuesday sent me" in 3 scenes/);
    expect(listed.join("\n")).not.toMatch(/^content:bridget/m);
  });

  it("does not judge what the content does not carry", async () => {
    for (const id of ["story.spine-must", "story.villain-graph", "story.cast-wants", "story.collectible", "story.hook-object"]) {
      const v = await onContent(id);
      expect({ id, state: v.state }).toEqual({ id, state: "undecided" });
      expect(v.evidence).toMatch(/content: not read: four-dollars's content.* carries no /);
    }
  });
});

// Regression (Her Mark 4c, 2026-12-11, its notes' "Open"): the reader read each of the last boss's ten forms as a boss
// scene of its own, read beat lines and no step's (three lines a person says as a step fills were unseen by every story
// check), and knew no late case; rule 9 failed two paintings that by ruling carry one man each under two entries, and a
// bible had no way to say so.
describe("the content reader, on the first game as built", () => {
  type Steps = { readonly beats: readonly { readonly steps: readonly { readonly line?: { readonly says: string } }[] }[]; readonly name: string };
  const cases = () => game.content.cases as unknown as Readonly<Record<string, Steps>>;

  it("reads a boss's forms under one name as one scene a run always sees, with every form's lines once", () => {
    const house = content.scenes.filter((s) => s.key.startsWith("the_ashworth_house_"));
    expect(house.map((s) => [s.key, s.slot, s.group])).toEqual([["the_ashworth_house_bell_candle", "boss", undefined]]);
    const forms = Object.entries(cases()).filter(([id]) => id.startsWith("the_ashworth_house_"));
    expect(forms).toHaveLength(10);
    const said = new Set(linesOf(house[0]!).map((l) => l.text));
    for (const [, k] of forms) for (const b of k.beats) for (const x of b.steps) if (x.line !== undefined) expect(said).toContain(x.line.says);
    // Act 1's three bosses are three cases of their own: still a group, a run sees one.
    expect(content.scenes.filter((s) => s.group === "a1.boss").map((s) => s.key).sort()).toEqual(["sorkins_vault", "the_ledger_cage", "the_roofs"]);
  });

  it("reads each step's line as a step fills, and the act's late case in its slot", () => {
    const stepLines = Object.entries(cases()).flatMap(([id, k]) => k.beats.flatMap((b) => b.steps.flatMap((x) => (x.line === undefined ? [] : [[id, x.line.says] as const]))));
    expect(stepLines.length).toBeGreaterThan(0);
    for (const [id, says] of stepLines.filter(([id]) => !id.startsWith("the_ashworth_house_"))) expect(linesOf(content.scenes.find((s) => s.key === id)!).map((l) => l.text), id).toContain(says);
    expect(content.scenes.filter((s) => s.slot === "late").map((s) => [s.key, s.act, s.day])).toEqual([["union_hall_the_last_rally", 2, 11]]);
  });

  it("prints the two paintings the bible rules carry one man each, and fails them without the ruling", async () => {
    const v = await onContent("story.one-face-one-person");
    const msgs = (v.faults ?? []).map((f) => f.message).join("\n");
    expect(msgs).not.toMatch(/char\.butler\.idle carries two names/);
    expect(msgs).not.toMatch(/char\.ashworth\.idle carries two names/);
    expect(v.evidence).toContain("one person, two entries: char.butler.idle: butler and Graves (Her Mark 4c's ruling 11: the butler at the door is Graves)");
    expect(v.evidence).toContain("one person, two entries: char.ashworth.idle: Alderman Ashworth and Ashworth's Reflection (Her Mark 4c's ruling 12");
    const unruled = RULES.find((r) => r.id === "one-face-one-person")!.read({ ...content, onePerson: [] });
    const faults = ("found" in unruled ? unruled.found : []).map((f) => f.message).join("\n");
    expect(faults).toMatch(/char\.butler\.idle carries two names: butler and Graves/);
    expect(faults).toMatch(/char\.ashworth\.idle carries two names: Alderman Ashworth and Ashworth's Reflection/);
  });
});

describe.skipIf(process.env["YARD_ART_RUNS"] === undefined)("the likeness list, with the first game's pictures", () => {
  // The words build's pictures (W13) put Dot's staged figures beside the dot_clerk figure and no longer Lottie's; and the
  // table cut the cast name "The Runner" (W7), the one name this content showed on a picture the client falls back to,
  // so that reading has no example here (BUILD-WORDS W12, 2026-12-10).
  it("hands a reader the pairs that put Dot's figures beside another figure", async () => {
    const v = await checks.get("story.one-face-one-person")!.run(game, ctx);
    const listed = (v.entries ?? []).map((e) => e.path).join("\n");
    expect(listed).toMatch(/likeness, for a reader: person\/dot_clerk ~ person\/dot_loft \(Dot Pruitt\)/);
    expect(listed).toMatch(/person\/dot_league \(Dot Pruitt\)/);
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
