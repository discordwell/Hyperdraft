// The story library on a toy story: which scenes a run sees, and the order rule 1 reads them in.

import { describe, expect, it } from "vitest";
import { dealRun, everyRun, sampleRuns } from "../src/story/runs.ts";
import { paysOf, viewOfGame } from "../src/story/content.ts";
import { ruleById } from "../src/story/index.ts";
import type { Bible, Scene } from "../src/story/types.ts";
import { fromBible } from "../src/story/types.ts";

const scene = (key: string, more: Partial<Scene> = {}): Scene => ({ key, title: key, act: 1, slot: "pool", day: 2, opening: { by: "narrator", text: "in" }, close: { by: "narrator", text: "out" }, ...more });

const toy = (scenes: readonly Scene[]): Bible => ({
  game: "toy",
  spine: { villain: null, bosses: [], must: ["told"], turn: null },
  cast: [{ id: "ann", name: "Ann", role: "ally" }, { id: "bo", name: "Bo", role: "minor" }],
  facts: [{ id: "told", says: "Ann was told." }],
  scenes,
  pictures: [],
  seams: [],
  objects: [],
  collectible: null,
  chronology: null,
  limits: null,
  method: { "2": { taken: true }, "3": { taken: true }, "4": { taken: true }, "5": { taken: true }, "6": { taken: true }, "7": { taken: true }, "8": { taken: true }, "10": { taken: true }, "11": { taken: true }, "12": { taken: true } },
});

describe("which scenes a run sees", () => {
  it("shows one member of a group, and a member that follows a scene only after that scene", () => {
    const s = fromBible(toy([
      scene("open", { slot: "intro", day: 0, meets: [{ person: "ann", by: "narrator" }] }),
      scene("tip", { day: 2 }),
      scene("boss.a", { slot: "boss", day: 12, group: "boss" }),
      scene("boss.b", { slot: "boss", day: 12, group: "boss", follows: "tip" }),
    ]));
    for (const run of sampleRuns(s, 200)) {
      const keys = run.scenes.map((x) => x.key);
      expect(keys.filter((k) => k.startsWith("boss.")).length).toBe(1);
      if (keys.includes("boss.b")) expect(keys.indexOf("tip")).toBeGreaterThanOrEqual(0);
    }
  });

  it("deals the same run from the same seed", () => {
    const s = fromBible(toy([scene("a"), scene("b"), scene("c")]));
    expect(dealRun(s, 42).scenes.map((x) => x.key)).toEqual(dealRun(s, 42).scenes.map((x) => x.key));
  });

  it("counts a fact as seen every run only when every member of a group states it", () => {
    const s = fromBible(toy([scene("a", { slot: "cold-open", day: 1, group: "g", states: ["told"] }), scene("b", { slot: "cold-open", day: 1, group: "g" })]));
    expect(everyRun(s, (x) => (x.states ?? []).includes("told"))).toBe(false);
  });
});

// Ask last-train T2-away-span: Buck is lifted away with the back car in the row-10 scene and back at the boss's close,
// and four pool pieces had him speak; a pool piece's day is only the first row it may stand on, and the sampler took
// the row scene's whole day, so no run dealt a piece on its row after it, as the core plays it.
describe("someone away", () => {
  const away = (more: Partial<Scene> = {}) =>
    fromBible({
      ...toy([
        scene("open", { slot: "intro", day: 0, meets: [{ person: "ann", by: "narrator" }, { person: "bo", by: "narrator" }] }),
        scene("lifted", { slot: "late", day: 10, fight: false, lines: [{ by: "bo", text: "Keep going!" }], ...more }),
        scene("boss", { slot: "boss", day: 11, fight: true }),
        scene("close", { slot: "cutscene", day: 13, lines: [{ by: "bo", text: "I'm back." }] }),
        scene("chat", { day: 10, lines: [{ by: "bo", text: "Fine night for it." }] }),
      ]),
      cast: [{ id: "ann", name: "Ann", role: "ally" }, { id: "bo", name: "Bo", role: "minor", away: [{ from: "lifted", back: "close" }] }],
    });

  it("is dealt a row's stop after that row's scene, as the core plays it, where the scene has no fight", () => {
    const at = (s: ReturnType<typeof away>) => sampleRuns(s, 200).filter((r) => r.scenes.findIndex((x) => x.key === "chat") > r.scenes.findIndex((x) => x.key === "lifted")).length;
    expect(at(away())).toBeGreaterThan(0);
    // A scene that is the day's fight takes the day: nothing is dealt on its row after it.
    expect(at(away({ fight: true }))).toBe(0);
  });

  it("speaking while away fails rule 1, never in the scene that takes them or the one that brings them back", () => {
    const r = ruleById("pieces-read-as-intended").read(away());
    expect(r.read && r.found.map((f) => `${f.code} ${f.path}`)).toEqual(["story.away-speaks chat"]);
    expect(r.read && r.found[0]!.message).toMatch(/^Bo speaks in chat while away \(from lifted until close\), in \d+ of 1000 sampled runs/);
  });
});

