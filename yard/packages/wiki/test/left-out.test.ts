// A wiki that leaves its last act out (left-out.ts, pack.ts `PackWikiData.lastAct`): no foe first met in the last act and
// no fight of it has a page or a name on the site, and an example fought there is played on the real game and told of
// "the foe". And what the first game to ask for it met on the way: words the pages took from the first game, or promised
// where the game has nothing to give. Played on the contract's fixture, given a second act.

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, ExampleSetup, Game, ModuleExample } from "@yard/core";
import { CHASSIS_WORDS, CLASSIC_STATUSES, actionId, cardId, caseId, enemyId } from "@yard/core";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { buildWiki } from "../src/build.ts";
import { paysText } from "../src/cases.ts";
import type { ExampleStyle } from "../src/examples.ts";
import { viewExample } from "../src/examples.ts";
import { actionChips } from "../src/intents.ts";
import { leftOutOf } from "../src/left-out.ts";
import type { PackWikiData } from "../src/pack.ts";
import { packWiki } from "../src/pack.ts";
import type { RunPlan } from "../src/plan/plan.ts";
import type { GameTerms } from "../src/registry.ts";
import { visibleText } from "../src/site/html.ts";

const c = fixture.content;
const dummy = c.enemies[enemyId("scaffold_dummy")]!;
const first = c.cases[caseId("scaffold_first")]!;
const keeper: EnemyDef = { ...dummy, id: enemyId("grave_keeper"), name: "The Grave Keeper", acts: [2], pattern: { ...dummy.pattern, actions: dummy.pattern.actions.map((a) => ({ ...a, name: "Dig the Grave" })) as unknown as EnemyDef["pattern"]["actions"] } };
const digger: EnemyDef = { ...keeper, id: enemyId("digger"), name: "Digger" };
const slot = (enemy: EnemyDef["id"]) => ({ ...first.enemies[0]!, enemy });
const barrow: CaseDef = { ...first, id: caseId("barrow"), name: "The Long Barrow", act: 2, enemies: [slot(keeper.id)] };
const diggers: CaseDef = { ...barrow, id: caseId("diggers"), name: "Diggers at Dusk", enemies: [slot(digger.id), slot(digger.id)] };
/** The fixture with a second act: a foe and two fights of its own, and the first act's foe in neither. */
const game: Game = {
  ...fixture,
  words: { ...CHASSIS_WORDS, hero: "Tamsin", fight: "bout", power: "Fixture" },
  content: {
    ...c,
    acts: [...c.acts, { ...c.acts[0]!, act: 2 }],
    enemies: { ...c.enemies, [keeper.id]: keeper, [digger.id]: digger },
    cases: { ...c.cases, [barrow.id]: barrow, [diggers.id]: diggers },
  } as Game["content"],
};
const SECRETS = /grave|digger|barrow/i;

const setup = (fight: CaseDef["id"], enemies: ExampleSetup["enemies"]): ExampleSetup => ({
  case: fight,
  difficulty: "regular",
  hp: 60,
  gold: 0,
  deck: [
    { label: "S1", card: cardId("scaffold_strike"), upgraded: false },
    { label: "G1", card: cardId("scaffold_guard"), upgraded: false },
  ],
  relics: [],
  flags: [],
  shuffles: [["S1", "G1"]],
  picks: [],
  enemies,
  mech: { cairn: { act: 1, stones: 10 } },
});
const style: ExampleStyle = { act: (a, at) => (a.do === "endTurn" ? `Stack ${at.card("S1")} and ${at.card("G1")}.` : null), shown: true };
const stack = { act: { do: "endTurn", payload: "{S1},{G1}" } } as const;
const alone: ModuleExample = { id: "alone", title: "Two cards stacked", teaches: [1], setup: setup(barrow.id, { K: 1 }), script: [stack, { expect: [{ check: "enemyHp", enemy: "K", is: 27 }] }] };
const twins: ModuleExample = { id: "twins", title: "Two foes", teaches: [], setup: setup(diggers.id, { A: 1, B: 2 }), script: [stack, { expect: [{ check: "enemies", are: ["A", "B"] }] }] };

