// The pages of any game's wiki, built from what the game declares (src/pack.ts): they pass their own checks, speak in the
// game's own words and of nothing of the first game's, and hold back what is still a surprise. On the contract's fixture,
// given three acts. Each game's own wiki in the game is entries/*.test.ts's.

import { existsSync, readFileSync } from "node:fs";
import { Script } from "node:vm";
import { expect, it } from "vitest";
import type { ActNo, CaseDef, EnemyDef, ExampleSetup, FlagDef, Game, ModuleExample } from "@yard/core";
import { CHASSIS_WORDS, cardId, caseId, enemyId } from "@yard/core";
import { creditOf } from "@yard/protocol";
import { readManifest } from "../../core/node/manifest.ts";
import { cairn, echo, fixture } from "../../sim/test/contract/fixture.ts";
import { wikiFrom } from "../bin/which-game.ts";
import { buildWiki } from "../src/build.ts";
import type { BuildOptions } from "../src/build.ts";
import { paysText } from "../src/cases.ts";
import { slugOf } from "../src/glossary.ts";
import { noirOwn } from "../src/noir/own.ts";
import type { PackWikiData } from "../src/pack.ts";
import { packBook, packSource, packWiki } from "../src/pack.ts";
import type { RunPlan } from "../src/plan/plan.ts";
import type { GameTerms } from "../src/registry.ts";
import { thingNames } from "../src/registry.ts";
import { unmetRows } from "../src/said.ts";
import { visibleText } from "../src/site/html.ts";

const c = fixture.content, act = c.acts[0]!;
const dummy = c.enemies[enemyId("scaffold_dummy")]!, first = c.cases[caseId("scaffold_first")]!, STRIKE = cardId("scaffold_strike");
const foe = (id: string, name: string, met: ActNo): EnemyDef => ({ ...dummy, id: enemyId(id), name, acts: [met], pattern: { ...dummy.pattern, actions: dummy.pattern.actions.map((a) => ({ ...a, name: `${a.name} the Grave` })) as unknown as EnemyDef["pattern"]["actions"] } });
const keeper = foe("grave_keeper", "The Grave Keeper", 2), digger = foe("digger", "Digger", 3);
const fight = (id: string, name: string, met: ActNo, its: EnemyDef): CaseDef => ({ ...first, id: caseId(id), name, act: met, enemies: [{ ...first.enemies[0]!, enemy: its.id }] });
const barrow = fight("barrow", "The Long Barrow", 2, keeper), dusk = fight("dusk", "Diggers at Dusk", 3, digger);
const by = <T extends { readonly id: string }>(...xs: readonly T[]): Record<string, T> => Object.fromEntries(xs.map((x) => [x.id, x]));
/** The fixture with an act for each of three foes, under words of its own. */
const game = {
  ...fixture,
  words: { ...CHASSIS_WORDS, hero: "Tamsin", fight: "bout", power: "Fixture", heroHealth: "health", health: "nerve left", money: "prize money" },
  content: { ...c, acts: [act, { ...act, act: 2 }, { ...act, act: 3 }], enemies: { ...c.enemies, ...by(keeper, digger) }, cases: { ...c.cases, ...by(barrow, dusk) } },
} as unknown as Game;
const withContent = (more: Partial<Game["content"]>): Game => ({ ...game, content: { ...game.content, ...more } });
const DIFFER: PackWikiData["differ"] = { lede: "Bouts are won by stacking stones.", standard: ["You draw a hand each turn."], different: [{ title: "The cairn", text: "Cards are stacked, not played.", rules: [1] }] };
const build = (data: PackWikiData = {}, of: Game = game, opts: BuildOptions = { fights: false }, terms?: GameTerms) => buildWiki(packWiki({ title: "The Cairn", game: of }, { differ: DIFFER, ...data }, terms), opts);
type Built = ReturnType<typeof build>;
const html = (b: Built, path: string): string => b.files.get(path) ?? expect.fail(`no page ${path}`);
/** What a page says before anything on it is opened. */
const open = (page: string): string => visibleText(page.replace(/<title>.*?<\/title>|<details class="spoiler">.*?<\/details>/gs, ""));
const pages = (b: Built) => [...b.files].filter(([p]) => p.endsWith(".html"));
const naming = (b: Built, what: RegExp): string[] => [...b.files].filter(([, text]) => what.test(text)).map(([p]) => p);
const fails = (b: Built): string[] => b.checks.filter((x) => !x.ok).map((x) => `${x.id}: ${x.details.join("; ")}`);

