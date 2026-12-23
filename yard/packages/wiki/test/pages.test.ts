// What the player sees on the built pages. Regressions from the wiki-v2 look (2026-12-06), each named by its defect.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { buildWiki } from "../src/build.ts";
import { foesOf } from "../src/cases.ts";
import { slugOf } from "../src/glossary.ts";
import { loadSource, wikiGame } from "../src/game.ts";
import { buildModel } from "../src/model.ts";
import type { CardFacts } from "../src/model.ts";
import type { Act, RunPlan, Thing } from "../src/plan/plan.ts";
import { planFaults } from "../src/plan/plan.ts";
import { foesSaid } from "../src/plan/words.ts";
import { loadNoExample, loadRules } from "../src/rules.ts";
import { esc } from "../src/site/html.ts";
import { cardPage } from "../src/site/pages.ts";

const result = buildWiki(wikiGame, { seeds: 20 });
const model = buildModel(loadSource(), loadRules(), loadSource().examples, loadNoExample());
const html = (path: string) => {
  const h = result.files.get(path);
  if (h === undefined) throw new Error(`no page ${path}`);
  return h;
};
const tips = result.files.get("assets/tips.js")!;
/** HTML with every link, with its words, cut out. */
const outsideLinks = (h: string) => h.replace(/<a\b[\s\S]*?<\/a>/g, " ");

describe("Her Mark player guide", () => {
  it("explains the play or spend decision and links to the quick start", () => {
    const home = html("index.html");
    expect(home).toContain('class="lead-tile" href="differ.html"');
    expect(home).toContain("spend it for symbols at no energy cost");
    expect(home).toContain("Fill the last step to close the case");
    expect(home).toContain("RECORD RUNS");
    expect(html("differ.html")).toContain("<h1>Quick start</h1>");
  });

  // Regression (the fourth game's W1, 2026-12-21): its hook "*somebody* keeps sending monsters" showed its asterisks on
  // the home page, where its title page shows the word emphasised.
  it("shows the hook's *word* emphasised under the title, as the game's title page does", () => {
    const source = wikiGame.source();
    const hooked = buildWiki({ ...wikiGame, source: () => ({ ...source, wiki: { ...source.wiki, tagline: "Night one: *somebody* sends <monsters>." } }) }, { seeds: 4 });
    expect(hooked.files.get("index.html")).toContain("Night one: <em>somebody</em> sends &lt;monsters&gt;.");
  });

  // The home page's tab read "Harrow, 1931 · Harrow, 1931" (2026-12-20): a page titled as the site names it once.
  it("names the game once in the home page's tab, and a page with its own title before the game's", () => {
    expect(/<title>(.*?)<\/title>/.exec(html("index.html"))![1]).toBe("Harrow, 1931");
    expect(/<title>(.*?)<\/title>/.exec(html("differ.html"))![1]).toBe("Quick start · Harrow, 1931");
  });

  it("keeps guides reachable from nested pages without repeated glossary filler", () => {
    const cards = html("cards/index.html");
    expect(cards).toContain('href="../glossary.html">Glossary</a>');
    expect(cards).toContain('href="../examples/index.html">Examples</a>');
    expect(html("glossary.html")).not.toContain("Only in Her Mark");
    expect(tips).not.toContain("Only in Her Mark");
  });
});

describe("intent icons (defect 3: the chips had no name, tooltip, link or key)", () => {
  it("every chip on an enemy's page links to its meaning and shows it on hover", () => {
    for (const e of model.enemies) {
      const page = html(`enemies/${e.slug}.html`);
      const list = page.slice(page.indexOf('<ul class="intents">'), page.indexOf("</ul>", page.indexOf('<ul class="intents">')));
      const chips = [...list.matchAll(/<(a|span) [^>]*class="chip chip-[^"]*"[^>]*>/g)].map((m) => m[0]);
      expect(chips.length, e.def.name).toBeGreaterThan(0);
      for (const c of chips) {
        expect(c, e.def.name).toMatch(/^<a href="\.\.\/glossary\.html#[it]-[\w-]+"/);
        const tip = /data-tip="([^"]+)"/.exec(c)?.[1];
        expect(tips, `${e.def.name}: ${tip}`).toContain(`"${tip}":`);
      }
    }
  });

  // The words table (2026-12-09) cut the line under the weapons' titles ("{n} damage to you, before your Block."):
  // the name says it (BUILD-WORDS W7).
  const TITLE_ONLY = new Set(["fist", "knife", "club", "hook", "bite", "bottle", "gun", "reach", "hatchet"]);
  it("the Keywords page keys every icon an enemy shows, each with its name and line, or its name alone where that says it", () => {
    const page = html("glossary.html");
    expect(page).toContain('id="intents"');
    expect(model.intentIcons.length).toBeGreaterThan(10);
    for (const i of model.intentIcons) {
      expect(page, i.glyph).toContain(`id="i-${i.glyph}"`);
      if (!TITLE_ONLY.has(i.glyph)) expect(i.line, i.glyph).not.toBe("");
      expect(i.line, i.glyph).not.toMatch(/[{}]/);
    }
    expect(model.intentIcons.find((i) => i.glyph === "hook")?.name).toBe("Hook");
  });

  it("chips inside an enemy's tile, itself a link, show their tooltip without a link of their own", () => {
    const gallery = html("enemies/index.html");
    const tile = gallery.slice(gallery.indexOf('<a class="tile-enemy"'), gallery.indexOf("</a>", gallery.indexOf('<a class="tile-enemy"')));
    expect(tile).toMatch(/<span class="chip chip-\w+" data-tip="[it]:[\w-]+">/);
  });
});

