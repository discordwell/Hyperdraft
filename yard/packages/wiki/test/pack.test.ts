// HO-B (HN's check, named 4: "a wiki for a new game is the first game's manual"): the manual opened on "You play Augie
// Sloane, an ex-cop working as a detective in Harrow, 1931" and laid out the first game's chapters for every game, and
// the pages told every game of the Fence, the lead board and Drunk's table. A game's wiki is now built from what it
// declares (pack.ts): its pack, its modules' own rules, its statuses and its words; the first game's lines are its own
// data (noir/), and its wiki is built byte for byte as before (the build's diff, yard/notes/harness-HO-b.md).

import { describe, expect, it } from "vitest";
import type { Game } from "@yard/core";
import { CHASSIS_WORDS, CLASSIC_STATUSES, modulesOf, ownStatus } from "@yard/core";
import { noir } from "@yard/content-noir";
import { cairn, echo, fixture } from "../../sim/test/contract/fixture.ts";
import { wikiFrom } from "../bin/which-game.ts";
import { readManifest } from "../../core/node/manifest.ts";
import { buildWiki } from "../src/build.ts";
import { asCited } from "../src/cases.ts";
import { noirOwn } from "../src/noir/own.ts";
import { packBook, packSource, packWiki } from "../src/pack.ts";
import type { GameTerms } from "../src/registry.ts";
import { thingNames } from "../src/registry.ts";
import { unmetRows } from "../src/said.ts";
import { simulateFights } from "../src/simulate.ts";
import type { PackWikiData } from "../src/pack.ts";
import { visibleText } from "../src/site/html.ts";

const SEEDS = 20;
/** The contract's fixture game, under its own words: a hero, a fight, a card that stays in play, none of them the first game's. */
const keep: Game = { ...fixture, words: { ...CHASSIS_WORDS, hero: "Tamsin", fight: "bout", power: "Fixture" } };
const DIFFER: PackWikiData["differ"] = { lede: "Bouts are won by stacking stones.", standard: ["You draw a hand each turn."], different: [{ title: "The cairn", text: "Cards are stacked, not played.", rules: [1] }] };

/** Every sentence the first game's wiki says in its own words: its manual's paragraphs and every line of its pages. */
function firstGameLines(): string[] {
  const cite = { rule: (n: number) => `rule ${n}`, refs: (ns: readonly number[]) => ns.join(", ") };
  const l = noirOwn.lines;
  const said = [l.relics, l.cards, l.rarity(cite), l.intents(cite), l.drawnAs(cite), l.cases(cite), l.caseFold(1), l.people, l.examples];
  return said.flatMap((s) => s.split(/(?<=[.;:])\s+/)).map((s) => s.replace(/\*\*/g, "").trim()).filter((s) => s.length > 12);
}

/** The first game's own names: its hero, its place and year, its shop, its risk, its title. */
const FIRST_GAME_NAMES = ["Augie", "Sloane", "Harrow", "1931", "Fence", "lead board", "Drunk", "Hangover", "Her Mark", "Habit"];

