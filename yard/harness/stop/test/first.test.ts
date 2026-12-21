// A stop page's first screen (harness unit HU, 2026-12-11): what an owner with five minutes needs, in its order, held to
// a screen's budget of words, every open item in plain words with no id. Regression: the second game's first stop
// opened on its story, twenty composed style screens and 170 lines, and listed what was open as check ids and ask ids.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { LIMITS } from "../../targets.ts";
import { ASKED_BELOW, idsIn, plainOf, plainQuestion, PLAIN } from "../first.ts";
import { firstScreenWords } from "../page.ts";
import { writeStopPage } from "../write.ts";
import { readState, writeState } from "../../run/state.ts";
import { appendJournal } from "../../run/journal.ts";
import { copyFolderName, copyRecordPath, pickFrames } from "../../run/play-copy.ts";
import { run as git } from "../../test/stage/scratch.ts";
import { type FixtureRun, HARNESS, PNG, hoursLater, openAt, runAtStop } from "./fixture.ts";

const made: FixtureRun[] = [];
afterEach(() => made.splice(0).forEach((f) => f.remove()));
const at = (n: 1 | 2 | 3) => {
  const f = runAtStop(n);
  made.push(f);
  return f;
};
const sections = (html: string): string[] => [...html.matchAll(/<section id="([a-z-]+)">/g)].map((m) => m[1]!);
const part = (html: string, id: string): string => {
  const a = html.indexOf(`<section id="${id}">`);
  return a < 0 ? "" : html.slice(a, html.indexOf("</section>", a));
};
const textOf = (html: string): string => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

// The second game's open items as its first stop held them (runs/delve/state.json, T5's and T7's listed defects, the
// trunk at d3255c9a5), word for word.
const DELVE = [
  "Temper breaks the game from one forged edge with no plan (looker-first-timer F1): the Bear and the Great Tor fell to one Mattock; the gate reads cards at the starter's tier and cannot see it (waits on ask T5-strength-tier, T5-smith-forge)",
  "The played game has no first morning, so every whole-run measure holds a road's card that play deals only as a reward (r9's open item 3) (waits on ask T5-first-morning)",
  "The run page shows only the next row, so no route through an act can be planned (LN22, L20, B5.27-run-page); screen.map-shows-ahead and screen.scene-shown pass on examined 0 (waits on ask T7-map-ahead, T7-map-gate-zero)",
  "An act's end has no picture or scene: the reward says 'Act one is over.' and the next act's card lies over its first fight (LN47, B5.14-scene-shown) (waits on ask T7-act-seam)",
  "With Names on, False Dawn's five marks' names need more lines than a hand card holds at 1024x768 and 1280x720; its last line ('Hit 10') is cut. The shell's fit finds no more room (it fit on the reward and from 1440 up) (waits on ask T7-names-fit-room, T7-names-width)",
  "The shell's own controls (NEW RUN, SETTINGS, BACK, START, SKIP, the intro's CONTINUE, a drawer's close) have no tooltip (waits on ask T7-tip-shell-more, T7-tip-every-control)",
  "The input loop's play.spec 'a figure flashes when hit' fails, as in the base at r9 and r10 (waits on ask T7-flash-turn)",
  "The cold read seats one reader of the two it needs, so it asks no line and words.cold-read-list reads examined 0 (waits on ask T7-cold-read-seat-2)",
  "page.look-alike (advisory) reads 46 look-alike pairs: every card's words open 'Width N.' (waits on ask T7-width-opening)",
];

describe("plain words", () => {
  it("says each of the second game's open items by its first sentence, with no id, or not at all", () => {
    expect(DELVE.map(plainOf)).toEqual([
      "Temper breaks the game from one forged edge with no plan: the Bear and the Great Tor fell to one Mattock.",
      "The played game has no first morning, so every whole-run measure holds a road's card that play deals only as a reward.",
      "The run page shows only the next row, so no route through an act can be planned.",
      "An act's end has no picture or scene: the reward says 'Act one is over.' and the next act's card lies over its first fight.",
      "With Names on, False Dawn's five marks' names need more lines than a hand card holds at 1024x768 and 1280x720.",
      "The shell's own controls have no tooltip.",
      null,
      null,
      null,
    ]);
    for (const p of DELVE.map(plainOf)) if (p !== null) for (const x of PLAIN.ids) expect(x.re.test(p), `${x.what}: ${p}`).toBe(false);
  });

  it("drops where a finding came from when it is said first", () => {
    expect(plainOf("S21 (looker-screen): a fight can go on for ever with no control that ends it (stays-arm burst loop). Not taken (LN42).")).toBe("A fight can go on for ever with no control that ends it.");
    expect(plainOf("Looker-rules finding 4: a card that draws leads the reference player into a burst.")).toBe("A card that draws leads the reference player into a burst.");
  });

  // The HU check: the second game's first stop, read after its G1, put "Promise 34 as worded fails for the cairn road and
  // the mason" fifth on its first screen. "Promise 34" is the plan's own numbering, which the owner cannot read cold.
  it("folds an item that names a workshop thing by its number, and keeps a game's own numbered words", () => {
    expect(plainOf("T5 defect: Promise 34 as worded (rewards other than copies of the road's own kind) fails for the cairn road and the mason: the seed alone wins 0% (looker-rules R2)")).toBeNull();
    expect(plainOf("The midpoint is forced by rule 120 on day 5.")).toBeNull();
    expect(plainOf("Lake Eel 1 hits for 6 on day 3 of act 2.")).toBe("Lake Eel 1 hits for 6 on day 3 of act 2.");
  });
});