const DIFFER: PackWikiData["differ"] = { lede: "Bouts are won by stacking stones.", standard: ["You draw a hand each turn."], different: [{ title: "The cairn", text: "Cards are stacked, not played.", rules: [1] }] };
const site = (data: Partial<PackWikiData>) => buildWiki(packWiki({ title: "The Cairn", game }, { differ: DIFFER, exampleStyle: style, examples: [alone, twins], ...data }), { seeds: 4 });
const spoken = (v: ReturnType<typeof viewExample>): string => [v.where, ...v.setup, ...v.steps.flatMap((s) => (s.kind === "act" ? [s.text, ...s.narration] : s.sentences))].join("\n");

describe("a wiki that leaves its last act out", () => {
  const built = site({ lastAct: "left out" });
  const check = (b: ReturnType<typeof site>) => b.checks.find((x) => x.id === "left-out");

  it("names none of that act's foes or fights in any file, and has a page for every other", () => {
    expect([...built.files].filter(([, text]) => SECRETS.test(text)).map(([p]) => p)).toEqual([]);
    expect(built.files.has("enemies/scaffold-dummy.html")).toBe(true);
    expect(check(built)?.ok).toBe(true);
    expect(built.checks.filter((x) => !x.ok).map((x) => `${x.id}: ${x.details.join("; ")}`)).toEqual([]);
  });

  it("plays an example fought there on the real game, and tells it of the foe", () => {
    const page = visibleText(built.files.get("examples/alone.html")!);
    expect(page).toContain("A bout in Act 2, against a foe this wiki doesn't name");
    expect(page).toContain("The foe has 27 HP.");
    expect(page).toMatch(/you.* the foe|the foe hits/i);
    const two = visibleText(built.files.get("examples/twins.html")!);
    expect(two).toContain("against foes this wiki doesn't name");
    expect(two).toContain("On the board, left to right: Foe 1, Foe 2.");
  });

  it("fails its check on a line of the game's own that names one, and says where", () => {
    const told = check(site({ lastAct: "left out", differ: { ...DIFFER, lede: "Beware the grave keepers." } }))!;
    expect(told.ok).toBe(false);
    expect(told.details).toContain("index.html names The Grave Keeper");
  });

  // 2026-12-22: Last Train's site could not be built once it had a page to plan a run from, which names Act 3's fights
  // behind a press.
  it("lets the page a run is planned from name them behind a press, and nowhere open", () => {
    const card = { id: "c:scaffold_strike", kind: "card", name: "Strike", rarity: "common", forms: [{ text: "Deal 6." }] };
    const plan = (more: Partial<RunPlan["acts"][number]>): RunPlan => ({
      game: "cairn",
      title: "The Cairn",
      kinds: [{ id: "card", one: "card", many: "cards" }],
      things: [card],
      pools: { all: { holds: [{ id: card.id }] } },
      stops: [{ id: "fight", name: "Bout", as: "fight", offers: [{ how: "choose", draws: [{ pool: "all" }] }] }],
      acts: [{ name: "Act 2", holds: { fight: { least: 1, mean: 1, most: 1 } }, ways: [{ name: "The usual way", stops: ["fight"] }], ...more }],
    });
    const planned = (p: RunPlan) => check(buildWiki(packWiki({ title: "The Cairn", game }, { differ: DIFFER, lastAct: "left out" }), { seeds: 4, plan: p }))!;
    expect(planned(plan({ hidden: [{ title: "Who stands at a bout", lines: ["The Long Barrow"] }] })).details).toEqual([]);
    expect(planned(plan({ who: { fight: [{ name: "The Long Barrow", chance: 1 }] } })).details).toContain("plan.html names The Long Barrow");
  });

  it("holds them folded away, as before, where the game does not ask", () => {
    const folded = site({});
    expect(folded.files.get("enemies/the-grave-keeper.html") ?? folded.files.get("enemies/grave-keeper.html")).toContain('class="spoiler"');
    expect(check(folded)).toBeUndefined();
  });

  it("leaves nothing out of a game of one act", () => {
    expect(leftOutOf(fixture)).toBeNull();
  });
});