describe("a new game's wiki, from what it declares", () => {
  const built = buildWiki(packWiki({ title: "The Cairn", hook: "Stack the stones before the tide.", game: keep }, { differ: DIFFER }), { seeds: SEEDS });
  const text = [...built.files].map(([p, t]) => (p.endsWith(".html") ? visibleText(t) : t)).join("\n");

  it("passes its own checks", () => {
    expect(built.checks.filter((c) => !c.ok).map((c) => `${c.id}: ${c.details.join("; ")}`)).toEqual([]);
  });

  it("says nothing of the first game's: none of its names and none of its own sentences", () => {
    for (const name of FIRST_GAME_NAMES) expect(text, name).not.toContain(name);
    for (const line of firstGameLines()) expect(text, line).not.toContain(line);
  });

  it("opens its manual on its own hero and title, and quotes its modules' rules, each module a chapter", () => {
    const md = built.files.get("manual.md")!;
    expect(md.split("\n")[0]).toBe("# The Cairn: the manual");
    expect(md).toContain("You play Tamsin.");
    for (const m of [cairn, echo]) for (const r of m.rules) expect(md).toContain(r.text);
    expect(md).toContain(`## ${"Cairn"}`);
  });

  it("names a fight, a card that stays in play and its sections by its own words", () => {
    expect(built.files.get("cases/index.html")).toContain("<h1>Bouts</h1>");
    expect(text).toContain("Fixture");
    expect(packBook(keep, { cairn: "The stack" }).sections.map((s) => s.title)).toEqual(["The stack", "Echo"]);
  });

  // Regression (ask only-skating T4-wiki-rules-at): the rule book read each module's `rules`, so a wiki built on a game
  // whose tuning a module reads (`rulesAt`: a fork arm, a variant) said the untuned rule.
  it("says each module's rules as the game's tuning plays them", () => {
    const tuned = { ...cairn, rulesAt: () => cairn.rules.map((r, i) => (i === 0 ? { ...r, text: "Stack up to two stones a turn." } : r)) };
    const book = packBook({ ...keep, rules: { ...keep.rules, mechanics: { ...keep.rules.mechanics, defining: tuned } } } as Game);
    expect(book.rules[0]!.text).toBe("Stack up to two stones a turn.");
    expect(packBook(keep).rules[0]!.text).toBe(cairn.rules[0]!.text);
  });

  it("lists each of its statuses in its glossary, with its genre word where its behaviour is that word's", () => {
    const glossary = visibleText(built.files.get("glossary.html")!);
    expect(glossary).toContain("Familiar as Strength");
    expect(glossary).toContain("Familiar as Vulnerable");
  });

  // Regression (the fourth game's W1, 2026-12-21): its glossary listed Grit and Bleeding, which its table carries for
  // readers outside core and nothing in the game gives or says, as its in-game ask file does not.
  it("leaves out of a registry game's glossary each status row a player never meets", () => {
    const registry: GameTerms = { game: "fixture", names: thingNames(keep), terms: [] };
    const unmet = unmetRows(keep, registry, "The Cairn");
    expect(unmet.length).toBeGreaterThan(0);
    const statuses = (t?: GameTerms) => packSource({ title: "The Cairn", game: keep }, { differ: DIFFER }, t).wiki.terms.filter((x) => x.kind === "status").map((x) => x.id);
    expect(statuses(registry).filter((id) => unmet.includes(id))).toEqual([]);
    expect(statuses()).toEqual(expect.arrayContaining(unmet));
  });

  it("gives the questions a term's page answers in its glossary entry, after its lines, and none to an entry without", () => {
    const word = (id: string, name: string) => ({ id, name, kind: "term" as const, short: `What ${name} is.`, page: [`${name} is stacked.`], rules: [], makes: [], reads: [] });
    const asked: GameTerms = { game: "fixture", terms: [word("cairn", "Cairn"), word("tide", "Tide")], questions: { "t:cairn": [{ id: "cairn-tide", q: "Does the Tide take a stone?", a: "No. The stones stay as they are." }] } };
    const html = buildWiki(packWiki({ title: "The Cairn", game: keep }, { differ: DIFFER }, asked), { seeds: 4 }).files.get("glossary.html")!;
    const entry = (id: string) => html.slice(html.indexOf(`id="t-${id}"`)).split('<div class="gl-entry"')[0]!;
    expect(visibleText(entry("cairn"))).toMatch(/Cairn is stacked\..*Does the Tide take a stone\?.*No\. The stones stay as they are\./su);
    expect(html.match(/class="gl-asked"/g)).toHaveLength(1);
    expect(entry("tide")).not.toContain("gl-asked");
  });
});