describe("pictures (defect 4: the Debtor, Hale's Shadow, now Ashworth's Reflection, and the Runner)", () => {
  // The words build (BUILD-WORDS W7, 2026-12-09): the Debtors wear strangers' faces and carry no names.
  it("draws the Debtor as the strangers it wears in a fight, and names none of them", () => {
    const page = html("enemies/debtor.html");
    expect(page).toMatch(/<img data-art="char\/debtor_yard_man_\d\/idle" alt="Debtor"/);
    expect(page).not.toContain('data-art="char/mugger/idle" alt="Debtor"');
    for (const name of ["June Lacey", "Leon Hatch", "Fritz Haller", "Stanley Kowalczyk", "A yard man"]) expect(page, name).not.toContain(name);
  });

  // Art top-up 4 (the maintainer's late notes, 2026-12-07 22:55) painted Hale's Shadow its own figure; C10 (Her Mark 4c)
  // retired it for Ashworth's Reflection, drawn on Ashworth's figure and silvered by the client (its shade table).
  it("draws Ashworth's Reflection under its own art key, silvered, and Ashworth with no shade", () => {
    const page = html("enemies/ashworths-reflection.html");
    expect(page).toContain('data-art="char/ashworths_reflection/idle"');
    expect(page).toContain("shade-ashworths-reflection");
    expect(html("enemies/ashworth.html")).not.toContain("shade-ashworth");
  });

  it("draws the Runner from its own figure, and says no enemy wears another's", () => {
    expect(html("enemies/runner.html")).toContain('data-art="char/runner/idle"');
    expect(html("enemies/runner.html")).not.toContain("Drawn with the <a");
    expect(html("enemies/pickpocket.html")).not.toContain("is drawn with this figure");
  });
});

describe("people (defect 5)", () => {
  const page = html("people.html");

  it("gives everyone a picture, a figure or the place they are painted into where there is no portrait", () => {
    expect(page).not.toContain("pic-none");
    // Art top-up 4 painted the trapped sandhog, who was the place he is painted into (Section Four) before.
    for (const id of ["driver", "men_in_the_forms", "trapped_sandhog", "foreman"]) expect(page, id).toContain(`data-art="person/${id}"`);
  });
  // Regression (2026-12-22): whoever was painted a face after the first cast stood in a figure drawn as small as a face.
  it("shows whoever has a face of their own by it", () => {
    for (const id of ["frankie", "madame_zofia", "mr_laszlo"]) expect(page, id).toContain(`data-art="bust/${id}"`);
  });

  it("lists you, your client and every name a fight shows with a portrait", () => {
    for (const name of ["Augie Sloane", "Ida Pruitt", "Leon Hatch"]) expect(page, name).toContain(`<span class="tp-name">${name}</span>`);
    expect(page).toMatch(/Fritz Haller<\/span><\/span><div class="person-body"><p class="small">Shown over <a [^>]*>Mugger<\/a>/);
  });

  it("tells same-named cases apart, and counts one person as a person", () => {
    for (const m of page.matchAll(/<p class="small">In (.*?)\.<\/p>/g)) {
      const labels = [...m[1]!.matchAll(/>([^<]+)<\/a>/g)].map((x) => x[1]);
      expect(new Set(labels).size, m[1]).toBe(labels.length);
    }
    expect(page).not.toMatch(/\b1 people\b/);
  });
});