// HO-B: "a wiki for a new game is the first game's manual": it opened on "You play Augie Sloane, an ex-cop".
it("passes its own checks, and says nothing of the first game's", () => {
  const b = build({}, game, { seeds: 20 }), said = pages(b).map(([, h]) => visibleText(h)).join("\n") + html(b, "manual.md");
  expect(fails(b)).toEqual([]);
  for (const name of ["Augie", "Sloane", "Harrow", "1931", "Fence", "lead board", "Drunk", "Hangover", "Habit"]) expect(said, name).not.toContain(name);
  const l = noirOwn.lines, cite = { rule: (n: number) => `rule ${n}`, refs: (ns: readonly number[]) => ns.join(", ") };
  const lines = [l.relics, l.cards, l.rarity(cite), l.intents(cite), l.drawnAs(cite), l.cases(cite), l.people, l.examples].flatMap((s) => s.split(/(?<=[.;:])\s+/)).filter((s) => s.length > 12);
  expect(lines.filter((line) => said.includes(line))).toEqual([]);
  for (const [path, js] of b.files) if (path.endsWith(".js")) expect(() => new Script(js), path).not.toThrow();
});

it("speaks in the game's own words, of its own rules as they are tuned and its cards as its module words them", () => {
  const b = build(), md = html(b, "manual.md"), said = pages(b).map(([, h]) => visibleText(h)).join("\n");
  expect(md).toContain("You play Tamsin.");
  for (const m of [cairn, echo]) for (const r of m.rules) expect(md).toContain(r.text);
  expect(md).toContain(`${c.economy.maxHp} health (also your maximum), ${c.economy.startGold} prize money`);
  expect(said).toMatch(/· \d+ nerve left/);
  expect(said).not.toMatch(/\d HP\b|\d gold\b|heal \d+ nerve left/);
  for (const tier of [0, 1]) expect(visibleText(html(b, `cards/${slugOf(STRIKE)}.html`))).toContain(cairn.cardText!(game, c.cards[STRIKE]!, tier));
  const tuned = { ...cairn, rulesAt: () => cairn.rules.map((r, i) => (i === 0 ? { ...r, text: "Stack up to two stones a turn." } : r)) };
  expect(packBook({ ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: tuned } } }).rules[0]!.text).toBe("Stack up to two stones a turn.");
});

// Pelagic, 2026-12-22: a card said neither its cost nor its body, and a hunter's strikes stood beside the module's own
// lines, a turn too weak. The Beast, the same day: only its hover said that the Grey Man has a card discarded.
it("says what the game's module says of a card, and its own lines on a foe in the place it gives them", () => {
  const { mechanics } = game.rules, cardHead = (_: unknown, d: { readonly id: string }, tier: number) => (d.id === STRIKE ? `${2 - tier} Glow` : null);
  const headed: Game = { ...withContent({ enemies: { ...game.content.enemies, [dummy.id]: { ...dummy, traits: [{ id: "field", name: "Field", says: "Every second card you play discards another" }] } } }), rules: { ...game.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, cardHead } } } };
  const b = build({ own: { enemyParts: (id) => (id === dummy.id ? [{ title: "Turn by turn", lines: ["On turn 1 it grows.", "Then it strikes for 5."], place: "moves" }] : []) } }, headed);
  expect(visibleText(html(b, `cards/${slugOf(STRIKE)}.html`))).toMatch(/2 Glow.*1 Glow/s);
  const its = visibleText(html(b, `enemies/${slugOf(dummy.id)}.html`));
  expect(its).toMatch(/Then it strikes for 5\..*Every second card you play discards another/s);
  expect(its).not.toContain("Swing");
});