// Regression (the fourth game's W1, 2026-12-21, L112): its starter deck page said every run starts with its ten cards,
// and never that the run opens on a choice of three more.
// Regression (2026-12-23): Only Skating's rules page and its manual, which promises nothing past Act 1, told how to earn
// the game's other end.
describe("a rule that gives the game's end away", () => {
  const [whole, part] = [cairn.rules[0]!, echo.rules[0]!];
  const from = part.text.slice(Math.ceil(part.text.length / 2)).replace(/^\S*\s/, "");
  const built = buildWiki(packWiki({ title: "The Cairn", game: keep }, { differ: DIFFER, own: { held: { rules: { [whole.id]: true, [part.id]: from } } } }), { seeds: 1 });

  it("stands behind a press on its page, and in the manual not at all", () => {
    const rules = [...built.files].filter(([p]) => p.startsWith("rules/")).map(([, html]) => html).join("\n");
    const open = visibleText(rules.replace(/<details class="spoiler">.*?<\/details>/gs, ""));
    const md = built.files.get("manual.md")!;
    for (const held of [whole.text, from]) {
      expect(visibleText(rules)).toContain(held);
      expect(open).not.toContain(held);
      expect(md).not.toContain(held);
    }
    expect(md).toContain(part.text.slice(0, part.text.length - from.length).trimEnd());
    expect(built.checks.find((c) => c.id === "manual")!.ok).toBe(true);
  });
});

describe("the starter deck page of a game whose run opens on a choice of cards", () => {
  it("says when the choice comes, how many it offers, and which cards it offers them from", () => {
    const [a, b, c] = Object.values(keep.content.cards).filter((d) => d.type !== "junk" && !keep.content.starterDeck.includes(d.id));
    const choosing: Game = { ...keep, content: { ...keep.content, firstChoice: { at: "start", cards: [a!.id, b!.id, c!.id], draw: 2 } } };
    // The page's words as read: a linked name's words before the comma or stop after it.
    const page = visibleText(buildWiki(packWiki({ title: "The Cairn", game: choosing }, { differ: DIFFER }), { seeds: 4 }).files.get("starter.html")!).replace(/ ([,.])/g, "$1");
    expect(page).toContain(`Before the first bout, you are offered 2 of these cards and may add one to your deck: ${a!.name}, ${b!.name} and ${c!.name}.`);
    expect(page).not.toContain("partner");
    const plain = visibleText(buildWiki(packWiki({ title: "The Cairn", game: keep }, { differ: DIFFER }), { seeds: 4 }).files.get("starter.html")!);
    expect(plain).not.toContain("you are offered");
    const paired: Game = { ...keep, content: { ...keep.content, firstChoice: { at: "start", cards: [a!.id, b!.id], partners: { [a!.id]: [{ card: b!.id }, { card: c!.id }] } } } };
    const said = visibleText(buildWiki(packWiki({ title: "The Cairn", game: paired }, { differ: DIFFER }), { seeds: 4 }).files.get("starter.html")!).replace(/ ([,.;])/g, "$1");
    expect(said).toContain(`Each comes with a partner, and you add both: ${a!.name} with ${b!.name} or ${c!.name}.`);
  });
});

describe("a module's rules for a game whose words name no rules", () => {
  it("are told without the first game's rule numbers", () => {
    expect(asCited(keep, "Spend up to your limit; their symbols go onto the steps (rules 21-29).")).toBe("Spend up to your limit; their symbols go onto the steps.");
    expect(asCited(keep, "Turn 4 (rule 178): one comes in (Goon, rule 176).")).toBe("Turn 4: one comes in (Goon).");
    expect(asCited(noir, "Turn 4 (rule 178).")).toBe("Turn 4 (rule 178).");
    const stub = packBook({ ...keep, rules: { ...keep.rules, mechanics: noir.rules.mechanics } });
    expect(stub.rules.map((r) => r.cites)).toEqual(modulesOf(noir).flatMap((m) => m.rules.map(() => [])));
  });
});