// Pelagic's lead, 2026-12-22: only the last act's foes were folded, so who waits in Act 2 stood on the wiki's first page of
// enemies for a player still in Act 1.
describe("a wiki that folds its acts away from the second on", () => {
  const thrice: Game = {
    ...game,
    content: { ...game.content, acts: [...game.content.acts, { ...c.acts[0]!, act: 3 }], enemies: { ...game.content.enemies, [digger.id]: { ...digger, acts: [3] } }, cases: { ...game.content.cases, [diggers.id]: { ...diggers, act: 3 } } } as Game["content"],
  };
  const folded = (data: Partial<PackWikiData>) => buildWiki(packWiki({ title: "The Cairn", game: thrice }, { differ: DIFFER, exampleStyle: style, examples: [alone, twins], ...data }), { seeds: 4 });
  const boxes = (html: string) => [...html.matchAll(/data-spoilers="(\d+)"> ([^<]*)</g)].map((m) => [m[1], m[2]!.trim()]);
  const page = (b: ReturnType<typeof folded>, slug: string) => [...b.files].find(([p]) => p.startsWith("enemies/") && p.endsWith(`${slug}.html`))![1];

  it("has a box for each act held back on the page of enemies, and each enemy's page folded under the act it is met in", () => {
    const b = folded({ foldsFrom: 2 });
    const index = b.files.get("enemies/index.html")!;
    expect(boxes(index)).toEqual([["2", "Show Act 2"], ["3", "Show Act 3"]]);
    expect(index).toMatch(/<li class="g-item spoils" data-name="the grave keeper"[^>]* data-from="2"/);
    expect(index).toMatch(/<li class="g-item spoils" data-name="digger"[^>]* data-from="3"/);
    expect(index).toMatch(/<li class="g-item" data-name="scaffold dummy"/);
    expect(visibleText(page(b, "grave-keeper"))).toContain("This enemy is met in Act 2.");
    expect(visibleText(page(b, "digger"))).toContain("This enemy is met in Act 3.");
    expect(b.checks.filter((x) => !x.ok).map((x) => `${x.id}: ${x.details.join("; ")}`)).toEqual([]);
  });

  it("folds the last act alone where the game names none", () => {
    const b = folded({});
    expect(boxes(b.files.get("enemies/index.html")!)).toEqual([["3", "Show Act 3"]]);
    expect(page(b, "grave-keeper")).not.toContain('class="spoiler"');
  });
});