describe("links (defect 6: names outside links)", () => {
  it("links a case's starting enemies, its notes' rules and every name in an on-fill line", () => {
    const page = html("cases/the-ledger-cage.html");
    const starts = /<dt>Starts with<\/dt><dd>(.*?)<\/dd>/s.exec(page)![1]!;
    expect(starts).toContain('data-tip="e:ragman"');
    const fill = /<span class="on-fill">(.*?)<!--\/on-fill-->/s.exec(page)![1]!;
    expect(fill).toContain('data-tip="e:debtor"');
    expect(outsideLinks(fill)).not.toMatch(/Debtor|Ragman/);
  });

  // The words table (2026-12-09) words the cufflink's flag to you, with no case in it; Hale's page named the choir until
  // C10 retired him (Her Mark 4c). The Choristers' page names their case in its swap's sentence.
  it("links a case named in a sentence as a place", () => {
    expect(html("enemies/chorister.html")).toMatch(/<a [^>]*data-tip="k:the-athenaeum-choir">The Athenaeum Choir<\/a>/);
  });

  it("links the names in the manual's tables", () => {
    const tables = [...html("manual.html").matchAll(/<table[\s\S]*?<\/table>/g)].map((m) => m[0]).join("");
    expect(outsideLinks(tables)).not.toMatch(/<td>(?:Jab|Duck|Pickpocket|Mugger)<\/td>/);
  });

  it("links every card an example's deck names", () => {
    for (const v of model.examples) {
      const page = html(`examples/${slugOf(v.example.id)}.html`);
      const setup = /<ul class="setup">([\s\S]*?)<\/ul>/.exec(page)![1]!;
      for (const c of model.cards) if (v.cards.has(c.def.id) && setup.includes(c.def.name)) expect(setup, `${v.example.id}: ${c.def.name}`).toContain(`data-tip="c:${c.slug}"`);
    }
  });
});

describe("examples (defects 8 and 13)", () => {
  it("print no flag ids, no seed, and their result once", () => {
    for (const v of model.examples) {
      const page = html(`examples/${slugOf(v.example.id)}.html`);
      expect(page, v.example.id).not.toMatch(/\*\w+\*/);
      expect(page, v.example.id).not.toMatch(/Rolls not stated|seed \d/);
      // An example that plays nothing before its result shows no Play section (W1 r1, looker-screen 14).
      expect(page, v.example.id).not.toMatch(/<h2>Play<\/h2>\s*<ol class="script">\s*<\/ol>/);
      const play = /<ol class="script">([\s\S]*?)<\/ol>\s*<h2>Result/.exec(page)?.[1] ?? "";
      const text = (h: string) => h.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
      const result = text(/<p class="caption">([\s\S]*?)<\/p>/.exec(page)![1]!).trim();
      // The last thing played is never the result's own check: that check is the Result.
      const lastItem = play.slice(play.lastIndexOf('<li class="ex-'));
      if (result !== "" && lastItem.startsWith('<li class="ex-check">')) expect(text(lastItem), v.example.id).not.toContain(result);
    }
  });

  it("show the case's place, its enemies and the cards played", () => {
    const page = html("examples/wine-cellar.html");
    expect(page).toContain('data-art="bg/case/');
    expect(page).toContain('class="tile-enemy"');
    expect(page).toContain("Cards it plays or spends");
  });

  it("a starter card lists only the examples that play, spend or choose it", () => {
    const jab = model.cards.find((c) => c.def.name === "Jab")!;
    const listed = [...html(`cards/${jab.slug}.html`).matchAll(/<li><a href="\.\.\/examples\/([\w-]+)\.html"/g)].map((m) => m[1]);
    const playing = model.examples.filter((v) => v.played.has(jab.def.id) && v.act !== 3).map((v) => slugOf(v.example.id));
    expect(listed).toEqual(playing);
    expect(listed.length).toBeLessThan(model.examples.filter((v) => v.cards.has(jab.def.id) && v.act !== 3).length);
  });
});

