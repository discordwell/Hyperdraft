// The stop page (BUILD.md N5's check, second line): it renders every part of DESIGN 1.3 from a run folder, below a first
// screen for an owner with five minutes (harness unit HU), every part folded shut under a plain heading with its count,
// the marks page first when asked; one self-contained file, light and dark.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { writePage } from "../../cmd/advance.ts";
import { readState, writeState } from "../../run/state.ts";
import { brokenLinks } from "../page.ts";
import { writeStopPage } from "../write.ts";
import { type FixtureRun, HARNESS, furnishStop2, hoursLater, openAt, runAtStop } from "./fixture.ts";

const made: FixtureRun[] = [];
afterEach(() => made.splice(0).forEach((f) => f.remove()));
const at = (n: 1 | 2 | 3, o?: Parameters<typeof runAtStop>[1]) => {
  const f = runAtStop(n, o);
  made.push(f);
  return f;
};

/** The ids of the page's sections, in order. */
const sections = (html: string): string[] => [...html.matchAll(/<section id="([a-z-]+)">/g)].map((m) => m[1]!);
/** The HTML of one section. */
const part = (html: string, id: string): string => {
  const a = html.indexOf(`<section id="${id}">`);
  return a < 0 ? "" : html.slice(a, html.indexOf("</section>", a));
};

