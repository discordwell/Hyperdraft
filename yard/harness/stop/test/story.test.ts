// What a stop page shows first (HA, T2-stop-page; BRIEF 5.17 and LN12, the owner: the story is decided before anything
// is built on it, and the theme stop's page shows the hook, the title and the villain first): the title and the hook
// from the game's manifest under the page's title, and at the theme the villain from its bible; then the first screen
// (harness unit HU), and the story's one page and the picked style's composed screens folded below it. A game without
// one of them says so in its place.

import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { Manifest } from "../../../packages/core/src/manifest.ts";
import { sectionOf, storyHeadOf } from "../story.ts";
import { writeStopPage } from "../write.ts";
import { fixtureCopy, fixtureManifest } from "../../test/fixtures/games.ts";
import { type FixtureRun, HARNESS, PNG, hoursLater, runAtStop } from "./fixture.ts";

const made: FixtureRun[] = [];
const dirs: string[] = [];
afterEach(() => {
  made.splice(0).forEach((f) => f.remove());
  dirs.splice(0).forEach((d) => rmSync(d, { recursive: true, force: true }));
});
const at = (n: 1 | 2 | 3, game: string) => {
  const f = runAtStop(n, { game });
  made.push(f);
  return f;
};
const sections = (html: string): string[] => [...html.matchAll(/<section id="([a-z-]+)">/g)].map((m) => m[1]!);
const part = (html: string, id: string): string => {
  const a = html.indexOf(`<section id="${id}">`);
  return a < 0 ? "" : html.slice(a, html.indexOf("</section>", a));
};
const header = (html: string): string => /<header>([\s\S]*?)<\/header>/.exec(html)?.[1] ?? "";

// On the fixture games (harness/test/fixtures/repo): a test pinned to the live second game broke when its style stage
// ended (ask T6-pinned-tests), so the page is read on a game before its style is picked and on one after it.
describe("a game's theme page", () => {
  it("opens on its title, its hook sentence and its villain, then the first screen, then its one page and its screens", async () => {
    const f = at(1, "lamp");
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS, manifest: fixtureManifest("lamp") })).file, "utf8");
    expect(html).toContain("<h1>The Lamp</h1>");
    expect(sections(html).slice(0, 4)).toEqual(["first", "one-page", "told", "screens"]);
    const story = header(html);
    expect(story).toContain('<p class="hook">A lamp goes out, and you must light it.</p>');
    expect(story).toMatch(/The villain:<\/span> <b>Vera Holt<\/b>\. Wants the dark kept/);
    expect(story).toContain("<q>Let it go out.</q>");
    // The one page is the synthesis's own, read from the game's documents.
    const one = part(html, "one-page");
    expect(one).toContain("<li><b>The hook.</b> A lamp goes out");
    expect(one).toContain("docs/yard/lamp/story/synthesis.md");
    // No style is picked yet: the page says where the screens will come from instead of leaving them out.
    expect(part(html, "screens")).toMatch(/No composed screens yet: yard\/games\/lamp\/game\.json names no picked style/);
  });

  it("shows the picked style's composed screens once its style stage has picked one", async () => {
    const copy = fixtureCopy();
    dirs.push(join(copy.root, ".."));
    const screens = join(copy.root, "art-runs/yard-lamp-lit/style/print/screens");
    mkdirSync(screens, { recursive: true });
    writeFileSync(join(screens, "fight-act1-1440.png"), PNG);
    const f = at(1, "lamp-lit");
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS, manifest: fixtureManifest("lamp-lit", copy.root) })).file, "utf8");
    expect(sections(html).slice(0, 4)).toEqual(["first", "one-page", "told", "screens"]);
    expect(part(html, "screens")).toContain("art-runs/yard-lamp-lit/style/print/screens");
    expect(part(html, "screens")).toContain('<img src="data:image/png;base64,');
    expect(part(html, "screens")).not.toContain("No composed screens");
  });

  it("keeps the title, the hook and the villain first at Act 1's stop, with the grade under the title", async () => {
    const f = at(2, "lamp");
    const html = readFileSync((await writeStopPage({ dir: f.dir, n: 2, now: hoursLater(21), harness: HARNESS, manifest: fixtureManifest("lamp") })).file, "utf8");
    expect(sections(html).slice(0, 2)).toEqual(["first", "told"]);
    expect(header(html)).toContain('<p class="hook">A lamp goes out, and you must light it.</p>');
    expect(html.indexOf("<h1>The Lamp</h1>")).toBeLessThan(html.indexOf("Grade so far:"));
    expect(html.indexOf("Grade so far:")).toBeLessThan(html.indexOf('<section id="first">'));
  });
});

describe("a game that has not settled its story", () => {
  it("says in place that it has no hook and no villain yet, and where each comes from", async () => {
    const f = at(1, "probe");
    const w = await writeStopPage({ dir: f.dir, n: 1, now: hoursLater(11), harness: HARNESS });
    const html = readFileSync(w.file, "utf8");
    expect(html).toContain("<h1>The probe pack: the lab's fixed test game</h1>");
    expect(header(html)).toContain("No hook yet: yard/games/probe/game.json names none (the story stage settles it, beside the title).");
    expect(header(html)).toContain("No villain yet: yard/games/probe/bible/story.ts does not exist (the story stage writes it).");
    expect(part(html, "one-page")).toContain("No one page: yard/games/probe/game.json names no docs folder.");
  });

  it("says so for a game with no manifest", async () => {
    const { head } = await storyHeadOf(null, "nowhere", 1, 1000);
    expect(head.title).toEqual({ missing: "no manifest: yard/games/nowhere/game.json does not exist" });
  });
});