describe("tabs and spoilers (defects 12 and 16)", () => {
  it("names every case page's tab apart", () => {
    const titles = model.cases.map((c) => /<title>(.*?)<\/title>/.exec(html(`cases/${c.slug}.html`))![1]);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("hides Act 3 alone, on the cases index as on the enemy gallery", () => {
    const page = html("cases/index.html");
    const last = Math.max(...noir.content.acts.map((a) => a.act));
    expect(page).toContain("<h2>Act 1</h2>");
    expect(page).toContain(`<summary><span class="stamp">Spoiler</span> Act ${last}:`);
    expect(page).not.toContain('<summary><span class="stamp">Spoiler</span> Act 1:');
  });

  // Regression (2026-12-22, hyperdraft's readers of Delve!): the tile of a fight said its name and its kind alone.
  it("names the foes of each fight with their health on its tile", () => {
    const page = html("cases/index.html");
    for (const c of model.cases) {
      const tile = new RegExp(`<a href="[^"]*${c.slug}\\.html" class="tile-case">[\\s\\S]*?</a>`).exec(page)![0];
      const foes = foesOf(noir, c.def);
      if (foes.length === 0) expect(tile, c.slug).not.toContain("tc-foes");
      else expect(tile, c.slug).toContain(`<span class="tc-foes">${foesSaid(c.def.name, foes, { health: "HP", named: (f) => esc(f.name), say: esc })}</span>`);
    }
  });

  it("says rule for one rule", () => {
    expect(html("rules/index.html")).not.toMatch(/>1 rules</);
  });
});

// Asked by Delve!'s builder (2026-12-22): a card's page ended in a strip of other cards of its rarity, which said nothing of it.
describe("where a card comes from, on its own page", () => {
  const [card, beside, start, story] = model.cards.filter((c) => c.def.type !== "junk") as [CardFacts, CardFacts, CardFacts, CardFacts];
  const foe = model.enemies[0]!;
  const id = (c: CardFacts): string => `c:${c.def.id}`;
  const thing = (c: CardFacts, more: Partial<Thing> = {}): Thing => ({ id: id(c), kind: "card", name: c.def.name, rarity: c.def.rarity, forms: [{ text: c.text }], ...more });
  const count = { least: 1, most: 1, mean: 1 };
  const act = (n: number): Act => ({
    name: `Act ${n}`,
    holds: { fight: count },
    ways: [{ name: "The usual way", stops: ["fight"] }],
    who: { fight: [{ name: foe.def.name, chance: 1, page: `e:${foe.def.id}`, ...(n === 1 ? {} : { offers: [{ how: "given" as const, draws: [{ pool: "one" }] }] }) }] },
  });
  const plan: RunPlan = {
    game: "toy", title: "Toy", kinds: [{ id: "card", one: "card", many: "cards" }],
    things: [thing(card), thing(beside), thing(start, { from: "You start with four." }), thing(story, { hidden: true, from: "Won from the ferryman." })],
    pools: { two: { holds: [{ id: id(card) }, { id: id(beside) }] }, one: { holds: [{ id: id(beside) }] } },
    stops: [{ id: "fight", name: "Fight", as: "fight", offers: [{ how: "choose", draws: [{ pool: "two" }] }] }],
    acts: [act(1), act(2)],
  };
  const said = (h: string): string => h.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  const of = (c: CardFacts): string => ((page) => page.slice(page.indexOf("<h2>How ")))(cardPage(model, c, plan));

  it("gives its chance by the end of each act, what can bring it and how often, and the way to the plan of a run", () => {
    expect(planFaults(plan)).toEqual([]);
    expect(said(of(card))).toMatch(/^ How often you meet it Act 1 50% End 75% Yours to take by the end of the act, going the usual way\. Plan a run to see it along your own\. How often one of them has it Act 1 Act 2 Fight You choose 50% 50% /);
    expect(of(card)).toContain(`href="../plan.html#${encodeURIComponent(id(card))}">Plan a run</a>`);
    // A foe that brings one is the way to its own page.
    expect(said(of(beside))).toContain(` ${foe.def.name} At random 100% `);
    expect(of(beside)).toContain(`<a href="../enemies/${foe.slug}.html">${esc(foe.def.name)}</a>`);
    expect(cardPage(model, card, plan)).not.toMatch(/<h2>More /);
    // Without a plan it keeps the strip.
    expect(cardPage(model, card)).toMatch(/<h2>More [^<]+<\/h2><ul class="strip">/);
  });

  it("says how one that no stop offers comes, and keeps one the story brings behind a press", () => {
    expect(said(of(start))).toMatch(/^ How it comes to you You start with four\. /);
    expect(of(story)).toMatch(/<details class="spoiler"><summary>.*?The story brings it\.<\/summary><div class="spoiler-body"><p>Won from the ferryman\.<\/p>/);
    expect(said(of(story).replace(/<details[\s\S]*?<\/details>/g, " "))).not.toContain("ferryman");
  });
});
