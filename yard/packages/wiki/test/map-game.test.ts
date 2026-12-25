// The third game's wiki (beast, W1 r1 and r2): a game played on a map, with no steps, no leads, its own words for a relic
// and a fight's pay, its own parts and its art run's finals. Each test is a defect its lookers found on the built site
// (run/results/W1/r1/p1 and W1/r2/p0: looker-rules F#, looker-screen #, looker-first-timer #), read off the pages a
// player opens. A test of round 2 says so in its name.

import { spawnSync } from "node:child_process";
import { closeSync, existsSync, mkdirSync, openSync, readSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { pathIn, readManifest } from "../../core/node/manifest.ts";
import type { ActionDef, CaseId, EnemyId } from "@yard/core";
import { actionId, enemiesOfCase } from "@yard/core";
import { wikiFrom } from "../bin/which-game.ts";
import { buildWiki, report } from "../src/build.ts";
import { describeScene, flagFacts, hasSteps, onMap } from "../src/cases.ts";
import { checkLinks } from "../src/checks.ts";
import { slugOf } from "../src/glossary.ts";
import { buildModel } from "../src/model.ts";
import * as pictures from "../src/pictures.ts";
import { loadRules } from "../src/rules.ts";
import { relicMedal, ro } from "../src/site/faces.ts";
import { rich } from "../src/site/html.ts";
import { wikiGame } from "../src/game.ts";
import { fakePage, rectAt, type FakeEl, type Rect } from "./fake-dom.ts";
import { testDir } from "../../tmp/src/test.ts";

const { fillPictures, finalsIn } = pictures;

/** The first bytes of each kind of file an art run's folder may hold: a PNG, a WebP, and a Git LFS pointer to either. */
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBPVP8 ")]);
const POINTER = "version https://git-lfs.github.com/spec/v1\noid sha256:4d7a214614ab2935c943f9e0ff69d22eadbb8f32b1258daaa5e2ca24d17e2393\nsize 41234\n";
/** Whether a file's first bytes are a PNG's, a WebP's or a JPEG's. */
const isPicture = (file: string): boolean => {
  const fd = openSync(file, "r");
  const b = Buffer.alloc(12);
  try {
    readSync(fd, b, 0, b.length, 0);
  } finally {
    closeSync(fd);
  }
  return b.subarray(0, 8).equals(PNG.subarray(0, 8)) || (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") || (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff);
};

const manifest = readManifest("beast");
const beast = (await wikiFrom(manifest, "the wiki's tests")).game;
const game = beast.source().game;
// The art run's kept style, and a copy of it whose every final is a picture: whether this checkout's finals were pulled
// or are still Git LFS pointers, the site is built as if each were drawn, and the report as if two were pointers.
const artDir = pathIn(manifest, `${manifest.art!.run}/final/${manifest.art!.style}`);
/**
 * The names in a folder of the art run. Another game's lanes are sparse and hold no art run but their own
 * (packages/shell/test/left-out.ts), so there the names are read from the commit, which holds the folder: these tests need the
 * names alone, and write their own bytes. Found 2026-12-21, when block world's words stage could not end: its lane's
 * loop could not load this file, which builds the third game's wiki.
 */
/** Whether this checkout holds the art run's folder on disk; false in another game's sparse lane. */
const artOnDisk = (): boolean => existsSync(artDir);
function namesIn(dir: string): string[] {
  if (existsSync(dir)) return readdirSync(dir);
  const git = (at: string, ...args: string[]) => spawnSync("git", ["-C", at, ...args], { encoding: "utf8" });
  const top = git(import.meta.dirname, "rev-parse", "--show-toplevel").stdout.trim();
  // Asked from the top: below it, ls-tree lists only what lies under the folder it is asked from.
  const tree = top === "" ? null : git(top, "ls-tree", "--name-only", `HEAD:${relative(top, dir).split("\\").join("/")}`);
  const names = tree === null || tree.status !== 0 ? [] : tree.stdout.split("\n").filter(Boolean);
  if (names.length === 0) throw new Error(`no folder ${dir}: not on disk, and not in the commit`);
  return names;
}
const artFiles = namesIn(artDir).filter((f) => /\.(webp|png)$/.test(f));
const drawn = testDir("yard-beast-art-");
for (const f of artFiles) writeFileSync(join(drawn, f), f.endsWith(".png") ? PNG : WEBP);
afterAll(() => rmSync(drawn, { recursive: true, force: true }));
// Few seeds: these tests read the pages, not the behaviour sentences' odds. A frame stands for each card's shot: all 127 take a minute to draw.
const stood: pictures.Draw = (key) => (pictures.cardIn(key) === null ? null : '<svg viewBox="0 0 5 3"/>');
const result = buildWiki({ ...beast, draw: stood, drawSmall: () => null, finals: finalsIn(drawn), pointers: ["card.left_out", "bg.left_out"] }, { seeds: 4 });
const html = (path: string): string => {
  const h = result.files.get(path);
  if (h === undefined) throw new Error(`no page ${path}`);
  return h;
};
const pages = [...result.files].filter(([p]) => p.endsWith(".html"));
/** What a page shows as words: no tags (a link or a span within its sentence), no script, its spaces made one. */
const shown = (h: string): string =>
  h
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<title>[\s\S]*?<\/title>/g, " ")
    .replace(/<\/?(?:a|span|b|strong|em|svg|use)\b[^>]*>/g, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .replaceAll("&quot;", '"');
/** A section of a page: from its heading to the next. */
const section = (h: string, title: string): string => {
  const at = h.indexOf(`<h2>${title}</h2>`);
  if (at < 0) return "";
  const end = h.indexOf("<h2>", at + 4);
  return h.slice(at, end < 0 ? undefined : end);
};
const cases = pages.filter(([p]) => p.startsWith("cases/") && p !== "cases/index.html");
/** The fights of the spoiler act: each one's page opens folded. */
const spoilerCases = cases.filter(([, h]) => h.includes('class="spoiler"')).map(([p]) => p);

describe("a map game's fights", () => {
  it("are reached by the map, never by a lead (looker-rules F2)", () => {
    expect(onMap(game)).toBe(true);
    for (const [path, h] of cases) {
      const reach = shown(section(h, "How you reach it"));
      expect(reach, path).not.toMatch(/days on Regular|cold open|joins the board/);
      expect(reach, path).toMatch(/stop|boss/);
    }
    expect(shown(html("cases/beast-a2-filing.html"))).toContain("An Unknown stop on Act 2's map");
    expect(shown(html("cases/beast-a2-boss.html"))).toContain("Act 2's boss, at the last stop of its map");
  });

  // The pack keeps its probe's two Hard fights for its tests and worked examples, and since A4 r3 (LN703) no map deals
  // them: their pages told no way to reach them, and did not say there is none (2026-12-21).
  it("say of a fight no map deals that a run never meets it, and of no other", () => {
    const never = cases.filter(([, h]) => shown(section(h, "How you reach it")).includes("No stop on any act's map deals it, so a run never meets it.")).map(([p]) => p);
    expect(never.sort()).toEqual(["cases/beast-eyes.html", "cases/beast-monitor.html"]);
  });

  it("show no steps in a game with none, and no empty section (looker-screen 6, 14)", () => {
    expect(hasSteps(game)).toBe(false);
    expect(hasSteps(wikiGame.source().game)).toBe(true);
    expect(shown(html("cases/index.html"))).not.toMatch(/\d+ steps?\b/);
    for (const [path, h] of cases) {
      expect(h, path).not.toContain("<h2>Steps</h2>");
      expect(h, path).not.toMatch(/<h2>[^<]*<\/h2>\s*<ul[^>]*>\s*<\/ul>/);
    }
    for (const [path, h] of pages) expect(h, path).not.toMatch(/<h2>Play<\/h2>\s*<ol class="script">\s*<\/ol>/);
  });

  it("pay without a zero, in the game's words (looker-rules F4, looker-screen 6)", () => {
    for (const [path, h] of cases) {
      const pays = shown(h);
      expect(pays, path).not.toMatch(/\b0 prize money|heal 0\b|\brelics?\b/);
    }
    expect(shown(html("cases/beast-a3-gate.html"))).toMatch(/Nothing: it is the run's last fight, and winning it wins the run/);
  });

  it("open on their name outside the spoiler act (looker-screen 5)", () => {
    const tenant = html("cases/beast-tenant.html");
    expect(tenant).not.toContain('class="spoiler"');
    expect(tenant).not.toMatch(/<h1>An Act 1 fight<\/h1>/);
  });

  it("set a flag by going past a stop, in that fight's act (looker-screen 10)", () => {
    const flag = flagFacts(game).find((f) => f.slug === "beast-a2-clockworks-loose")!;
    expect(flag.setBy).toEqual([{ says: "going past One to One's stop on the map", act: 2 }]);
    expect(flag.acts).toEqual([2]);
    expect(shown(html("flags.html"))).toContain("Set by going past One to One's stop on the map.");
    expect(shown(html("flags.html"))).not.toContain("closing");
  });

  it("say who comes to the last gate (A4 r3: the Doorman is fought there, in the place of the Porter's Scene)", () => {
    expect(shown(html("cases/beast-a3-gate.html"))).toContain("Every Hard fight you went past this run, in any act, sends its first thing here.");
  });

  // Read off the Porter's page until A4 r3 took him out of the gate. No room of the game has a Scene that acts now.
  it("say a Scene's every other turn from the first by its turns (W1 r2, looker-rules F4)", () => {
    const act = game.content.enemies["beast_moth" as EnemyId]!.pattern.actions[0]!;
    const holds: ActionDef = { id: actionId("wiki_holds"), name: "Holds the Gate", effect: [] };
    const told = describeScene(game, { actions: [act, holds], opener: [], then: { kind: "cycle", order: [act.id, holds.id] }, swaps: [] });
    const said = told.sentences.map((s) => s.map((p) => (typeof p === "string" ? p : p.name)).join(""));
    expect(said).toEqual([`On turns 1, 3, 5 and so on: ${act.name}.`, "On other turns it does nothing."]);
  });

  it("say a fight's end as the game does: when it is won (W1 r2, looker-rules F13)", () => {
    expect(shown(html("cases/beast-a2-mid.html"))).toContain("When it is won");
    for (const [path, h] of cases) expect(shown(h), path).not.toContain("When it closes");
  });

  it("are counted on People in the spoiler act, never named (W1 r2, looker-screen 8)", () => {
    expect(spoilerCases.length).toBeGreaterThan(0);
    // Outside its fold: a person met first in that act is folded with it.
    const people = html("people.html").replace(/<details class="spoiler">[\s\S]*?<\/details>/g, "");
    for (const p of spoilerCases) expect(people, p).not.toContain(`href="${p}"`);
    expect(people).toContain(`<a href="cases/index.html">${spoilerCases.length} Act 3 fights</a>`);
  });

  it("are folded on their index only in the spoiler act, as its lede says (W1 r2, looker-screen 9)", () => {
    const index = shown(html("cases/index.html"));
    expect(index).toContain("Every fight: its place, enemies and reward; Act 3's are folded away until you open them.");
    expect(index).not.toContain("each folded away");
  });
});

describe("a game's flags", () => {
  // Regression (2026-12-22, a reader who planned a run from the wiki): "You went into SCP-3125's room after the Doorman"
  // stood under Act 1 with no press, and the page a run is planned from keeps the last boss behind one.
  it("stand in the fold of the act that their words give away, and in the open under their own", () => {
    const flags = html("flags.html");
    const open = shown(flags.replace(/<details class="spoiler">[\s\S]*?<\/details>/g, ""));
    const early = new Set(Object.values(game.content.enemies).filter((e) => Math.min(...e.acts) < 3).map((e) => e.name));
    const late = Object.values(game.content.enemies).filter((e) => Math.min(...e.acts) === 3 && !early.has(e.name)).map((e) => e.name.replace(/^The /, ""));
    expect(late).toContain("Doorman");
    for (const name of late) expect(open, name).not.toContain(name);
    // One whose words name nobody says its act itself (own.ts `flagActs`).
    expect(open).not.toContain("A spider entity");
    expect(open).toMatch(/Act 2 Ruth, held/);
    for (const f of flagFacts(game)) expect(flags.split(`<dt id="flag-${f.slug}">`), f.id).toHaveLength(2);
  });

  it("each stand as one entry, its name over its sentences, under the game's title for them (W1 r2, looker-screen 10)", () => {
    const flags = html("flags.html");
    expect(flags).toContain("<h1>What the run remembers</h1>");
    expect(flags).not.toContain("<h1>Flags</h1>");
    expect(html("cases/index.html")).toContain('<a href="../flags.html">What the run remembers</a>');
    const entries = [...flags.matchAll(/<div class="gl-entry flag-entry"><dt id="flag-[^"]+">([\s\S]*?)<\/dt><dd>([\s\S]*?)<\/dd><\/div>/g)];
    expect(entries.length).toBeGreaterThan(0);
    expect(entries.length).toBe([...flags.matchAll(/<dt id="flag-/g)].length);
    for (const [, name, lines] of entries) {
      expect(shown(name!).trim(), name).toMatch(/^[A-Z]/);
      expect(shown(lines!).trim(), lines).toMatch(/^[A-Z]/);
    }
    expect(result.files.get("assets/site.css")).toMatch(/\.flag-entry dt \{ display: block;/);
  });
});

describe("a game's own words", () => {
  it("call a relic by the game's word everywhere (looker-screen 9)", () => {
    expect(html("index.html")).toMatch(/<nav class="sitenav"[^>]*>[\s\S]*>Trophies<\/a>/);
    // The quick start says once what the genre calls them.
    for (const [path, h] of pages) expect(shown(h).replace("Trophies are this game's relics.", ""), path).not.toMatch(/\brelics?\b/i);
  });

  it("say Hard and used up where the game does, not the genre's elite and exhausted (looker-rules F13)", () => {
    for (const [path, h] of pages) expect(shown(h), path).not.toMatch(/\b(?:elite|exhausted?)\b/i);
    expect(shown(html("enemies/beast-scp-173.html"))).toContain("Role Hard");
    expect(shown(html("examples/prize-move.html"))).toContain("Your cards used up:");
  });

  it("link only a thing's own growing hits to their page, never Hype's or a head's (looker-screen 8)", () => {
    const counted = pages.flatMap(([, h]) => [...h.matchAll(/<a [^>]*data-tip="t:grit"[^>]*>([^<]*)<\/a>/g)].map((m) => m[1]));
    expect(counted.length).toBeGreaterThan(0);
    expect(counted.filter((w) => !/^(?:hits? harder (?:each turn|with each move)|growing hits)$/i.test(w!))).toEqual([]);
    for (const [path, h] of pages) expect(h, path).not.toMatch(/A <a [^>]*data-tip="t:grit"[^>]*>count<\/a> you build/);
  });

  it("read a move's name as a name, not a sentence of terms (looker-screen 8)", () => {
    expect(html("enemies/beast-a2-white.html")).toContain('<span class="intent">Stare at the Door 9</span>');
  });

  it("show the game's parts on fights, things and the manual (looker-rules F9, F10)", () => {
    expect(html("cases/beast-laundry.html")).toContain("<h2>Bonus</h2>");
    expect(shown(section(html("enemies/beast-grey.html"), "In the cage"))).toMatch(/Each of its moves, even one a prize takes, makes every hit after it 1 harder\./);
    // Regression (2026-12-21): no page of the wiki showed a foe's traits, so what SCP-3125's part and its spiders do to the
    // player (the antimemetic field, what A Hundred Days does to them) stood on their hover in a fight alone.
    for (const e of Object.values(game.content.enemies)) for (const x of e.traits ?? []) expect(shown(section(html(`enemies/${slugOf(e.id)}.html`), "Traits")), `${e.name}: ${x.name}`).toContain(`${x.name}: ${x.says}`);
    const manual = html("manual.html");
    for (const t of ["The map", "The starter deck", "Hard", "Trophies"]) expect(manual, t).toContain(`<h2>${t}</h2>`);
    expect(shown(section(manual, "Hard"))).toContain("more Fright to break");
  });

  it("give a mechanic's page in its glossary entry, and no kind with no term (looker-screen 13, 14)", () => {
    const g = html("glossary.html");
    expect(g).not.toContain('id="symbol"');
    expect(shown(g)).toContain("Its push is its own, whatever its class.");
    expect(shown(g)).not.toContain("A status on a chip is the status's own icon");
  });

  // The glossary and the manual still said "every bar is gone" of a burst after the rule changed (A4 r3, LN704, LN717; ask
  // A4-wiki-breakout, 2026-12-21), and no page said what an antimemetic field is.
  it("say the breakout as it is played, and what an antimemetic field does", () => {
    for (const [path, h] of pages) expect(shown(h), path).not.toMatch(/every bar is gone|the bars are gone/);
    const g = shown(html("glossary.html"));
    expect(g).toContain("each hit of a thing that got out breaks a bar for each point first, and only what the bars do not take reaches you.");
    expect(html("glossary.html")).toContain('id="t-antimemetic-field"');
    expect(g).toContain("While the thing that has it is on the board, each card you play (every second one, with the Grey Man) discards a random card from your hand.");
  });

  it("say what breaks later on Hard: the big ones all, and many of Acts 2 and 3 (W1 r2, looker-rules F9; content/hard.ts, 2026-12-23)", () => {
    const hard = shown(section(html("manual.html"), "Hard"));
    for (const l of ["On Hard, each boss and each Hard fight's big thing takes at least a tenth more Fright to break.", "Many things of Acts 2 and 3 take more Fright to break too"]) expect(hard).toContain(l);
    expect(hard).not.toContain("Hard fights and bosses have");
  });

  it("name a Hard fight's thing by its room, not the setting, beside where it breaks on Hard (W1 r2, looker-rules F7, looker-first-timer 3)", () => {
    // The figures are the pack's, so that tuning a thing's nerve does not fail its page (A6 tunes these).
    const { hp, name } = game.content.enemies["beast_scp_173" as EnemyId]!;
    const hard = Math.ceil(hp * 1.1);
    const room = shown(html("cases/beast-room-173.html"));
    expect(room).toContain(`${name} Hard fight · ${hp} Fright to break, ${hard} on Hard`);
    // What stands beside it breaks where it does on Regular, and says no second figure.
    const beside = [...enemiesOfCase(game.content, game.content.cases["beast_room_173" as CaseId]!)].map((id) => game.content.enemies[id]!).find((d) => d.name !== name)!;
    expect(room).toContain(`${beside.name} Regular · ${beside.hp} Fright to break Hit`);
    expect(shown(html("enemies/beast-scp-173.html"))).toContain(`Role Hard fight Fright to break ${hp}; on Hard ${hard}`);
    // A thing's nerve as its tile says it is its nerve; "nerve left" is how much it has in a fight.
    for (const [path, h] of pages) expect(shown(h), path).not.toMatch(/\bHard · \d|· \d+ nerve left|Nerve left \d/);
  });

  it("list a starter deck's single card with its number, so a comma in its name splits nothing (W1 r2, looker-rules F10)", () => {
    expect(shown(html("manual.html"))).toContain("10 cards: 4 Surprise!, 3 Put Up Bars, 2 Duck and 1 Hello, Everybody!.");
  });

  // The trophy this was found on says it in other words since 2026-12-23, and no other names the card: one is given words that do.
  it("link a card that shares the game's title in a trophy's words, and read the title as the game elsewhere (W1 r2, looker-rules F11)", () => {
    const words = "Draw 1 card each time a thing is put in by Everybody Back In.";
    const model = buildModel(beast.source(), typeof beast.rules === "string" ? loadRules(beast.rules) : beast.rules, []);
    expect(relicMedal(model, "relics/any.html", { ...model.relics[0]!, text: words }, false)).toContain('by <a href="../cards/beast-pile-in.html" class="ent" data-tip="c:beast-pile-in">Everybody Back In</a>.');
    expect(rich(words, ro(model, "relics/any.html"))).not.toContain("beast-pile-in");
  });

  it("say a game with no energy has none, not a count of 0 (W1 r2, looker-rules F12)", () => {
    for (const [path, h] of pages) expect(shown(h), path).not.toMatch(/\b0 energy\b/);
    expect(shown(html("examples/hand-five.html"))).toContain("There is no energy: every card is free.");
  });

  it("say a bonus pays once done by the win, and a call's thing with its article (W1 r2, looker-rules F13)", () => {
    expect(shown(html("cases/beast-a2-filing.html"))).toContain("Done by the time the fight is won, it pays 5 prize money.");
    const called = game.content.enemies["beast_a2_security" as EnemyId]!.name;
    expect(shown(html("cases/beast-a2-boss.html"))).toContain(`calls in ${/^[AEIOU]/.test(called) ? "an" : "a"} ${called}.`);
    for (const [path, h] of cases) expect(shown(h), path).not.toMatch(/if the fight shows it|\ba [AEIOU]\w+ Security/);
  });

  it("say what more Starstruck does, and what reads it (W1 r2, looker-rules F15)", () => {
    // The page lists every card that counts it, so the list grows with the pool (Selfie's better face counts it since 2026-12-22).
    const counters = /More Starstruck makes its hits no softer, but (.+?) counts? how much it holds\./.exec(shown(html("glossary.html")))?.[1];
    expect(counters).toContain("Meet and Greet");
  });

  it("name one rule as Rule and many as Rules (W1 r2, looker-first-timer 7)", () => {
    for (const [path, h] of pages) {
      expect(shown(h), path).not.toMatch(/\bRules \d+\b(?!,| and)/);
      expect(shown(h), path).not.toMatch(/\bRule \d+(?:,| and \d)/);
    }
    expect(shown(html("glossary.html"))).toMatch(/\bRule \d+\b/);
  });

  it("tell on the front page what the map, the intents, a fight's end and a dare are (W1 r2, looker-rules F8, looker-first-timer 2, 4, 5, 6)", () => {
    const front = shown(html("differ.html"));
    for (const line of [
      "Things show their intents before they act, but one that hides shows its intent only once a card is aimed at it.",
      "Fights, Hard fights, Unknown stops, most of them rooms one hand long, Rests, Shops and Lockers, which offer a choice of",
      "There is no energy: playing a card costs nothing, and no card is played twice in a turn, unless something gives it back to you.",
      "A fight is won when its last thing is shut in and no more are left to come in: some rooms bring in more as they clear.",
      "for each other dare open when you played this one.",
      "If you take any other stop on a Hard fight's row of the map, whether or not your path led to it, its thing goes on ahead to the front gate",
    ])
      expect(front, line).toContain(line);
    expect(front).not.toMatch(/Every card in your hand can be played|still open when you took it|If you go past a Hard fight/);
  });
});

describe("a map's stops", () => {
  it("are linked from the front page's basics to their glossary entries, each with its tooltip (W1 r2, looker-first-timer 5)", () => {
    const front = html("differ.html");
    const glossary = html("glossary.html");
    const tips = result.files.get("assets/tips.js")!;
    for (const [id, word] of [["fight", "Fights"], ["hard-fight", "Hard fights"], ["unknown", "Unknown stops"], ["rest", "Rests"], ["shop", "Shops"], ["lockers", "Lockers"]] as const) {
      expect(front, word).toContain(`<a href="glossary.html#stop-${id}" class="ent" data-tip="s:${id}">${word}</a>`);
      expect(glossary, id).toContain(`<div class="gl-entry" id="stop-${id}">`);
      expect(tips, id).toContain(`"s:${id}":{"n":`);
    }
    expect(shown(glossary)).toContain("Lockers Map stop It holds no fight: it offers a choice of 2 trophies, and you take one or leave both.");
    // What it holds is the game's to say, and it has said it in three ways so far.
    expect(shown(glossary)).toContain("Unknown Map stop It shows as Unknown until you are in the room before it");
  });
});

describe("a game's intents", () => {
  const director = html("enemies/beast-a2-director.html");
  const glossary = html("glossary.html");

  it("draw each chip as its glyph or else its name, never an empty pill (W1 r2, looker-rules F3, looker-screen 3)", () => {
    let chips = 0;
    for (const [path, h] of pages) {
      expect(h, path).not.toMatch(/<symbol id="g-[^"]+"[^>]*>\s*<\/symbol>/);
      for (const m of h.matchAll(/<a [^>]*class="chip chip-[^"]*"[^>]*>([\s\S]*?)<\/a>/g)) {
        chips++;
        expect(m[1], path).toMatch(/<span class="chip-word">[^<]+<\/span>|<svg[^>]*><use href="#g-/);
      }
    }
    expect(chips).toBeGreaterThan(0);
  });

  it("show a boss's call as a call and a guard's cut with its bars, as the fight does (W1 r2, looker-rules F3)", () => {
    // The call's one chip. Her Reach for the Switch winds up and does nothing that turn, and says so.
    expect(director).toMatch(/<li><span class="chips"><a [^>]*data-tip="i:call"><span class="chip-word">Calls one in<\/span><\/a><\/span><span class="in-name">Security to the Lift<\/span>/);
    expect(html("enemies/index.html")).toMatch(/data-tip="i:cut"><span class="chip-word">Cuts the bars<\/span><b>\d+<\/b>/);
  });

  it("key each glyph a thing shows, with what it means, and no glyph none shows (W1 r2, looker-rules F3, looker-screen 3)", () => {
    const keyed = [...glossary.matchAll(/<div class="gl-entry" id="i-([a-z]+)"><dt>[\s\S]*?<\/dt><dd><p>([\s\S]*?)<\/p>/g)];
    expect(keyed.map((m) => m[1]).sort()).toEqual(["call", "cut", "grows", "heal", "hesitate", "hit"]);
    for (const [, g, line] of keyed) expect(shown(line!).trim(), g).not.toBe("");
    expect(shown(glossary)).toContain("It cuts N bars off the cage.");
  });
});

describe("the starter deck", () => {
  it("has a page of its cards with their copies, linked from the cards, the home page and search (W1 r2, looker-screen 11)", () => {
    const starter = html("starter.html");
    const deck = game.content.starterDeck;
    expect(shown(starter)).toContain(`Every run starts with these ${deck.length} cards.`);
    for (const [n, name] of [["4 copies", "Surprise!"], ["3 copies", "Put Up Bars"], ["2 copies", "Duck"], ["1 copy", "Hello, Everybody!"]] as const) expect(shown(starter), name).toContain(`${n} ${name}`);
    expect([...starter.matchAll(/<li class="starter-card">/g)].length).toBe(new Set(deck).size);
    expect(html("cards/index.html")).toContain('<a href="../starter.html">The starter deck</a>');
    expect(html("index.html")).toContain('<a class="tile" href="starter.html">');
    expect(result.files.get("assets/search-index.js")).toContain('"u":"starter.html"');
  });
});

describe("the site's frame", () => {
  it("names the home tab once, and sets a sentence of a title smaller (looker-screen 11, 18)", () => {
    expect(html("index.html")).toContain(`<title>${beast.source().wiki.title}</title>`);
    const long = pages.filter(([p, h]) => p.startsWith("examples/") && /<h1 class="h1-long">/.test(h));
    expect(long.length).toBeGreaterThan(0);
    for (const [path, h] of pages) for (const m of h.matchAll(/<h1( class="h1-long")?>([^<]*)<\/h1>/g)) expect(m[1] !== undefined, path).toBe(m[2]!.length > 40);
  });

  it("fills a picture from the art run's finals and carries the file (looker-screen 1)", () => {
    expect(result.art.size).toBeGreaterThan(0);
    for (const [path, h] of cases) expect(h, path).toMatch(/<div class="place"><span class="pic[^"]*"><img src="\.\.\/art\/bg\.[a-z_]+\.[a-z_]+\.png" data-art="bg\//);
    for (const [path, h] of pages) for (const m of h.matchAll(/<img src="(?:\.\.\/)*(art\/[^"]+)"/g)) expect(result.art.has(m[1]!) || result.files.has(m[1]!), path).toBe(true);
  });

  // 2026-12-23: the wiki showed three cards by paintings the game no longer has, and the other 124 by an empty frame.
  it("shows each card by the shot the game shows it by", () => {
    // A card the game offers no more has no page (model.ts `metGame`).
    const gone = new Set<string>(game.content.notOffered ?? []);
    for (const id of Object.keys(game.content.cards).filter((x) => !gone.has(x))) expect(html(`cards/${slugOf(id)}.html`), id).toContain(`<img src="../art/card.${id}.svg" data-art="card/${id}"`);
    const [prize, last] = ["beast_prize", "beast_last_to_leave"].map((id) => beast.draw!(`card/${id}`, { w: 480, h: 288 }));
    expect(prize).toMatch(/^<svg [^>]*viewBox="0 0 210 126"><image width="210" height="126" href="data:image\/png;base64,/);
    expect(last).not.toBe(prize);
    expect(beast.draw!("bg/cells/hall", { w: 4, h: 3 })).toBeNull();
  });

  it("grows the galleries on a wide screen, and sets an enemy tile's chips at its foot (W1 r2, looker-screen 12, 13)", () => {
    const css = result.files.get("assets/site.css")!;
    expect(css).toMatch(/@media \(min-width: ?1920px\) \{ main\.wide[^}]*max-width: 1760px/);
    expect(css).toMatch(/\.te-chips \{[^}]*margin-top: auto/);
    expect(html("enemies/index.html")).toContain('<span class="te-meta">Regular · 10 Fright to break</span>');
  });
});

describe("pictures", () => {
  it("fill only the keys with a final, from any depth, and the link check takes the carried files", () => {
    const dir = testDir("yard-finals-");
    try {
      mkdirSync(join(dir, "gloss"));
      writeFileSync(join(dir, "gloss", "card.the_prize.webp"), WEBP);
      writeFileSync(join(dir, "gloss", "notes.txt"), "");
      const finals = finalsIn(join(dir, "gloss"));
      expect([...finals.keys()]).toEqual(["card.the_prize"]);
      expect(finalsIn(join(dir, "missing")).size).toBe(0);
      const files = new Map([
        ["cards/x.html", '<img data-art="card/the_prize" alt=""><img data-art="card/none" alt="">'],
        ["index.html", '<img data-art="card/the_prize" alt="">'],
      ]);
      const art = fillPictures(files, finals);
      expect(files.get("cards/x.html")).toBe('<img src="../art/card.the_prize.webp" data-art="card/the_prize" alt=""><img data-art="card/none" alt="">');
      expect(files.get("index.html")).toBe('<img src="art/card.the_prize.webp" data-art="card/the_prize" alt="">');
      expect([...art]).toEqual([["art/card.the_prize.webp", join(dir, "gloss", "card.the_prize.webp")]]);
      expect(checkLinks(files).ok).toBe(false);
      expect(checkLinks(files, new Set(art.keys())).ok).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("count a final only when its bytes are a picture, and name the pointers (W1 r2, looker-first-timer 1)", () => {
    const dir = testDir("yard-finals-");
    try {
      writeFileSync(join(dir, "card.the_prize.webp"), WEBP);
      writeFileSync(join(dir, "bg.cell.night.png"), PNG);
      writeFileSync(join(dir, "card.not_pulled.webp"), POINTER);
      writeFileSync(join(dir, "card.broken.png"), "not a picture");
      expect([...finalsIn(dir).keys()].sort()).toEqual(["bg.cell.night", "card.the_prize"]);
      expect(pictures.pointersIn(dir)).toEqual(["card.not_pulled"]);
      expect(pictures.pointersIn(join(dir, "missing"))).toEqual([]);
      expect(pictures.pointersNote([])).toBeNull();
      expect(pictures.pointersNote(["card.a"])).toBe("1 of the art run's finals is a Git LFS pointer, not a picture, so its frame shows no picture in this build. Fetch it with `git lfs pull` and build again.");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // Reads the checkout's own files, so it is read where the checkout holds them: the game's lanes and the trunk.
  it.skipIf(!artOnDisk())("are taken from this checkout's art run only where its finals are pictures (W1 r2, looker-first-timer 1)", () => {
    const finals = beast.finals ?? new Map<string, string>();
    for (const [name, file] of finals) expect(isPicture(file), name).toBe(true);
    expect(finals.size + (beast.pointers?.length ?? 0)).toBe(artFiles.length);
  });

  it("are said in the build's report where its finals are pointers, failing no check (W1 r2, looker-first-timer 1)", () => {
    const note = "2 of the art run's finals are Git LFS pointers, not pictures, so their frames show no picture in this build. Fetch them with `git lfs pull` and build again.";
    expect(result.notes).toEqual([note]);
    expect(result.report).toContain(`<h2 id="notes">Notes</h2><p class="note">${note}</p>`);
    expect(report(result).split("\n")).toContain(`note ${note}`);
    expect(result.ok).toBe(true);
  });
});

describe("the site's script", () => {
  const siteJs = result.files.get("assets/site.js")!;
  const tipsJs = result.files.get("assets/tips.js")!;
  const css = result.files.get("assets/site.css")!;

  /** A page with the first explanation's box, a word whose explanation links another, and a place off both. */
  const tipPage = () => {
    const page = fakePage();
    const tip = page.body.appendChild(page.make("div"));
    tip.id = "tip";
    tip.className = "tip";
    tip.hidden = true;
    page.run(tipsJs);
    const tips = page.window["YARD_TIPS"] as Record<string, { h?: string }>;
    const key = Object.keys(tips).find((k) => /data-tip="/.test(tips[k]!.h ?? ""));
    expect(key, "a tip whose words link another").toBeDefined();
    const word = page.body.appendChild(page.make("a"));
    word.setAttribute("data-tip", key!);
    const away = page.body.appendChild(page.make("p"));
    page.run(siteJs);
    /** The first word inside the first explanation, as it now shows. */
    const inner = (): FakeEl => {
      const el = tip.querySelector("[data-tip]");
      expect(el).not.toBeNull();
      return el!;
    };
    return { page, tip, word, away, inner };
  };

  it("holds an explanation, lets the pointer into it and nests the words inside it (looker-screen 4)", () => {
    const { page, tip, word, away, inner } = tipPage();
    word.fire("mouseover");
    expect(tip.hidden).toBe(false);
    expect(tip.classList.contains("held")).toBe(false);
    // A right click on its word holds it; the pointer can then move into it, and it stays.
    expect(word.fire("contextmenu").defaultPrevented).toBe(true);
    expect(tip.classList.contains("held")).toBe(true);
    tip.fire("mouseover");
    page.tick();
    expect(tip.hidden).toBe(false);
    // A word inside it opens its own beside it.
    inner().fire("mouseover");
    const nested = page.byId("tip-1");
    expect(nested?.hidden).toBe(false);
    // Off every explanation, the held one stays and the one it opened goes; a click outside lets the held one go.
    away.fire("mouseover");
    page.tick();
    expect(tip.hidden).toBe(false);
    expect(nested?.hidden).toBe(true);
    away.fire("click");
    expect(tip.hidden).toBe(true);
  });

  it("lets the pointer through an explanation till it is held, and holds the one a right-clicked word opened (W1 r2, looker-screen 5)", () => {
    // Unheld, the first explanation takes no pointer, so the words it covers can be pointed at.
    expect(css).toContain("#tip:not(.held) { pointer-events: none; }");
    const { page, tip, word, away, inner } = tipPage();
    word.fire("mouseover");
    word.fire("contextmenu");
    inner().fire("mouseover");
    const nested = page.byId("tip-1")!;
    expect(nested.hidden).toBe(false);
    // A right click on the word inside holds the explanation that word opened, not only the one it stands in.
    expect(inner().fire("contextmenu").defaultPrevented).toBe(true);
    expect(nested.classList.contains("held")).toBe(true);
    away.fire("mouseover");
    page.tick();
    expect(tip.hidden).toBe(false);
    expect(nested.hidden).toBe(false);
    away.fire("click");
    expect(tip.hidden).toBe(true);
    expect(nested.hidden).toBe(true);
  });

  it("sets a nested explanation clear of the one it came from, at any size (W1 r2, looker-screen 4)", () => {
    const clear = (a: Rect, b: Rect): boolean => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
    // The word at the screen's left, at its right edge, and on a phone; the word inside at its explanation's near edge.
    for (const [width, at, innerAt] of [
      [1280, rectAt(100, 100, 60, 20), (p: Rect) => rectAt(p.left + 10, p.top + 22, 30, 20)],
      [1280, rectAt(1150, 100, 60, 20), (p: Rect) => rectAt(p.left + 28, p.top + 22, 30, 20)],
      [400, rectAt(100, 100, 60, 20), (p: Rect) => rectAt(p.left + 10, p.top + 22, 30, 20)],
    ] as const) {
      const { page, tip, word, away, inner } = tipPage();
      page.window["innerWidth"] = width;
      word.rect = at;
      word.fire("mouseover");
      word.fire("contextmenu");
      const parent = tip.getBoundingClientRect();
      const w = inner();
      w.rect = innerAt(parent);
      w.fire("mouseover");
      const nested = page.byId("tip-1")!;
      expect(nested.hidden).toBe(false);
      const box = nested.getBoundingClientRect();
      expect(clear(box, parent), `${width}: ${JSON.stringify(box)} over ${JSON.stringify(parent)}`).toBe(true);
      expect(box.left).toBeGreaterThanOrEqual(8);
      expect(box.right).toBeLessThanOrEqual(width - 8);
      away.fire("click");
    }
  });

  it("keeps a held explanation by its word as the page scrolls (W1 r2, looker-screen 7)", () => {
    expect(css).toMatch(/\.tip \{ position: absolute;/);
    const { page, tip, word } = tipPage();
    page.scroll(0, 500);
    word.fire("mouseover");
    word.fire("contextmenu");
    // Placed in the page, under its word in the window.
    expect(tip.style["top"]).toBe(`${word.rect.bottom + 8 + 500}px`);
    expect(tip.getBoundingClientRect().top).toBe(word.rect.bottom + 8);
  });

  /** The enemy gallery at an address: its search, its intents filter, its Act toggle and count, and its tiles. */
  const gallery = (search: string) => {
    const page = fakePage(search);
    const main = page.body.appendChild(page.make("main"));
    const form = main.appendChild(page.make("form"));
    form.setAttribute("data-gallery-for", "enemies");
    form.appendChild(page.make("input")).setAttribute("data-f", "q");
    form.appendChild(page.make("select")).setAttribute("data-f", "icon");
    for (const m of html("enemies/index.html").matchAll(/data-spoilers="(\d+)"/g)) form.appendChild(page.make("input")).setAttribute("data-spoilers", m[1]!);
    const count = form.appendChild(page.make("output"));
    count.setAttribute("data-count", "");
    const grid = main.appendChild(page.make("ul"));
    grid.id = "enemies";
    for (const m of html("enemies/index.html").matchAll(/<li class="g-item( spoils)?" data-name="([^"]*)" data-text="([^"]*)"([^>]*)data-icon="([^"]*)"/g)) {
      const li = grid.appendChild(page.make("li"));
      li.className = `g-item${m[1] ?? ""}`;
      li.setAttribute("data-name", m[2]!);
      li.setAttribute("data-text", m[3]!);
      const from = /data-from="(\d+)"/.exec(m[4]!)?.[1];
      if (from !== undefined) li.setAttribute("data-from", from);
      li.setAttribute("data-icon", m[5]!);
    }
    expect(grid.children.length).toBeGreaterThan(0);
    page.run(siteJs);
    return { count: count.textContent, none: main.querySelector("[data-none]") };
  };

  it("finds an enemy by any of its intents' icons, as many as the glossary says (looker-screen 7)", () => {
    const said = /icon=heal">(\d+) enem/.exec(html("glossary.html"));
    expect(said).not.toBeNull();
    expect(gallery("?icon=heal").count).toMatch(new RegExp(`^${said![1]} of \\d+$`));
  });

  it("says so by the grid when nothing matches, and when only a hidden act does (looker-screen 15)", () => {
    const empty = gallery("?find=nothing-has-this");
    expect(empty.count).toMatch(/^0 of \d+$/);
    expect(empty.none?.hidden).toBe(false);
    expect(empty.none?.textContent).toBe("Nothing matches these filters.");
    const hidden = gallery("?find=3125");
    expect(hidden.count).toMatch(/^0 of \d+$/);
    expect(hidden.none?.hidden).toBe(false);
    expect(hidden.none?.textContent).toBe("Nothing shown: what matches is hidden with its act. Tick the box to show it.");
  });
});

describe("what had another name until 2026-12-24", () => {
  it("is found by it in the search, and no page has it", () => {
    expect(result.checks.find((c) => c.id === "was")).toMatchObject({ ok: true, details: [] });
    const index = result.files.get("assets/search-index.js")!;
    for (const now of ["Megaphone: now Star Power", "Gaffer Tape: now Duct Tape", "Spooked: now Jumpy"]) expect(index).toContain(now);
    expect(pages.filter(([, h]) => /Megaphone|Gaffer|Spooked/.test(shown(h))).map(([path]) => path)).toEqual([]);
  });
});