describe("rule 1 on a toy story", () => {
  it("finds a pool case that leans on a person only another pool case introduces", () => {
    const s = fromBible(toy([scene("meet-bo", { meets: [{ person: "bo", by: "narrator" }] }), scene("uses-bo", { names: { people: ["bo"] } })]));
    const r = ruleById("pieces-read-as-intended").read(s);
    expect(r.read && r.found.map((f) => `${f.code} ${f.path}`)).toEqual(["story.named-before-introduced uses-bo"]);
  });

  // Wave 3d's plant: a meeting made by someone the run has not met stayed green while rule 1 read only names and
  // speakers.
  it("finds a pool case where someone the run has not met makes an introduction", () => {
    const s = fromBible(toy([scene("meet-bo", { meets: [{ person: "bo", by: "narrator" }] }), scene("bo-brings-ann", { meets: [{ person: "ann", by: "bo" }] })]));
    const r = ruleById("pieces-read-as-intended").read(s);
    expect(r.read && r.found.map((f) => `${f.code} ${f.path} ${f.message}`)).toEqual([expect.stringMatching(/^story\.named-before-introduced bo-brings-ann .*names person bo before any scene of the run introduces it/)]);
  });

  // The Town Clock beside the Pay Wagon (2026-12-24): the Wagon's own fight was read in the runs dealt the Clock too, where nobody has met its Colonel.
  it("reads a boss's fight in the runs dealt him alone", () => {
    const of = [scene("sees-bo", { slot: "cutscene", day: 11, boss: "fight-bo", meets: [{ person: "bo", by: "narrator" }] }), scene("fight-bo", { slot: "boss", day: 12, fight: true, names: { people: ["bo"] } }), scene("fight-cy", { slot: "boss", day: 12, fight: true })];
    const s = fromBible({ ...toy(of), spine: { ...toy(of).spine, bosses: [{ act: 1, boss: "bo", scene: "fight-bo", why: [] }, { act: 1, boss: "cy", scene: "fight-cy", why: [] }] } });
    const r = ruleById("pieces-read-as-intended").read(s);
    expect(r.read && r.found).toEqual([]);
    const fights = sampleRuns(s, 100).map((x) => x.scenes.filter((y) => y.slot === "boss").map((y) => y.key).join());
    expect([...new Set(fights)].sort()).toEqual(["fight-bo", "fight-cy"]);
  });

  // The Hangman Express beside the Riverboat Queen (2026-12-24): what he took was asked of the runs dealt her too.
  it("asks what one of an act's bosses did of the runs dealt him alone", () => {
    const of = [scene("bo-takes", { slot: "late", day: 10, boss: "fight-bo", states: ["harm"] }), scene("fight-bo", { slot: "boss", day: 12, group: "last", names: { people: ["bo"] } }), scene("fight-ann", { slot: "boss", day: 12, group: "last", names: { people: ["ann"] } })];
    const read = (must: readonly string[]) => {
      const t = toy(of);
      const r = ruleById("spine-must").read(fromBible({ ...t, facts: [{ id: "harm", says: "Bo took the calf." }], spine: { ...t.spine, must, bosses: [{ act: 1, boss: "bo", scene: "fight-bo", why: ["harm"] }, { act: 1, boss: "ann", scene: "fight-ann", why: [] }] } }));
      return r.read && r.found.map((f) => `${f.code} ${f.path}`);
    };
    expect(read([])).toEqual([]);
    expect(read(["harm"])).toEqual(["story.must-off-spine spine.must/harm"]);
  });

  it("passes a person the spine introduces before the pool begins", () => {
    const s = fromBible(toy([scene("open", { slot: "intro", day: 0, meets: [{ person: "bo", by: "narrator" }] }), scene("uses-bo", { names: { people: ["bo"] } })]));
    const r = ruleById("pieces-read-as-intended").read(s);
    expect(r.read && r.found).toEqual([]);
  });
});

describe("what an optional step pays", () => {
  it("counts gold, a heal and a card, and a flag only as what it sets", () => {
    expect(paysOf([{ op: "reward", grant: { grant: "gold", amount: 10 } }, { op: "heal", amount: 4 }, { op: "setFlag", flag: "x" }] as never)).toEqual({ pays: [{ kind: "gold", amount: 10 }, { kind: "heal", amount: 4 }], sets: ["x"] });
  });

  // Her Mark 4a (2026-12-09): a tip (rule 187) brings the act's next elite or pays gold, and was read as no pay, so the
  // first game's Rosa's tip and The night wire were listed as paying nothing.
  it("counts a tip as a pay", () => {
    expect(paysOf([{ op: "tip" }] as never)).toEqual({ pays: [{ kind: "tip" }], sets: [] });
    expect(paysOf([{ op: "if", when: [], then: [{ op: "tip" }], else: [] }] as never).pays).toEqual([{ kind: "tip" }]);
  });
});