// Pelagic's lead, 2026-12-22: only the last act's foes were folded, so who waits in Act 2 stood on the first page of enemies.
it("folds away each act from the one the game names, else the last alone", () => {
  const boxes = (b: Built) => [...html(b, "enemies/index.html").matchAll(/data-spoilers="(\d+)"/g)].map((m) => m[1]);
  const two = build({ foldsFrom: 2 }), last = build();
  expect([boxes(two), boxes(last)]).toEqual([["2", "3"], ["3"]]);
  for (const [b, def, kept] of [[two, keeper, true], [two, digger, true], [last, keeper, false], [last, digger, true]] as const) expect(open(html(b, `enemies/${slugOf(def.id)}.html`)).includes(def.name), def.name).toBe(!kept);
});

// 2026-12-25: a room of the Beast's left its maps and stayed for the runs saved in it. Its foes were on the list of those nobody
// meets, the wiki played its fight without them, and the game was built with no wiki in it.
it("tells of no foe a run meets no more, nor of the fight that holds him", () => {
  const b = build({ undealt: [digger.id] });
  expect([naming(b, /digger|dusk/i), fails(b)]).toEqual([[], []]);
});

// 2026-12-22, one who planned a run from the wiki: "You went into SCP-3125's room after the Doorman" stood open under Act 1.
// 2026-12-23: Only Skating's rules and its manual told how to earn the game's other end.
it("keeps a flag and a rule that give the end away behind a press, and the rule out of the manual", () => {
  const flags = by<FlagDef>({ id: "past", meaning: "You went past Digger." } as FlagDef, { id: "warned", meaning: "You were warned." } as FlagDef);
  const [whole, part] = [cairn.rules[0]!, echo.rules[0]!], half = part.text.slice(Math.ceil(part.text.length / 2)).replace(/^\S*\s/, "");
  const b = build({ own: { held: { rules: { [whole.id]: true, [part.id]: half } } } }, withContent({ flags: { ...c.flags, ...flags } as Game["content"]["flags"] }));
  expect([/went past Digger/, /were warned/].map((x) => x.test(open(html(b, "flags.html"))))).toEqual([false, true]);
  const rules = pages(b).filter(([p]) => p.startsWith("rules/")).map(([, h]) => h).join("\n");
  for (const held of [whole.text, half]) expect([visibleText(rules).includes(held), open(rules).includes(held), html(b, "manual.md").includes(held)], held).toEqual([true, false, false]);
});

const setup: ExampleSetup = {
  case: dusk.id, difficulty: "regular", hp: 60, gold: 0, relics: [], flags: [], picks: [], enemies: { K: 1 }, mech: { cairn: { act: 1, stones: 10 } }, shuffles: [["S1", "G1"]],
  deck: [{ label: "S1", card: STRIKE, upgraded: false }, { label: "G1", card: cardId("scaffold_guard"), upgraded: false }],
};
const alone: ModuleExample = { id: "alone", title: "Two cards stacked", teaches: [1], setup, script: [{ act: { do: "endTurn", payload: "{S1},{G1}" } }, { expect: [{ check: "enemyHp", enemy: "K", is: 27 }] }] };