/** Seven long open items at T7, each with its worst in the round's result, and a round of the slice. */
function furnishOpen(f: FixtureRun): void {
  const s = readState(f.dir);
  const items = Array.from({ length: 7 }, (_, i) => ({ what: `The ${["first", "second", "third", "fourth", "fifth", "sixth", "seventh"][i]} thing a player meets is wrong in a way that takes a long sentence of plain words to say, with every word of it a word a person would say aloud to another`, worst: 7 - i > 4 ? 3 : 1, ask: [], band: "" }));
  s.found.push(...items.map((x) => openAt("T7", "defect", "defect", x.what, x.worst)), openAt("T7", "rule", "page.look-alike", "page.look-alike reads 46 pairs (waits on ask T7-width-opening)", 46));
  writeState(f.dir, s);
  mkdirSync(join(f.dir, "results", "T7", "r2"), { recursive: true });
  writeFileSync(join(f.dir, "results", "T7", "r2", "p0.json"), JSON.stringify({ open: items }));
  appendJournal(f.dir, [
    { at: hoursLater(9), key: "result|T7|r2|p0", event: "result", stage: "T7", round: 2, part: 0, result: "results/T7/r2/p0.json" },
    { at: hoursLater(9), key: "round|T7|r2", event: "round", stage: "T7", round: 2, role: "look-fix", why: "defects" },
    { at: hoursLater(10), key: "merge|T7|r2", event: "merge", stage: "T7", round: 2, commit: "c", outcome: "listed" },
  ]);
}

describe("the first screen", () => {
  it("opens the page: how to play it with its address, what changed, the worst still open in plain words, what is his to decide", async () => {
    const f = at(1);
    furnishOpen(f);
    mkdirSync(join(f.dir, "stops", "1"), { recursive: true });
    writeFileSync(join(f.dir, "stops", "1", "questions.json"), JSON.stringify([{ ask: "Keep the lamp lit at night?", default: "yes" }]));
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS })).file, "utf8");
    expect(sections(html)[0]).toBe("first");
    const first = part(html, "first");
    const order = ["Play it", "What changed", "Worst still open", "Yours to decide"].map((h) => first.indexOf(`<h2>${h}</h2>`));
    expect(order.every((x) => x >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(first).toContain("http://127.0.0.1:4840/");
    expect(first).toContain("Keep the lamp lit at night? If you say nothing: yes.");
    expect(first).toContain("Since the run began, the slice was done for the first time.");
    // The worst first, never more than five, and no id on the first screen: the one not plain is folded with its ids.
    const worst = [...first.matchAll(/<ol class="plain">([\s\S]*?)<\/ol>/g)][0]![1]!;
    const said = [...worst.matchAll(/<li>([^<]*)<\/li>/g)].map((m) => m[1]!);
    expect(said.length).toBeGreaterThan(0);
    expect(said.length).toBeLessThanOrEqual(5);
    expect(said[0]).toMatch(/^The first thing/);
    expect(textOf(first)).not.toMatch(/page\.look-alike|T7-width-opening|\bT7\b/);
    expect(part(html, "open")).toContain("page.look-alike reads 46 pairs (waits on ask T7-width-opening)");
    // Held to the screen's budget: what does not fit is folded below, never cut short.
    expect(firstScreenWords(html)).toBeLessThanOrEqual(LIMITS["stop.first-screen-words"].value);
    for (const l of said) expect(l).toMatch(/aloud to another\.$/);
  });

  it("shows the game's own pictures from the stop's play copy, at one size, and the command that serves it", async () => {
    const f = at(1);
    git(f.root, ["init", "-q", join(f.root, "repo")]);
    const repo = join(f.root, "repo");
    const folder = copyFolderName(f.game, 1);
    const out = join(repo, ".git", "yard", folder);
    mkdirSync(join(out, "frames"), { recursive: true });
    const captions = ["The opening", "A fight", "A reward"];
    captions.forEach((_, i) => writeFileSync(join(out, "frames", `${i + 1}.png`), PNG));
    writeFileSync(join(out, "frames", "frames.json"), JSON.stringify(captions.map((caption, i) => ({ file: `frames/${i + 1}.png`, caption }))));
    mkdirSync(join(f.dir, "stops", "1"), { recursive: true });
    writeFileSync(copyRecordPath(f.dir, 1), JSON.stringify({ game: f.game, stop: 1, stage: "T7", commit: "0123456789abcdef0123456789abcdef01234567", lane: "graphics", built: hoursLater(10), folder, bytes: 1, imports: [] }));
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS, repo })).file, "utf8");
    const first = part(html, "first");
    expect(first).toContain(`<code>pnpm yard play --game ${f.game}</code>`);
    expect(first).toContain("Built from the slice as it passed on");
    expect([...first.matchAll(/<figure><img src="data:image\/png;base64,[^"]+" alt="([^"]+)"/g)].map((m) => m[1])).toEqual(captions);
  });
});