describe("a game's own words on its pages", () => {
  // Pelagic's lead, 2026-12-22: "the kit prints a hunter's strikes before turn 1's Grow, so 'Strike 4' lands for 5 and the
  // page says both"; and "when the fight calls for it, instead" of a move whose moment the game can name.
  it("puts a game's own part of an enemy in the place of the moves the kit lists, and opens the moves a fight sets with the game's words", () => {
    const { pattern } = dummy;
    const roar = { ...pattern.actions[0]!, id: actionId("roar"), name: "Roar" };
    const set: Game = { ...fixture, content: { ...c, enemies: { ...c.enemies, [dummy.id]: { ...dummy, pattern: { ...pattern, actions: [...pattern.actions, roar] } } } } as Game["content"] };
    const lines = { ...packWiki({ title: "The Cairn", game: set }, { differ: DIFFER, exampleStyle: style }).source().own.lines };
    const shown = (own: PackWikiData["own"]) => visibleText(buildWiki(packWiki({ title: "The Cairn", game: set }, { differ: DIFFER, exampleStyle: style, ...(own === undefined ? {} : { own }) }), { seeds: 4 }).files.get("enemies/scaffold-dummy.html")!);
    expect(shown(undefined)).toContain("When the fight calls for it, instead: Roar");
    const called = shown({ lines: { ...lines, called: "While the fall is empty: " } });
    expect(called).toContain("While the fall is empty: Roar");
    const turns = shown({ enemyParts: () => [{ title: "Turn by turn", lines: ["On turn 1 it grows.", "Then it strikes for 5."], place: "moves" as const }] });
    expect(turns).toContain("Then it strikes for 5.");
    expect(turns).not.toContain("Roar");
  });

  it("says what a card costs and is as the game's module does, on its page and on its face", () => {
    const { mechanics } = fixture.rules;
    const headed: Game = { ...fixture, rules: { ...fixture.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, cardHead: (_, def, tier) => (def.name === "Scaffold Guard" ? `${2 - tier} Glow, 2/${3 + tier} follower` : null) } } } };
    const files = buildWiki(packWiki({ title: "The Cairn", game: headed }, { differ: DIFFER, exampleStyle: style }), { seeds: 4 }).files;
    const guard = visibleText(files.get("cards/scaffold-guard.html")!);
    expect(guard).toContain("2 Glow, 2/3 follower");
    expect(guard).toContain("1 Glow, 2/4 follower");
    expect(visibleText(files.get("cards/index.html")!)).toContain("2 Glow, 2/3 follower");
  });

  // 2026-12-22: "2 Grit" on every game's examples, the first game's name for a status another calls Strength.
  it("names a status in an example's check by the game's name for it, and a won fight as won", () => {
    const strong: Game = { ...fixture, statuses: CLASSIC_STATUSES.map((s) => (s.id === "grit" ? { ...s, name: "Strength" } : s)) };
    const ex: ModuleExample = { id: "status", title: "", teaches: [], setup: setup(first.id, { D: 1 }), script: [{ expect: [{ check: "status", unit: "D", status: "grit", is: 0 }, { check: "ended", result: "victory" }] }] };
    const said = spoken(viewExample(strong, ex, null, style));
    expect(said).toContain("Scaffold Dummy 1 has no Strength.");
    expect(said).toContain("The fight is won.");
  });

  // 2026-12-22: "Play Strike on T1", the example's label for the foe, in a game whose examples name things as its screens do.
  it("names the foe a played card is aimed at as the screen does", () => {
    const ex: ModuleExample = { id: "aim", title: "", teaches: [], setup: setup(first.id, { D: 1 }), script: [{ act: { do: "play", card: "S1", target: "D" } }] };
    expect(spoken(viewExample(fixture, ex, null, style))).toContain("Play Scaffold Strike on Scaffold Dummy 1.");
  });

  // 2026-12-22: "1 of 3 boss relics" on every boss of a game that has none, which its runs are never offered; and
  // "15 gold" where a fight pays 10 to 20.
  it("promises a boss relic only where the game has one, and says a fight's money as the range it is drawn from", () => {
    const eco = { ...c.economy, gold: { normal: 15, elite: 30, boss: 100 }, goldSpread: { normal: 5, elite: 0, boss: 5 } };
    const three = { ...game, content: { ...game.content, economy: eco, acts: [...game.content.acts, { ...c.acts[0]!, act: 3 }] } } as Game;
    const boss: CaseDef = { ...first, tier: "boss" };
    expect(paysText(three, boss)).not.toContain("boss relic");
    expect(paysText(three, boss)).toContain("95 to 105 gold");
    expect(paysText(three, first)).toContain("10 to 20 gold");
    const relic = { id: "crown", name: "Crown", rarity: "boss", passives: { triggers: [] } };
    const crowned = { ...three, content: { ...three.content, relics: { crown: relic } } } as unknown as Game;
    expect(paysText(crowned, boss)).toContain("1 of 1 boss relics");
  });

  it("shows no deck, and no list of tiers, where a card has one of each", () => {
    const page = site({}).files.get("cards/scaffold-strike.html")!;
    expect(page).not.toContain("<dt>Deck</dt>");
    expect(page).toContain("<h2>Tiers</h2>");
    const plain: Game = { ...game, content: { ...game.content, tuning: { ...game.content.tuning, topTier: 0 } } };
    const one = buildWiki(packWiki({ title: "The Cairn", game: plain }, { differ: DIFFER }), { seeds: 4 });
    expect(one.files.get("cards/scaffold-strike.html")).not.toContain("<h2>Tiers</h2>");
  });

  it("draws a hit with the glyph the game gives its flags, and any other as a plain hit", () => {
    const hit = (flags?: readonly string[]) => ({ id: actionId("a"), name: "A", how: "fist", effect: [{ op: "attack", amount: 4, times: 1, ...(flags === undefined ? {} : { flags }) }] }) as const;
    const glyph = (flags: readonly string[]) => (flags.includes("over") ? "lob" : null);
    expect(actionChips(c, hit(["over"]), undefined, glyph).map((x) => x.part)).toEqual([{ part: "mech", glyph: "lob" }]);
    for (const x of [hit(), hit(["topple"])]) expect(actionChips(c, x, undefined, glyph).map((y) => y.part)).toEqual([{ part: "hit", how: "fist" }]);
  });

  it("answers a card's, a foe's and a rule's questions on their own pages", () => {
    const asked = (id: string) => [{ id, q: `What of ${id}?`, a: `This of ${id}.` }];
    const terms = { terms: [], questions: { "c:scaffold_strike": asked("strike"), "e:scaffold_dummy": asked("dummy") } } as unknown as GameTerms;
    const files = buildWiki(packWiki({ title: "The Cairn", game }, { differ: DIFFER }, terms), { seeds: 4 }).files;
    expect(visibleText(files.get("cards/scaffold-strike.html")!)).toContain("What of strike?");
    expect(visibleText(files.get("enemies/scaffold-dummy.html")!)).toContain("This of dummy.");
  });
});