it("names nothing of a last act that is left out, tells an example fought there of \"the foe\", and finds a line that names one", () => {
  const out = (more: PackWikiData = {}, opts?: BuildOptions) => build({ lastAct: "left out", examples: [alone], exampleStyle: { shown: true }, ...more }, game, opts), b = out();
  expect([naming(b, /digger|dusk/i), fails(b)]).toEqual([[], []]);
  expect(naming(b, /The Grave Keeper/)).not.toEqual([]);
  expect(visibleText(html(b, "examples/alone.html"))).toMatch(/a foe not named here.*The foe has 27 nerve left/s);
  expect(fails(out({ differ: { ...DIFFER!, lede: "Beware the diggers." } }))).toEqual([expect.stringMatching(/^left-out: index\.html names Digger/)]);
  // Last Train, 2026-12-22: its site did not build once a page to plan a run from named Act 3's fights behind a press.
  const card = { id: `c:${STRIKE}`, kind: "card", name: "Strike", rarity: "common", forms: [{ text: "Deal 6." }] };
  const plan = (more: Partial<RunPlan["acts"][number]>): RunPlan => ({
    game: "cairn", title: "The Cairn", kinds: [{ id: "card", one: "card", many: "cards" }], things: [card], pools: { all: { holds: [{ id: card.id }] } },
    stops: [{ id: "fight", name: "Bout", as: "fight", offers: [{ how: "choose", draws: [{ pool: "all" }] }] }], acts: [{ name: "Act 3", holds: { fight: { least: 1, mean: 1, most: 1 } }, ways: [{ name: "The usual way", stops: ["fight"] }], ...more }],
  });
  expect(fails(out({}, { fights: false, plan: plan({ hidden: [{ title: "Who stands there", lines: [dusk.name] }] }) }))).toEqual([]);
  expect(fails(out({}, { fights: false, plan: plan({ who: { fight: [{ name: dusk.name, chance: 1 }] } }) }))).toEqual([expect.stringContaining(`plan.html names ${dusk.name}`)]);
});

// The wiki-v2 look: every boss "paid gold, a relic and a card", the last one too, whose fall ends the run. 2026-12-22: "1 of 3
// boss relics" in a game that has none, and "15 gold" where a fight pays 10 to 20.
it("says what a fight pays as the game pays it", () => {
  const eco = { ...c.economy, gold: { normal: 15, elite: 30, boss: 100 }, goldSpread: { normal: 5, elite: 0, boss: 0 }, eliteRelicOffer: 1 }, paying = withContent({ economy: eco as Game["content"]["economy"] });
  const pays = (tier: CaseDef["tier"], n: ActNo, of = paying) => paysText(of, { ...first, tier, act: n });
  expect(pays("normal", 1)).toMatch(/^10 to 20 prize money; /);
  expect(pays("elite", 1)).toMatch(/^30 prize money; .*; 1 relic; /);
  expect(pays("boss", 1)).toMatch(/^100 prize money; .* rare cards; then /);
  expect(pays("boss", 1)).not.toContain("boss relic");
  expect(pays("boss", 1, { ...paying, content: { ...paying.content, relics: { crown: { id: "crown", name: "Crown", rarity: "boss" } } } } as unknown as Game)).toContain("1 of 1 boss relics");
  expect(pays("boss", 3)).toMatch(/^Nothing: /);
});

// Delve!, 2026-12-21: its starter page never said that a run opens on a choice of cards; its glossary listed statuses that
// nothing in the game gives.
it("tells of the choice a run opens on, of no status nobody meets, and answers a player's questions where the word is explained", () => {
  const [one, two] = Object.values(c.cards).filter((d) => d.type !== "junk" && !c.starterDeck.includes(d.id));
  const registry: GameTerms = { game: "fixture", names: thingNames(game), terms: [{ id: "cairn", name: "Cairn", kind: "term", short: "Stones on stones.", page: ["It is stacked."], rules: [], makes: [], reads: [] }], questions: { "t:cairn": [{ id: "tide", q: "Does the Tide take a stone?", a: "No." }] } };
  const b = build({}, withContent({ firstChoice: { at: "start", cards: [one!.id, two!.id] } }), undefined, registry);
  expect(visibleText(html(b, "starter.html"))).toMatch(new RegExp(`Before the first bout, .*${one!.name} .*${two!.name}`, "s"));
  expect(visibleText(html(b, "glossary.html"))).toMatch(/It is stacked\..*Does the Tide take a stone\?.*No\./s);
  const unmet = unmetRows(game, registry, "The Cairn"), rows = packSource({ title: "The Cairn", game }, { differ: DIFFER }, registry).wiki.terms.map((t) => t.id);
  expect(unmet.length).toBeGreaterThan(0);
  expect(rows.filter((id) => unmet.includes(id))).toEqual([]);
});