describe("the picked style's composed screens", () => {
  it("are read from the art run's kept style and embedded within the page's budget, before the look", async () => {
    const root = mkdtempSync(join(tmpdir(), "yard-ha-story-"));
    dirs.push(root);
    const screens = join(root, "art-runs/yard-x/style/print/screens");
    mkdirSync(screens, { recursive: true });
    writeFileSync(join(screens, "fight-act1-1440.png"), PNG);
    writeFileSync(join(screens, "home-1024.png"), PNG);
    mkdirSync(join(root, "docs/yard/x/story"), { recursive: true });
    writeFileSync(join(root, "docs/yard/x/story/synthesis.md"), "# X\n\n## On one page\n\n- **The hook.** A lamp goes out.\n  It must be lit.\n\n## 1. More\n\nNot this.\n");
    mkdirSync(join(root, "yard/games/x/bible"), { recursive: true });
    writeFileSync(join(root, "yard/games/x/bible/story.ts"), 'export const story = { spine: { villain: "v" }, cast: [{ id: "v", name: "Vera Holt", want: "the dark kept", voice: ["Let it go out."] }] };\n');
    const m: Manifest = { id: "x", title: "The Lamp", hook: "A lamp goes out, and you must light it.", pack: { module: "m.ts", export: "game" }, docs: "docs/yard/x", art: { run: "art-runs/yard-x", style: "print", references: null, table: "content" }, root };
    const { head, used } = await storyHeadOf(m, "x", 1, PNG.length);
    expect(head.villain).toEqual({ name: "Vera Holt", want: "the dark kept", line: "Let it go out." });
    expect(head.onePage).toEqual({ lines: ["- **The hook.** A lamp goes out.", "  It must be lit."], from: "docs/yard/x/story/synthesis.md" });
    const sc = head.screens;
    if (sc === null || "missing" in sc) throw new Error(`no screens read: ${JSON.stringify(sc)}`);
    expect(sc.from).toBe("art-runs/yard-x/style/print/screens");
    // One fits the budget; the other is named, not embedded.
    expect(sc.pictures.map((p) => [p.file, p.uri === null])).toEqual([["fight-act1-1440.png", false], ["home-1024.png", true]]);
    expect(used).toBe(PNG.length);
    expect((await storyHeadOf(m, "x", 2, PNG.length)).head.screens).toBeNull();
  });

  // Regression (the third game's theme page, 2026-12-11): the trunk's checkout keeps no art run, so the page said "no
  // composed screens" beside 41 of them in the head's tree. A folder the checkout leaves out is read from the tree.
  it("are read from the head's tree where the checkout does not hold the art run", async () => {
    const root = mkdtempSync(join(tmpdir(), "yard-ha-story-tree-"));
    dirs.push(root);
    const shown = "art-runs/yard-x/style/print/screens";
    mkdirSync(join(root, shown), { recursive: true });
    writeFileSync(join(root, shown, "fight-act1-1440.png"), PNG);
    writeFileSync(join(root, shown, "notes.txt"), "not a picture\n");
    // A second size of a screen already shown is left out.
    writeFileSync(join(root, shown, "the-run.1024x768.png"), PNG);
    writeFileSync(join(root, shown, "the-run.2560x1440.png"), PNG);
    // A picture kept in LFS whose object this machine does not hold: named, with no bytes.
    writeFileSync(join(root, shown, "home-1024.png"), "version https://git-lfs.github.com/spec/v1\noid sha256:" + "0".repeat(64) + "\nsize 5\n");
    const git = (...a: string[]) => execFileSync("git", ["-C", root, "-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { stdio: "pipe" });
    git("init", "-q");
    git("add", "-A");
    git("commit", "-qm", "the screens");
    rmSync(join(root, "art-runs"), { recursive: true, force: true });
    const m: Manifest = { id: "x", title: "The Lamp", hook: "A lamp goes out, and you must light it.", pack: { module: "m.ts", export: "game" }, art: { run: "art-runs/yard-x", style: "print", references: null, table: "content" }, root };
    const { head, used } = await storyHeadOf(m, "x", 1, PNG.length * 4);
    const sc = head.screens;
    if (sc === null || "missing" in sc) throw new Error(`no screens read: ${JSON.stringify(sc)}`);
    expect(sc.pictures.map((p) => [p.file, p.uri === null])).toEqual([["fight-act1-1440.png", false], ["home-1024.png", true], ["the-run.1024x768.png", false]]);
    expect(sc.pictures[0]!.uri).toBe(`data:image/png;base64,${PNG.toString("base64")}`);
    expect(used).toBe(PNG.length * 2);
  });

  it("takes the one page's section only, up to the next heading", () => {
    expect(sectionOf("# T\n\n## On one page\n\na\n\n### deeper\n\nb\n\n## Next\n\nc\n", "On one page")).toEqual(["a", "", "### deeper", "", "b"]);
    expect(sectionOf("# T\n\n## Elsewhere\n", "On one page")).toBeNull();
  });
});