// Her Mark 4a (2026-12-09): the content's seam was the boss's close, the rewards, the heal and the cold opens, so every
// seam of the first game was reported with no closing, no opening and no safe place, though the content holds its acts'
// cutscenes (rule 186) and its telling the office each act's day 1 opens on.
describe("a built game's seams", () => {
  const line = (says: string) => ({ who: { by: "augie" }, says });
  const act = (n: number, more: Record<string, unknown> = {}) => ({ act: n, name: `Act ${n}`, coldOpens: [`open${n}`], boss: { variants: [], fallback: `boss${n}` }, midpoint: "m", elites: ["e"], pool: [], street: ["s"], ...more });
  const kase = (id: string, n: number, fight: boolean) => ({ id, name: id, act: n, people: [], beats: [], enemies: fight ? [{ enemy: "wolf", cast: null }] : [], waves: [], opening: null, optional: null, followUps: [] });
  const game = (acts: readonly ReturnType<typeof act>[]) =>
    ({
      content: {
        acts,
        cases: Object.fromEntries(acts.flatMap((a) => [[`open${a.act}`, kase(`open${a.act}`, a.act, true)], [`boss${a.act}`, kase(`boss${a.act}`, a.act, true)]])),
        people: {},
        enemies: { wolf: { name: "Wolf" } },
        leads: {},
        economy: { bossHealMissing: { regular: 7500, hard: 5000 } },
      },
    }) as never;
  const seamsOf = (g: never, safe?: Record<number, string>) => {
    const story = viewOfGame(g, { game: "toy", ...(safe === undefined ? {} : { safe }) });
    const r = ruleById("seams").read(story);
    return { steps: story.seams[0]!.steps.map((x) => x.kind), found: r.read ? r.found.map((f) => `${f.code} ${f.path}`) : [] };
  };

  it("reads the act's closing, the card with no line, the next act's opening and the safe place its day 1 opens on", () => {
    const g = game([act(1, { closing: [[{ when: [], panel: "p1", says: [line("It ended.")] }]] }), act(2, { opening: [[{ when: [], panel: "p2", says: line("It starts.") }]] })]);
    const r = seamsOf(g, { 2: "the office" });
    expect(r.steps).toEqual(["boss-close", "rewards", "closing", "heal", "act-card", "opening", "safe", "case"]);
    expect(r.found).toEqual([]);
  });

  it("still finds a seam with none of them, and the fight before the safe place", () => {
    const r = seamsOf(game([act(1), act(2)]));
    expect(r.steps).toEqual(["boss-close", "rewards", "heal", "act-card", "case"]);
    expect(r.found).toEqual(["story.no-closing seam 1-2", "story.no-opening seam 1-2", "story.no-safe-place seam 1-2", "story.fight-after-boss open2"]);
  });
});

// T2-chronology (HA, 2026-12-08): the Bible type allows a story with no chronology, and the dates gate crashed on one
// ("Cannot read properties of null") where it must answer yes or no.
describe("rule 12's facts on a story that keeps no chronology", () => {
  it("reads it without throwing: nothing dated agrees, and a line that dates something is a finding", () => {
    const plain = fromBible(toy([scene("a", { lines: [{ by: "ann", text: "It was cold." }] })]));
    const r = ruleById("dates-agree").read(plain);
    expect(r.read && { found: r.found, examined: r.examined }).toEqual({ found: [], examined: 0 });
    const dated = fromBible(toy([scene("a", { lines: [{ by: "ann", text: "The flood came in '21.", dates: [{ event: "flood", year: 1921 }] }] })]));
    const d = ruleById("dates-agree").read(dated);
    expect(d.read && d.found.map((f) => `${f.code} ${f.path}`)).toEqual(["story.no-chronology a/line 2"]); // line 1 is the opening
  });
});

// HG-C (2026-12-09; docs/yard/harness/WORDS.md rule 6): the seams rule held each line of a cutscene to the story's panel
// count, the twelve-word budget that made the first game's lines telegrams. A cutscene's screens have a budget; its
// sentences have none.
describe("the seams rule and the words", () => {
  const seamed = (closing: string): Bible => ({
    ...toy([
      scene("boss", { slot: "boss", day: 12, fight: true }),
      { key: "close", title: "close", act: 1, slot: "cutscene", day: 13, fight: false, lines: [{ by: "narrator", text: closing }] },
      { key: "open", title: "open", act: 2, slot: "cutscene", day: 0, fight: false, lines: [{ by: "narrator", text: "Morning." }] },
      scene("safe", { act: 2, slot: "office", day: 0.5, fight: false }),
    ]),
    seams: [{ from: 1, to: 2, steps: [{ kind: "boss-close", scene: "boss" }, { kind: "closing", scene: "close" }, { kind: "heal", regular: 1, hard: 1 }, { kind: "opening", scene: "open" }, { kind: "safe", place: "the house" }] }],
    limits: { cutsceneWords: 48 },
  });

  it("holds no line to a count of words, and still holds a cutscene's screens to their budget", () => {
    const long = "She stood at the top of the well with the lamp held out over the dark, and she did not call down to him again.";
    const found = (b: Bible) => {
      const r = ruleById("seams").read(fromBible(b));
      return r.read ? r.found.map((f) => f.code) : [];
    };
    expect(found(seamed(long))).not.toContain("story.panel-long");
    expect(found(seamed(long))).not.toContain("story.cutscene-long");
    expect(found(seamed(`${long} ${long}`))).toContain("story.cutscene-long");
  });
});