// B5.26: what a game takes from a work under a licence is credited, and the wiki is shared under the same.
it("ends every page with its licence and the way to the credits, and says of a thing what it is based on", () => {
  const entry = creditOf({ title: "SCP-0000", by: "an author", from: "the SCP Wiki", licence: "CC BY-SA 3.0", page: "https://example.org/scp-0000", use: "A boss is based on it." });
  const licence = "This wiki is shared under CC BY-SA 4.0.", based = "It is based on an entry of the SCP Wiki.";
  const data: PackWikiData = { licence, basedOn: { [dummy.id]: based } }, b = build({ ...data, credits: [{ title: "Story", lines: [entry] }] });
  expect(html(b, "credits.html")).toContain('href="https://example.org/scp-0000"');
  for (const [p, h] of pages(b)) expect(h, p).toContain(`${licence} <a href="${"../".repeat(p.split("/").length - 1)}credits.html">`);
  expect([naming(b, new RegExp(based)), fails(b)]).toEqual([[`enemies/${slugOf(dummy.id)}.html`], []]);
  expect(naming(build(data), /credits\.html|It is based on/)).toEqual([]);
});

// As asked, 2026-12-24: "the old name still finds the thing in the wiki's search".
it("finds a thing by its old name in the search, which stands on no page, and fails one that is nobody's or somebody else's now", () => {
  const was = (cards: Record<string, string>) => build({ own: { was: { cards } } }), b = was({ [STRIKE]: "Dolmen" });
  expect([naming(b, /Dolmen/), fails(b)]).toEqual([["assets/search-index.js"], []]);
  expect(html(b, "assets/search-index.js")).toContain(`Dolmen: now ${c.cards[STRIKE]!.name}`);
  for (const wrong of [{ nothing: "Dolmen" }, { [STRIKE]: c.cards[STRIKE]!.name.toUpperCase() }]) expect(fails(was(wrong))).toEqual([expect.stringMatching(/^was: /)]);
});

it("is built from the pack for a game that names no wiki of its own", async () => {
  const got = await wikiFrom(readManifest("stub"), "a test");
  expect([got.from, got.game.source().wiki.title]).toEqual(["pack", readManifest("stub").title]);
  expect(got.game.source().own).not.toBe(noirOwn);
});

// 2026-12-31: the wikis of three games had every page ask Google for its letters, and a fourth named League Gothic, which no phone has, and brought none.
it("is set in the game's own letters where it names them: each file and its licence goes along, and no page asks another site for any", async () => {
  for (const id of ["beast", "delve", "last-train", "only-skating"]) {
    const { letters } = (await import(`../../../games/${id}/wiki/letters.ts`)) as { readonly letters: NonNullable<PackWikiData["letters"]> };
    const b = build({ letters }), css = html(b, "assets/site.css"), names = [...letters.files.map((f) => f.file), ...letters.licences];
    expect(names.filter((name) => !existsSync(b.art.get(`assets/fonts/${name}`) ?? "")), id).toEqual([]);
    expect(letters.licences.filter((name) => !/SIL OPEN FONT LICENSE/.test(readFileSync(b.art.get(`assets/fonts/${name}`)!, "utf8"))), id).toEqual([]);
    expect(letters.files.filter((f) => !css.includes(`url("fonts/${f.file}")`)), id).toEqual([]);
    expect(naming(b, /fonts\.(?:googleapis|gstatic)\.com/), id).toEqual([]);
  }
});
