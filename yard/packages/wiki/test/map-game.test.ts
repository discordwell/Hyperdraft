// The third game's wiki (beast, W1 r1): a game played on a map, with no steps, no leads, its own words for a relic and a
// fight's pay, its own parts and its art run's finals. Each test is a defect its lookers found on the built site
// (run/results/W1/r1/p1: looker-rules F#, looker-screen #), read off the pages a player opens.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { wikiFrom } from "../bin/which-game.ts";
import { buildWiki } from "../src/build.ts";
import { hasSteps, onMap } from "../src/cases.ts";
import { checkLinks } from "../src/checks.ts";
import { fillPictures, finalsIn } from "../src/pictures.ts";
import { wikiGame } from "../src/game.ts";
import { fakePage } from "./fake-dom.ts";

const beast = (await wikiFrom(readManifest("beast"), "the wiki's tests")).game;
const game = beast.source().game;
// Few seeds: these tests read the pages, not the behaviour sentences' odds.
const result = buildWiki(beast, { seeds: 4 });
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
    .replace(/\s+/g, " ");
/** A section of a page: from its heading to the next. */
const section = (h: string, title: string): string => {
  const at = h.indexOf(`<h2>${title}</h2>`);
  if (at < 0) return "";
  const end = h.indexOf("<h2>", at + 4);
  return h.slice(at, end < 0 ? undefined : end);
};
const cases = pages.filter(([p]) => p.startsWith("cases/") && p !== "cases/index.html");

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
    const flags = html("flags.html");
    const act2 = flags.indexOf("<h2>Act 2</h2>");
    expect(act2).toBeGreaterThan(0);
    expect(flags.indexOf("The Copier")).toBeGreaterThan(act2);
    expect(shown(flags)).toContain("Set by going past The Copier's stop on the map.");
    expect(shown(flags)).not.toContain("closing");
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
    expect(shown(html("enemies/beast-monitor.html"))).toContain("Role Hard");
    expect(shown(html("examples/prize-move.html"))).toContain("Your cards used up:");
  });

  it("link only a thing's own count to Counted, never Hype's or a head's (looker-screen 8)", () => {
    const counted = pages.flatMap(([, h]) => [...h.matchAll(/<a [^>]*data-tip="t:grit"[^>]*>([^<]*)<\/a>/g)].map((m) => m[1]));
    expect(counted.length).toBeGreaterThan(0);
    expect(counted.every((w) => w === "Counted" || w === "counts" || w === "count")).toBe(true);
    for (const [path, h] of pages) expect(h, path).not.toMatch(/A <a [^>]*data-tip="t:grit"[^>]*>count<\/a> you build/);
  });

  it("read a move's name as a name, not a sentence of terms (looker-screen 8)", () => {
    expect(html("enemies/beast-a2-white.html")).toContain('<span class="intent">Stare at the Door 9</span>');
  });

  it("show the game's parts on fights, things and the manual (looker-rules F9, F10)", () => {
    expect(html("cases/beast-laundry.html")).toContain("<h2>Bonus</h2>");
    expect(shown(section(html("enemies/beast-counting.html"), "In the cage"))).toMatch(/It counts: after each of its moves its count rises by 1/);
    const manual = html("manual.html");
    for (const t of ["The map", "The starter deck", "Hard", "Trophies"]) expect(manual, t).toContain(`<h2>${t}</h2>`);
    expect(shown(section(manual, "Hard"))).toContain("of their nerve, rounded up");
  });

  it("give a mechanic's page in its glossary entry, and no kind with no term (looker-screen 13, 14)", () => {
    const g = html("glossary.html");
    expect(g).not.toContain('id="symbol"');
    expect(shown(g)).toContain("Its push is its own, whatever its class.");
    expect(shown(g)).not.toContain("A status on a chip is the status's own icon");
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
    expect(html("cards/beast-prize.html")).toMatch(/<img src="\.\.\/art\/card\.the_prize\.webp" data-art="card\/the_prize"/);
    for (const [path, h] of cases) expect(h, path).toMatch(/<div class="place"><span class="pic[^"]*"><img src="\.\.\/art\/bg\.[a-z_]+\.[a-z_]+\.png" data-art="bg\//);
    for (const [path, h] of pages) for (const m of h.matchAll(/<img src="(?:\.\.\/)*(art\/[^"]+)"/g)) expect(result.art.has(m[1]!), path).toBe(true);
  });
});

describe("pictures", () => {
  it("fill only the keys with a final, from any depth, and the link check takes the carried files", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-finals-"));
    try {
      mkdirSync(join(dir, "gloss"));
      writeFileSync(join(dir, "gloss", "card.the_prize.webp"), "");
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
});

describe("the site's script", () => {
  const siteJs = result.files.get("assets/site.js")!;
  const tipsJs = result.files.get("assets/tips.js")!;

  it("holds an explanation, lets the pointer into it and nests the words inside it (looker-screen 4)", () => {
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

    word.fire("mouseover");
    expect(tip.hidden).toBe(false);
    // The pointer moves into it: it stays.
    tip.fire("mouseover");
    page.tick();
    expect(tip.hidden).toBe(false);
    // A right click holds it; a word inside it opens its own beside it.
    expect(tip.fire("contextmenu").defaultPrevented).toBe(true);
    expect(tip.classList.contains("held")).toBe(true);
    const inner = tip.querySelector("[data-tip]")!;
    expect(inner).not.toBeNull();
    inner.fire("mouseover");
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

  /** The enemy gallery at an address: its search, its intents filter, its Act toggle and count, and its tiles. */
  const gallery = (search: string) => {
    const page = fakePage(search);
    const main = page.body.appendChild(page.make("main"));
    const form = main.appendChild(page.make("form"));
    form.setAttribute("data-gallery-for", "enemies");
    form.appendChild(page.make("input")).setAttribute("data-f", "q");
    form.appendChild(page.make("select")).setAttribute("data-f", "icon");
    form.appendChild(page.make("input")).setAttribute("data-spoilers", "");
    const count = form.appendChild(page.make("output"));
    count.setAttribute("data-count", "");
    const grid = main.appendChild(page.make("ul"));
    grid.id = "enemies";
    for (const m of html("enemies/index.html").matchAll(/<li class="g-item( spoils)?" data-name="([^"]*)" data-text="([^"]*)"[^>]*data-icon="([^"]*)"/g)) {
      const li = grid.appendChild(page.make("li"));
      li.className = `g-item${m[1] ?? ""}`;
      li.setAttribute("data-name", m[2]!);
      li.setAttribute("data-text", m[3]!);
      li.setAttribute("data-icon", m[4]!);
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