describe("the stop page at Act 1", () => {
  it("opens on its first screen, then renders every part of 1.3 in its order, each folded shut under a plain heading with its count", async () => {
    const f = at(2);
    furnishStop2(f);
    const { file } = await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS });
    const html = readFileSync(file, "utf8");
    expect(sections(html)).toEqual(["first", "open", "told", "play", "grade", "changes", "read-as", "decided", "look", "not-measured", "questions", "go-back", "spoilers"]);
    const folds = [...html.matchAll(/<details class="fold"><summary>([^<]+)<\/summary>/g)].map((m) => m[1]!);
    expect(folds.length).toBe(sections(html).length - 1);
    for (const h of folds) expect(h, h).toMatch(/^[A-Z][^.]*: \d+ [a-z]+\.$|^If something built is wrong: you sent the run back \d+ times?\.$/);
    expect(html).not.toMatch(/<details class="fold" open/);

    // Play: what to play first; a link to an address is never written into the page.
    expect(part(html, "play")).toContain('href="builds/abc123/?variant=base"');
    expect(html).not.toContain("javascript:");
    expect(part(html, "play")).toContain("pnpm yard stage-play --game probe --variant bold-1");
    // The grade, and the open bands furthest out first.
    expect(html).toMatch(/<p class="grade-line grade untuned">Grade so far: complete, untuned<\/p>/);
    expect(part(html, "grade")).toContain("the go line was not read in this run");
    expect(part(html, "grade").indexOf("balance.hard-centre")).toBeLessThan(part(html, "grade").indexOf("design.spike"));
    // Changes since the last stop, cuts first; caps; the easing ledger over the whole run.
    const changes = part(html, "changes");
    expect(changes.indexOf("economy.ts#heal")).toBeLessThan(changes.indexOf("boss.ts#hp"));
    expect(changes).not.toContain("old.ts");
    expect(changes).toContain("Caps removed: 1. Caps kept: 1.");
    expect(changes).toContain("a true infinite without it");
    expect(changes).toContain("2 of 4 changes eased the game; 2 hardened it.");
    // Read as: rows made from your words since the last stop, and a reading changed by one word.
    const readAs = part(html, "read-as");
    expect(readAs).toContain("L72-ten");
    expect(readAs).toMatch(/L75<\/code>.*was example, loose, Four Dollars/s);
    expect(readAs).not.toContain("L124");
    // Decided in your seat: since the last stop only.
    expect(part(html, "decided")).toContain("Removed the cap on the smuggler");
    expect(part(html, "decided")).not.toContain("tide fork");
    // Look: pictures embedded, captioned, in look.json's order first.
    const look = part(html, "look");
    expect(look.match(/<img src="data:image\/png;base64,/g)).toHaveLength(2);
    expect(look.indexOf("The map at 1024 by 768")).toBeLessThan(look.indexOf("fight 1440"));
    // Not measured: the proxies, motion and sound, prose-held rows, human runs, first runs.
    const nm = part(html, "not-measured");
    for (const s of ["Motion and sound: not judged.", "held by prose alone", "Human runs: none recorded", "1 stage ran for the first time under the harness: A3", "Not built for phones."]) expect(nm).toContain(s);
    // Questions: each with the default that stands.
    expect(part(html, "questions")).toContain("Default: <b>a relic</b>");
  });

  it("folds every spoiler shut", async () => {
    const f = at(2);
    furnishStop2(f);
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS })).file, "utf8");
    const spoilers = part(html, "spoilers");
    const details = [...spoilers.matchAll(/<details([^>]*)>/g)];
    expect(details).toHaveLength(2);
    for (const d of details) expect(d[1]).not.toMatch(/\bopen\b/);
    expect(spoilers).toContain("Lantern");
    // Nothing of the spoilers leaks above the fold of its section.
    expect(html.slice(0, html.indexOf('<section id="spoilers">'))).not.toContain("Lantern");
  });

  it("is one self-contained file: nothing fetched, every link resolves, light and dark", async () => {
    const f = at(2);
    furnishStop2(f);
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS })).file, "utf8");
    expect(html).not.toMatch(/<script[^>]+src=|<link\b|@import|url\(\s*["']?http/i);
    expect([...html.matchAll(/<img src="([^"]+)"/g)].every((m) => m[1]!.startsWith("data:"))).toBe(true);
    expect(brokenLinks(html)).toEqual([]);
    expect(html).toMatch(/@media \(prefers-color-scheme: dark\)\{:root:not\(\[data-theme="light"\]\)/);
    expect(html).toContain(':root[data-theme="dark"]');
    expect(html).toContain('<button id="theme"');
    expect(html).toMatch(/body\{[^}]*background:var\(--bg\)/);
  });

  it("puts the marks page first when asked, after only the title, the hook and the villain", async () => {
    const f = at(2);
    furnishStop2(f);
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS, marks: true })).file, "utf8");
    // The owner, 2026-12-08 (BRIEF 5.17, LN12): the title and the hook come first on every stop page; then the first
    // screen, and the marks page first of the folds.
    expect(sections(html).slice(0, 2)).toEqual(["first", "marks"]);
    expect(part(html, "marks")).toMatch(/Two readings stand \(\d+\)/);
    expect(part(html, "marks")).toContain('<code>L72</code> <span class="pill loose">example, loose, Four Dollars</span>');
    // Every row of the ledger is on it once.
    // A game's intake adds rows (`yard stage-new`, `yard note apply`), so the count is the ledger's own.
    expect(part(html, "marks").match(/<div class="row">/g)).toHaveLength((JSON.parse(readFileSync(join(HARNESS, "ledger", "rows.json"), "utf8")) as unknown[]).length);
  });

  it("writes the same bytes twice", async () => {
    const f = at(2);
    furnishStop2(f);
    const a = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS })).file, "utf8");
    const b = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS })).file, "utf8");
    expect(b).toBe(a);
  });

  // The integrator's plant (wave 3b): with escaping taken out of the page, every test stayed green. An agent's result
  // is untrusted text, and the page is published.
  it("escapes what an agent wrote", async () => {
    const f = at(2);
    furnishStop2(f);
    writeFileSync(join(f.dir, "results", "A7", "r1", "p0.json"), JSON.stringify({ questions: [{ ask: "Is <script>alert(1)</script> a card?", default: 'a "relic"', why: "x < y & z" }] }));
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS })).file, "utf8");
    expect(html).toContain("Is &lt;script&gt;alert(1)&lt;/script&gt; a card?");
    expect(html).not.toContain("<script>alert(1)");
  });

  it("names a picture over the page's size instead of embedding it", async () => {
    const f = at(2);
    furnishStop2(f);
    const { readStop } = await import("../read.ts");
    const d = await readStop({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS, pictureBudget: 100 });
    expect(d.look.filter((p) => p.uri !== null)).toHaveLength(1);
    expect(d.look.filter((p) => p.uri === null).map((p) => p.file)).toEqual(["fight-1440.png"]);
  });
});

describe("the page as advance writes it (N5's edit to cmd/advance.ts)", () => {
  it("draws from the state advance holds while the page stage runs, on another harness, as waiting for you", async () => {
    const f = at(1);
    const s = (await import("../../run/state.ts")).readState(f.dir);
    // advance writes the page as T8 launches, before the stop is reached, from its own state in memory.
    s.stops["1"] = { reached: null, left: null, visits: 0, page: null };
    s.stages["T8"]!.status = "gating";
    const { row, toyHarness } = await import("../../test/toy.ts");
    const toy = toyHarness([row("D1")]);
    try {
      const w = await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(9), state: s, harness: toy.dir });
      expect(w.page).toBe("stops/1/index.html");
      const html = readFileSync(w.file, "utf8");
      expect(html).toContain("waiting for you");
      expect(w.unread).toEqual([]);
    } finally {
      toy.remove();
    }
  });
});