describe("the pictures a play copy carries", () => {
  it("takes one clean frame of each kind at one size, in the order a run meets them", () => {
    const shots = [
      { frame: "title", size: "1440x900", file: "shots/title.png" },
      { frame: "fight", size: "1440x900", file: "shots/fight.png" },
      { frame: "fight", size: "1024x768", file: "shots/fight-small.png" },
      { frame: "fight-aim", size: "1440x900", file: "shots/aim.png" },
      { frame: "intro", size: "1440x900", file: "shots/intro.png", problems: ["page: threw"] },
      { frame: "intro-2", size: "1440x900", file: "shots/intro-2.png" },
      { frame: "run", size: "1440x900", file: "shots/run.png" },
      { frame: "hall", size: "1440x900", file: "shots/hall.png" },
    ];
    const frames = [
      { id: "title", tags: [] },
      { id: "fight", tags: ["page:fight", "case:c1", "act:1"] },
      { id: "fight-aim", tags: ["page:fight", "case:c1", "act:1", "aim:4"] },
      { id: "intro", tags: ["page:fight", "intro"] },
      { id: "intro-2", tags: ["page:fight", "intro"] },
      { id: "run", tags: ["page:run"] },
      { id: "hall", tags: ["page:fight", "case:c9", "act:3"] },
    ];
    expect(pickFrames(shots, frames)).toEqual([
      { frame: "intro-2", file: "shots/intro-2.png", caption: "The opening" },
      { frame: "fight", file: "shots/fight.png", caption: "A fight" },
      { frame: "run", file: "shots/run.png", caption: "The way on" },
      { frame: "hall", file: "shots/hall.png", caption: "Later in the run" },
    ]);
  });
});

// The HU check's "Not held" 3 (2026-12-11): the third game's licence question reached the first screen with
// "licence.md section 4" and "(forks F1, F2)" in it. A question is never dropped from the screen: it is said in its
// writer's plain words when given, else by the rule, its clauses that name an id left to the fold where it stands whole.
describe("a question to the owner, on the first screen", () => {
  const NOTICE = "The repository has no licence. probe's SCP-derived text and pictures must be offered under CC BY-SA 3.0 or a later version with the same elements; licence.md section 4 says what a notice must cover and where it could go (probe's folders, a root notice, the Credits drawer and the wiki), and section 2 why 3.0 or 4.0 (forks F1, F2). The choice is the owner's: carry it to stop 1.";

  it("is said with no id by the rule when its writer gave no plain words", () => {
    const said = plainQuestion(NOTICE);
    expect(said).toBe("The repository has no licence. probe's SCP-derived text and pictures must be offered under CC BY-SA 3.0 or a later version with the same elements. The choice is the owner's: carry it to stop 1.");
    expect(idsIn(said)).toEqual([]);
    expect(idsIn(NOTICE)).toContain("a check's or a file's dotted name (screen.harder-way, play.spec)");
  });

  it("is said in its writer's plain words, unless they name an id", () => {
    const plain = "Which licence do you offer this game's SCP text and pictures under, CC BY-SA 3.0 or 4.0?";
    expect(plainQuestion(NOTICE, plain)).toBe(plain);
    expect(plainQuestion(NOTICE, "Pick F1 or F2 in licence.md")).toBe(plainQuestion(NOTICE));
    expect(plainQuestion("Settle LN170 in docs/yard/probe/x.md (T3).")).toBe(ASKED_BELOW);
  });
});

// LN135 (2026-12-12): "Okay so Block World, fun actually." No check reads fun: the stops after it ask him whether it
// still is, with "it still is" as the default, its row bound to the stop's questions.
describe("a verdict of the owner's that a stop holds", () => {
  it("is asked again at each stop after he said it, in plain words with its default", async () => {
    const { parseRows } = await import("../../ledger/schema.ts");
    const { verdictQuestions } = await import("../read.ts");
    const rows = parseRows(JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "ledger", "rows.json"), "utf8"))).rows;
    const row = rows.find((r) => r.id === "LN135")!;
    expect(row.holder).toEqual({ kind: "stop", part: "Questions" });
    const game = row.scope.replace(/^game:/, "");
    const asked = verdictQuestions(rows, game, "2026-12-20T00:00:00.000Z");
    const q = asked.find((x) => x.from === "row LN135")!;
    expect([q.plain, q.default]).toEqual(["On 12 December you said: “Okay so Block World, fun actually.” Is it still so?", "it still is"]);
    expect(plainQuestion(q.ask, q.plain)).toBe(q.plain);
    expect(verdictQuestions(rows, "probe", "2026-12-20T00:00:00.000Z").some((x) => x.from === "row LN135")).toBe(false);
    expect(verdictQuestions(rows, game, "2026-12-11T00:00:00.000Z").some((x) => x.from === "row LN135")).toBe(false);
  });
});