describe("a game's wiki module", () => {
  it("builds a game whose manifest names none from its own pack, under its own title", async () => {
    const got = await wikiFrom(readManifest("stub"), "a test");
    expect(got.from).toBe("pack");
    const md = buildWiki(got.game, { seeds: SEEDS }).files.get("manual.md")!;
    expect(md.split("\n")[0]).toBe(`# ${readManifest("stub").title}: the manual`);
    expect(md).toContain("You play the hero.");
    for (const name of FIRST_GAME_NAMES.filter((n) => n !== "Drunk")) expect(md, name).not.toContain(name);
  });

  it("may cite a rule by its own id where it says how the game differs, as its terms do", () => {
    const [first, second] = packBook(keep).rules;
    const differ = { ...DIFFER!, different: [{ title: "The cairn", text: "Cards are stacked, not played.", rules: [first!.id!, second!.n, "no.such-rule"] }] };
    expect(packSource({ title: "The Cairn", game: keep }, { differ }).wiki.differ.different[0]!.rules).toEqual([first!.n, second!.n]);
  });
});

describe("the wiki's simulated fights", () => {
  it("play a game's own statuses: a foe that puts on a status the classic four do not hold", () => {
    // HO-B: the simulator kept only the game's content and rules, so a status of the game's own table (the second
    // game's Rise) was not one the simulated game stated, and its wiki did not build.
    const dummy = Object.values(keep.content.enemies)[0]!;
    const rise = { op: "applyStatus", status: ownStatus("rise"), stacks: 1, target: { sel: "self" } } as const;
    const swing = dummy.pattern.actions[0]!;
    const rising = { ...dummy, pattern: { ...dummy.pattern, actions: [{ ...swing, effect: [...swing.effect, rise] }, ...dummy.pattern.actions.slice(1)] } };
    const game: Game = { ...keep, statuses: [...CLASSIC_STATUSES, { id: "rise", behaviour: "hitBonus", ticks: "never", name: "Rise" }], content: { ...keep.content, enemies: { ...keep.content.enemies, [dummy.id]: rising } } };
    expect(() => simulateFights(game, 5)).not.toThrow();
  });
});

// beast W1: the manual's first line gave the Beast "70 nerve left" and "20 gold", a thing's health word and the first
// game's money, where its words name the hero's health "health" and its money "prize money".
describe("the manual's start, in the game's words", () => {
  it("gives the hero's health and the money by the game's words for them", () => {
    const words = { ...keep.words, heroHealth: "health", health: "nerve left", money: "prize money" };
    const built = buildWiki(packWiki({ title: "The Cairn", game: { ...keep, words } }, { differ: DIFFER }), { seeds: 4 });
    const start = built.files.get("manual.md")!.split("\n").find((l) => l.includes("You start with"))!;
    const eco = keep.content.economy;
    expect(start).toContain(`${eco.maxHp} health (also your maximum), ${eco.startGold} prize money and`);
    // A foe's tile gives its health by the foe's word; a fight's pay gives the money and the hero's heal by theirs.
    const pages = [...built.files].filter(([p]) => p.endsWith(".html")).map(([, html]) => visibleText(html)).join("\n");
    expect(pages).not.toMatch(/\d HP\b|\d gold\b|heal \d+ nerve left/);
    expect(pages).toMatch(/· \d+ nerve left/);
    expect(pages).toMatch(/\d+ prize money; heal \d+ health/);
  }, 120_000);
});

// beast W1: a game whose modules mark no rule as one of the order of play got an "Order of play" page with nothing on
// it, linked from the rules page.
describe("the order of play", () => {
  it("is neither built nor linked for a game with no rule of the order of play", () => {
    const built = buildWiki(packWiki({ title: "The Cairn", game: keep }, { differ: DIFFER }), { seeds: 4 });
    expect(built.files.has("order.html")).toBe(false);
    for (const [p, html] of built.files) if (p.endsWith(".html")) expect(html, p).not.toContain("order.html");
  }, 120_000);
});