describe("the stop page at the theme and at the end", () => {
  it("at the theme: no grade and no change list; at most five questions, the rest decided in your seat", async () => {
    const f = at(1);
    const qs = Array.from({ length: 7 }, (_, i) => ({ ask: `Question ${i + 1}?`, default: `default ${i + 1}` }));
    const { mkdirSync } = await import("node:fs");
    mkdirSync(join(f.dir, "stops", "1"), { recursive: true });
    writeFileSync(join(f.dir, "stops", "1", "questions.json"), JSON.stringify(qs));
    const w = await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS });
    const html = readFileSync(w.file, "utf8");
    expect(sections(html)).toEqual(["first", "one-page", "told", "screens", "play", "decided", "not-measured", "questions", "go-back"]);
    expect(w.questions.map((q) => q.id)).toEqual(["Q1", "Q2", "Q3", "Q4", "Q5"]);
    expect(part(html, "decided")).toContain("Question 6? Taken: default 6.");
    // The first screen: what is his to decide, each with what stands if he says nothing.
    expect(part(html, "first")).toContain("Question 1? If you say nothing: default 1.");
    // Regression (the second game's slice, 2026-12-09): the page named `pnpm yard stage-play --game <id> --variant base`, a
    // command that did not exist, under a variant the game did not have. Every yard command the page names exists, and
    // the slice is the game's own default; with no play copy recorded, the command builds it.
    const commands = [...`${part(html, "first")}${part(html, "play")}`.matchAll(/pnpm yard ([a-z][a-z0-9-]*)[^<]*/g)];
    expect(commands.length).toBeGreaterThan(0);
    for (const c of commands) expect(existsSync(join(HARNESS, "cmd", `${c[1]}.ts`)), c[0]).toBe(true);
    expect(part(html, "first")).toContain(`pnpm yard stage-play --game ${f.game} --build<`);
  });

  // The third game's licence notice (T1-notice, 2026-12-10): research filed "the choice is the owner's: carry it to stop
  // 1" as an ask to the harness, and the page read no ask, so it reached nobody. An ask readdressed to the owner is a
  // question, first, with its default; one still addressed to a lane or the harness is not the owner's and is not asked.
  it("asks the owner each open ask addressed to the owner, first and with its default, and no other ask", async () => {
    const f = at(1);
    const asks = [
      { id: "T1-notice", from: "words", to: "harness", what: "The repository has no licence notice for the SCP-derived text and pictures. Which version, and where does the notice go?", path: "docs/yard/x/research/licence.md", status: "open" },
      { id: "T1-credits", from: "words", to: "graphics", what: "Credit each entry in the Credits drawer.", status: "open" },
      { id: "T1-old", from: "words", to: "owner", what: "An old choice, answered.", status: "closed", by: "the owner", how: "said so" },
    ];
    writeFileSync(join(f.dir, "asks.jsonl"), `${asks.map((a) => JSON.stringify(a)).join("\n")}\n`);
    mkdirSync(join(f.dir, "stops", "1"), { recursive: true });
    writeFileSync(join(f.dir, "stops", "1", "questions.json"), JSON.stringify(Array.from({ length: 5 }, (_, i) => ({ ask: `Question ${i + 1}?`, default: `default ${i + 1}` }))));
    const before = await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS });
    expect(before.questions.map((q) => q.ask)).toEqual(["Question 1?", "Question 2?", "Question 3?", "Question 4?", "Question 5?"]);
    const { toOwner } = await import("../../cmd/ask.ts");
    toOwner(f.dir, "T1-notice", hoursLater(11), "the notice waits: the game's SCP-derived files keep the licence's line in their own folders until you choose");
    const w = await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS });
    expect(w.questions.map((q) => [q.id, q.ask.slice(0, 40)])).toEqual([["Q1", "The repository has no licence notice for"], ["Q2", "Question 1?"], ["Q3", "Question 2?"], ["Q4", "Question 3?"], ["Q5", "Question 4?"]]);
    const html = readFileSync(w.file, "utf8");
    expect(part(html, "questions")).toContain("Default: <b>the notice waits: the game's SCP-derived files keep the licence's line in their own folders until you choose</b>");
    expect(part(html, "questions")).toContain("Ask T1-notice, from words, about docs/yard/x/research/licence.md.");
    expect(part(html, "questions")).not.toContain("Credits drawer");
    expect(part(html, "decided")).toContain("Question 5? Taken: default 5.");
    // The first screen says the question with no id; given plain words, it says those (the HU check's "Not held" 3).
    expect(part(html, "first")).not.toMatch(/licence\.md|T1-notice/);
    expect(() => toOwner(f.dir, "T1-notice", hoursLater(11), undefined, "Choose F1 or F2 in licence.md")).toThrow(/--plain names .*: say the question as you would to the owner/);
    toOwner(f.dir, "T1-notice", hoursLater(11), undefined, "Which licence do you offer the game's SCP text under?");
    const plain = readFileSync((await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS })).file, "utf8");
    expect(part(plain, "first")).toContain("Which licence do you offer the game's SCP text under? If you say nothing: the notice waits");
  });

  it("with no stops, the last page says the run passed without the owner, with the final grade first", async () => {
    const f = at(3, { stops: [] });
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 3, now: hoursLater(31), harness: HARNESS })).file, "utf8");
    expect(html).toMatch(/<p class="grade-line grade untuned">Grade: complete, untuned<\/p>/);
    expect(html).toContain("passed without you");
    expect(sections(html)).not.toContain("questions");
  });

  // Regression (the second game's slice, 2026-12-09): stops 2 and 3 named `--variant base` and `--variant bold-1`, which a
  // game names as it likes. They name the game as tuned, and each other variant its pack lists, by its own name.
  it("names the game as tuned and each of its other variants by the names its pack gives them", async () => {
    const f = at(2);
    writeFileSync(join(f.root, "pack.mjs"), `export const g = { tunings: { list: [{ name: "as-made", title: "As made", about: "The game as tuned." }, { name: "a-step-up", title: "A step up", about: "One step bolder." }] } };\n`);
    const manifest = { ...readManifest("probe"), root: f.root, pack: { module: "pack.mjs", export: "g" } };
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS, manifest })).file, "utf8");
    const play = part(html, "play");
    expect(part(html, "first")).toContain(`pnpm yard stage-play --game ${f.game} --build<`);
    expect(play).toContain(`pnpm yard stage-play --game ${f.game} --variant a-step-up<`);
    expect(play).toContain("A step up");
    expect(play).not.toContain("--variant as-made");
    expect(play).not.toMatch(/--variant (base|bold-1)\b/);
  });

  // The cold read's list at the slice (BRIEF 5.21) is shown at the stop: the page drew its count alone, "T7 advisory:
  // words.cold-read-list (2)", and the lines it lists were only in the verdict file.
  it("shows an advisory list's lines, on the stop page and the runner's page, from the stage's verdict file", async () => {
    const f = at(1);
    const s = readState(f.dir);
    s.found.push(openAt("T7", "list", "t.cold-list", "2 listed: title, the button: Begin the night (and 1 more)", 2));
    writeState(f.dir, s);
    mkdirSync(join(f.dir, "verdicts"), { recursive: true });
    const lines = ["title, the button: Begin the night", "fight, a hover: play Strike #2 -> Dummy 1"];
    writeFileSync(join(f.dir, "verdicts", "T7.json"), JSON.stringify({ game: f.game, ran: { stage: "T7" }, at: hoursLater(9), classes: { "t.cold-list": "advisory" }, verdicts: [{ check: "t.cold-list", state: "pass", examined: 2, entries: lines.map((path) => ({ path })), evidence: "" }], refused: [], sides: {} }));
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS })).file, "utf8");
    const listed = part(html, "listed");
    expect(listed).toContain("t.cold-list");
    for (const l of lines) expect(listed).toContain(l.replace(/>/g, "&gt;"));
    const runner = readFileSync(join(f.dir, writePage(f.dir, readState(f.dir), 1)), "utf8");
    expect(runner).toMatch(/- list, t\.cold-list: 2 listed: .*\n  - title, the button: Begin the night\n  - fight, a hover: play Strike #2 -> Dummy 1\n/);
  });

  it("draws a run folder with nothing furnished, and says what was not read", async () => {
    const f = at(2);
    writeFileSync(join(f.dir, "changes.tsv"), "");
    const w = await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: join(f.root, "no-harness") });
    const html = readFileSync(w.file, "utf8");
    expect(sections(html)).toEqual(["first", "told", "grade", "not-measured", "go-back"]);
    expect(part(html, "first")).toContain("No play copy is recorded, so this builds the game where you run it.");
    expect(w.unread.join(" ")).toMatch(/registry did not open/);
  });
});
