// The fourth game's first look at its wiki (W1 r1 p1: looker-rules, looker-screen, looker-first-timer). Each test names
// the finding it holds to; each failed before its fix. The generator's are read on the first game's wiki and on the
// contract's fixture game; the fourth game's own data (games/delve/wiki/) is read on its own model, built as the wiki
// build builds it, without the simulated fights.

import { describe, expect, it } from "vitest";
import type { ActionDef, ExampleSetup, ModuleExample } from "@yard/core";
import { actionId, cardId, caseId, enemyId } from "@yard/core";
import { RAGMAN, noir } from "@yard/content-noir";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { readManifest } from "../../core/node/manifest.ts";
import { wikiFrom } from "../bin/which-game.ts";
import { describeEnemy, plainSentence } from "../src/behaviour.ts";
import { compileTerm } from "../src/glossary.ts";
import { buildWiki } from "../src/build.ts";
import { viewExample } from "../src/examples.ts";
import type { ExampleStyle, ExampleWords } from "../src/examples.ts";
import { wikiGame } from "../src/game.ts";
import { actionChips } from "../src/intents.ts";
import { buildManual } from "../src/manual.ts";
import type { CardFacts } from "../src/model.ts";
import { heldThing } from "../src/cases.ts";
import { buildModel } from "../src/model.ts";
import { drawnSvg, faceGlyph, glyphPicture } from "../src/pictures.ts";
import type { MadeBy } from "../src/roles.ts";
import { coreRoles, makerLines } from "../src/roles.ts";
import { loadRules } from "../src/rules.ts";
import { upgradeShows } from "../src/site/faces.ts";
import type { Entity } from "../src/site/html.ts";
import { entityMatchers, page as framePage, rich, visibleText } from "../src/site/html.ts";
import { buildPages, tipsJs } from "../src/site/pages.ts";
import { fakePage, rectAt, type Rect } from "./fake-dom.ts";

const first = buildWiki(wikiGame, { seeds: 4 });
const firstPage = (path: string): string => {
  const h = first.files.get(path);
  if (h === undefined) throw new Error(`no page ${path}`);
  return h;
};

describe("the generator, on any game", () => {
  // looker-rules F4: 44 cards showed one stock picture of ore, where the game's face draws the card's glyph.
  it("draws a card its face shows no picture for as the glyph its face shows", () => {
    const faces: Readonly<Record<string, { art: string | null; glyph: string | null }>> = { pick: { art: "card/pick", glyph: "seam" }, hush: { art: null, glyph: "noise" } };
    const face = (id: string) => faces[id] ?? null;
    expect(faceGlyph("card/hush", face)).toBe("noise");
    expect(faceGlyph("card/pick", face)).toBeNull();
    expect(faceGlyph("card/other", face)).toBeNull();
    expect(faceGlyph("relic/hush", face)).toBeNull();
    expect(faceGlyph("card/hush", undefined)).toBeNull();
    const svg = drawnSvg((_, size) => glyphPicture('<path d="M0 0H24"/>', size), "card/hush");
    expect(svg).toContain('<path d="M0 0H24"/>');
    expect(svg).toContain('width="480" height="480"');
  });

  // looker-screen 4: on 63 cards the + changed nothing a reader could see but the metal in the title.
  it("shows an upgraded face only where its words or its cost differ", () => {
    type Face = Parameters<typeof upgradeShows>[0];
    const card = (upgraded: string | null, up: Partial<Face> = {}): Face => ({ text: "Hit 6.", upgraded, cost: 2, upgradedCost: 2, head: null, upgradedHead: null, symbols: ["lens"], upgradedSymbols: ["lens"], ...up });
    expect(upgradeShows(card("Hit 6."))).toBe(false);
    expect(upgradeShows(card(null))).toBe(false);
    expect(upgradeShows(card("Hit 9."))).toBe(true);
    expect(upgradeShows(card("Hit 6.", { upgradedCost: 1 }))).toBe(true);
    // A better face may show another symbol at its foot and say the same words (Harrow, 2026-12-22).
    expect(upgradeShows(card("Hit 6.", { upgradedSymbols: ["lens", "lens"] }))).toBe(true);
  });

  // looker-rules F22: Fieldstone "Roll 8 (...), then Roll, then Settle", the second Roll read as another move.
  it("says a move a sequence names twice is that move again", () => {
    const said = describeEnemy(noir, noir.content.enemies[RAGMAN]!).sentences.map(plainSentence).join(" ");
    expect(said).toContain("repeats in order: Hooked Pole, then Hooked Pole again, then Two Hooks");
  });

  // looker-rules F12, looker-screen 5: the King's Call the Rows showed one chip, Rise 4, where it deals 19 twice.
  it("draws the chips of what a move does unless something stops it", () => {
    const flag = Object.values(noir.content.flags)[0]!.id;
    const blow: ActionDef = {
      id: actionId("blow"),
      name: "Blow",
      effect: [{ op: "if", cond: { cond: "flag", flag, set: true }, then: [], else: [{ op: "damage", amount: 19, times: 2, target: { sel: "player" } }] }],
    };
    expect(actionChips(noir.content, blow).map((c) => [c.part.part, c.n])).toEqual([["hit", "19×2"]]);
  });

  // looker-rules F8: the glossary said Den Mother gains Rise by her own moves; she gives it to the wolves.
  it("tells a foe that gives a status to other foes from one that gains it", () => {
    const give = coreRoles([{ op: "applyStatus", status: "grit", stacks: 2, target: { sel: "named", enemy: enemyId("wolf") } }], noir, "foes");
    const gain = coreRoles([{ op: "applyStatus", status: "grit", stacks: 2, target: { sel: "self" } }], noir, "foes");
    expect(give.map((r) => r.own)).toEqual([false]);
    expect(gain.map((r) => r.own)).toEqual([true]);
    const foe = (id: string, own: readonly boolean[]): MadeBy => ({ ref: { kind: "foe", id }, on: ["foes"], ways: ["puts"], own });
    const names: Readonly<Record<string, string>> = { dam: "Den Mother", wolf: "Starving Wolf" };
    expect(makerLines("Rise", [foe("dam", [false]), foe("wolf", [true])], (r) => names[r.id] ?? r.id)).toEqual([
      "Starving Wolf gains Rise by its own moves.",
      "Den Mother gives Rise to other foes by its moves.",
    ]);
  });

  // looker-rules F15: the moves "Face In" and "Dig Under" opened the terms face and dig; "Call Another Debtor" still
  // names its Debtor.
  it("reads a foe's move of two words or more as a name: no term inside it, only a foe it names", () => {
    const model = buildModel(wikiGame.source(), loadRules(), wikiGame.source().examples);
    const move: Entity = { key: "m:face-in", name: "Face In", path: "", matchers: entityMatchers("Face In", false) };
    const debtor = model.entities.find((e) => e.key === "e:debtor")!;
    const call: Entity = { key: "m:call-another-debtor", name: "Call Another Debtor", path: "", matchers: entityMatchers("Call Another Debtor", false) };
    const face = compileTerm({ id: "face", name: "Face", kind: "keyword", short: "The seam's face.", forms: ["face"], rules: [] });
    const opts = { from: "index.html", terms: [face], book: model.book, entities: [call, move, debtor] };
    expect(rich("Face In: it hits the face.", opts)).toBe('Face In: it hits the <a href="glossary.html#t-face" class="kw kw-keyword" data-tip="t:face">face</a>.');
    expect(rich("Call Another Debtor.", opts)).toContain('data-tip="e:debtor"');
    // The first game's own move of a card's name: the Pickpocket's Duck Away opens no card.
    expect(firstPage("examples/grit-and-shaken.html")).not.toContain('data-tip="c:duck">Duck</a> Away');
  });

  // Regression (2026-12-22, a reader of Delve!): "Foes whose own rule names Cracks: Risen Stone, The Thaw, Standing Stone"
  // led to the card of that name, and so did the foe's own row of the manual.
  it("a name a card and a foe share is the foe's in a list of foes and in a foe's own row, and the card's elsewhere", () => {
    const named = (key: string, name: string) => ({ key, name, path: `${key}.html`, matchers: entityMatchers(name, key.startsWith("e:")) });
    const entities = [named("c:stone", "Standing Stone"), named("c:wall", "Stone Wall"), named("e:thaw", "The Thaw"), named("e:stone", "Standing Stone"), named("e:hound", "Hound"), named("e:twin", "Twin"), named("c:twin", "Twin")];
    const led = (text: string, foe = false): string[] => [...rich(text, { from: "x.html", terms: [], book: loadRules(), entities, ...(foe ? { foe } : {}) }).matchAll(/data-tip="([^"]+)"/g)].map((m) => m[1]!);
    expect(led("First met here: The Thaw, Standing Stone and Hound.")).toEqual(["e:thaw", "e:stone", "e:hound"]);
    expect(led("Standing Stone, or Hound.")).toEqual(["e:stone", "e:hound"]);
    // Two such names in a row are told by the foe that ends the list.
    expect(led("Standing Stone, Twin, Hound.")).toEqual(["e:stone", "e:twin", "e:hound"]);
    expect(led("Stone Wall and Standing Stone.")).toEqual(["c:wall", "c:stone"]);
    expect(led("Lay a Standing Stone. The Thaw comes.")).toEqual(["c:stone", "e:thaw"]);
    expect(led("Standing Stone", true)).toEqual(["e:stone"]);
  });

  // looker-screen 6, looker-rules F14: the King's "unless you have the King's horn" was plain text, and the horn's entry
  // said nothing of what it changes.
  it("links a held thing a sentence names to its flag, with a tooltip saying what it changes", () => {
    expect(heldThing("You have the King's horn.")).toBe("the King's horn");
    expect(heldThing("You have the lamp-thief's sack, and its stolen light shows every foe in the King's fight.")).toBe("the lamp-thief's sack");
    expect(heldThing("The butler burned the letter.")).toBeNull();
    const tips = firstPage("assets/tips.js");
    const model = buildModel(wikiGame.source(), loadRules(), wikiGame.source().examples);
    for (const f of model.flags) expect(tips).toContain(`"f:${f.slug}":`);
    const held = model.entities.find((e) => e.key.startsWith("f:"));
    expect(held, "a flag of the first game names a held thing").toBeDefined();
    // Its own heading on the flags page is no link to itself.
    expect(firstPage("flags.html")).not.toMatch(/<dt id="flag-([^"]+)"><a href="flags\.html#flag-\1"/);
  });

  // looker-rules F22: rule 4's only example was in Act 3, so its rule showed none, and the index read "Act 3 example"
  // four times.
  it("names an Act 3 example by the rules it shows, and links it from a rule it alone shows", () => {
    const index = visibleText(firstPage("examples/index.html"));
    expect(index).toContain("Act 3 example of rule 141");
    expect(index).not.toMatch(/Act 3 example(?! of)/);
    const ruleWithOnlyAct3 = [...first.files].find(([p, h]) => p.startsWith("rules/") && h.includes("See it played: <a") && h.includes(">an Act 3 example</a>"));
    expect(ruleWithOnlyAct3, "a rule shown only in Act 3 links its example").toBeDefined();
  });

  // looker-screen 2, 3, 11, 12: the starter's chips over its sentences, the title drawn in capitals, the nav cut off
  // with the fonts blocked, and 11px text.
  it("draws the starter's cards their own height, the title as written, the nav wrapping, and no text under 13px", () => {
    const css = firstPage("assets/site.css");
    expect(css).toContain(".starter-card .faces { height: auto; }");
    // The title as written is a game's own choice (own.ts `titleAsWritten`): the first game keeps its capitals.
    expect(css).toContain(".brand-name.as-written { text-transform: none; }");
    expect(css).toContain("h1.as-written { text-transform: none; }");
    expect(firstPage("index.html")).not.toContain("as-written");
    const written = framePage({ title: "Delve!", titleAsWritten: true, tagline: "", nav: [] }, { path: "index.html", title: "Delve!", crumbs: [], body: "" });
    expect(written).toContain('<span class="brand-name as-written">Delve!</span>');
    expect(written).toContain('<h1 class="as-written">Delve!</h1>');
    expect(/\.sitenav \{[^}]*\}/.exec(css)![0]).toContain("flex-wrap: wrap");
    expect(/\.sitenav \{[^}]*\}/.exec(css)![0]).not.toContain("overflow-x: auto");
    expect(css).not.toMatch(/font: 1[0-2]px/);
  });

  // 2026-12-22: in Safari a foe's and a relic's page showed no picture on any screen wider than a phone's: its column was as
  // wide as the picture, and the picture as wide as its column. And between a phone and a desk a card's two faces ran past the
  // screen's edge with its facts.
  it("gives a foe's or a relic's picture a column of a width of its own, and a card's facts a row of their own on a narrow screen", () => {
    const css = firstPage("assets/site.css");
    expect(css).toMatch(/\n\.hero\.hero-figure \{ grid-template-columns: minmax\(0, \d+px\) /);
    expect(/@media \(max-width: 1040px\) \{[\s\S]*?\n\}/.exec(css)![0]).toContain(".hero:not(.hero-figure):not(.hero-place) { grid-template-columns: minmax(0, 1fr); }");
  });

  // looker-screen 8: the Hit icon's tooltip named Guard and walls, and neither opened.
  it("links the words of an intent icon's tooltip", () => {
    const tips = JSON.parse(/window\.YARD_TIPS=(.*);\n/.exec(firstPage("assets/tips.js"))![1]!) as Record<string, { d: string; h?: string }>;
    const linked = Object.entries(tips).filter(([k, t]) => k.startsWith("i:") && t.h !== undefined);
    expect(linked.length).toBeGreaterThan(0);
  });

  // looker-screen 9: at 1024 a third explanation lay over the first, clear of its parent alone.
  it("sets a third explanation clear of every one under it", () => {
    const page = fakePage();
    const tip = page.body.appendChild(page.make("div"));
    tip.id = "tip";
    tip.className = "tip";
    tip.hidden = true;
    page.run(firstPage("assets/tips.js"));
    const tips = page.window["YARD_TIPS"] as Record<string, { h?: string }>;
    const linksIn = (k: string) => [...(tips[k]?.h ?? "").matchAll(/data-tip="([^"]+)"/g)].map((m) => m[1]!);
    const start = Object.keys(tips).find((k) => linksIn(k).some((k1) => linksIn(k1).length > 0));
    expect(start, "a tip whose words link one whose words link another").toBeDefined();
    const word = page.body.appendChild(page.make("a"));
    word.setAttribute("data-tip", start!);
    page.run(firstPage("assets/site.js"));
    page.window["innerWidth"] = 650;
    const clear = (a: Rect, b: Rect): boolean => a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
    word.rect = rectAt(100, 100, 60, 20);
    word.fire("mouseover");
    word.fire("contextmenu");
    const box0 = tip.getBoundingClientRect();
    // The word inside the first that opens a tip with links of its own.
    const w1 = [...tip.querySelectorAll("[data-tip]")].find((el) => linksIn(el.getAttribute("data-tip")!).length > 0)!;
    w1.rect = rectAt(box0.left + 10, box0.top + 22, 30, 20);
    w1.fire("mouseover");
    w1.fire("contextmenu");
    const nested = page.byId("tip-1")!;
    const box1 = nested.getBoundingClientRect();
    const w2 = nested.querySelector("[data-tip]")!;
    w2.rect = rectAt(box1.left + 10, box1.top + 22, 30, 20);
    w2.fire("mouseover");
    const third = page.byId("tip-2")!;
    expect(third.hidden).toBe(false);
    const box2 = third.getBoundingClientRect();
    expect(clear(box2, box1), `${JSON.stringify(box2)} over ${JSON.stringify(box1)}`).toBe(true);
    expect(clear(box2, box0), `${JSON.stringify(box2)} over ${JSON.stringify(box0)}`).toBe(true);
  });
});

describe("a game's examples in its own words (examples.ts ExampleStyle)", () => {
  const setup: ExampleSetup = {
    case: caseId("scaffold_first"),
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
    enemies: { D: 1 },
    mech: { cairn: { act: 1, stones: 10 } },
  };
  const silent: ExampleWords = () => null;

  // looker-screen 1, looker-rules F2: 20 pages opened with a "Now" that said nothing.
  it("shows no step for checks it says nothing of", () => {
    const quiet: ModuleExample = { id: "quiet", title: "A quiet check", teaches: [], setup, script: [{ expect: [{ check: "carried", id: "cairn", at: "stones", is: 10 }] }] };
    const v = viewExample(fixture, quiet, silent);
    expect(v.ok).toBe(true);
    expect(v.steps).toEqual([]);
  });

  // looker-screen 1, looker-rules F2: "End the turn with {PickA}@0,{Cairn}@1", "Deck: Brace (BraceA)", "WolfA has 6 health".
  it("says its module's acts in the game's sentence, and names cards and foes as the screens do", () => {
    const style: ExampleStyle = { act: (a, at) => (a.do === "endTurn" ? `Stack ${at.card("S1")} and ${at.card("G1")}.` : null), shown: true };
    const ex: ModuleExample = { id: "stack", title: "A stack", teaches: [], setup, script: [{ act: { do: "endTurn", payload: "{S1},{G1}" } }, { expect: [{ check: "enemyHp", enemy: "D", is: 21 }] }] };
    const v = viewExample(fixture, ex, silent, style);
    const said = [...v.setup, ...v.steps.flatMap((s) => (s.kind === "act" ? [s.text, ...s.narration] : s.sentences))].join("\n");
    expect(said).toContain("Stack Scaffold Strike and Scaffold Guard.");
    expect(said).not.toMatch(/\{|@|\bS1\b|\bG1\b|\bD has\b/);
  });
});

describe("the fourth game's wiki data (games/delve/wiki)", async () => {
  const delve = await wikiFrom(readManifest("delve"), "a test");
  const source = delve.game.source();
  const book = typeof delve.game.rules === "string" ? loadRules(delve.game.rules) : delve.game.rules;
  const model = buildModel(source, book, source.examples);
  const manual = buildManual(model);
  const { files } = buildPages(model, manual, delve.game.credits);
  const page = (path: string): string => {
    const h = files.get(path);
    if (h === undefined) throw new Error(`no page ${path}`);
    return h;
  };
  const examplePages = [...files].filter(([p]) => p.startsWith("examples/") && p !== "examples/index.html");

  // looker-screen 3 (LN672): the masthead and the front page's heading drew the title in capitals.
  it("draws its title as written", () => {
    expect(page("index.html")).toContain('<span class="brand-name as-written">Delve!</span>');
    expect(page("index.html")).toContain('<h1 class="as-written">Delve!</h1>');
  });

  // looker-screen 1, looker-rules F2: the example pages printed the examples' script, labels and card ids.
  it("prints its examples in plain sentences: no script, no label, no card id, no empty step", () => {
    expect(examplePages.length).toBeGreaterThan(40);
    for (const [path, h] of examplePages) {
      const text = visibleText(h);
      expect(text, path).not.toMatch(/\{[A-Z]|\}@\d|#\d+ on \d|\b(?:Wolf|Eel|Crawler|Brace|Pick)[A-Z]\b/);
      expect(h, path).not.toMatch(/<li class="ex-check"><span class="ex-label">Now<\/span>\s*<\/li>/);
    }
  });

  // looker-rules F1, looker-first-timer F2: every "reaches" opened the Reach keyword.
  it("links Reach only where a hit reaches past the walls", () => {
    for (const [path, h] of files) {
      if (!path.endsWith(".html")) continue;
      for (const m of h.matchAll(/data-tip="t:reach">([^<]*)</g)) expect(m[1], path).toMatch(/^(?:Reach|reach(?:es)? past|reach(?:es)?)$/);
      expect(h, path).not.toMatch(/Work <a [^>]*data-tip="t:reach"/);
    }
  });

  // looker-rules F3, looker-first-timer F3: "Guard is this game's Block" opened the course's block.
  it("never links the genre's Block to the course's block", () => {
    expect(page("differ.html")).not.toMatch(/data-tip="t:block">Block</);
  });

  // looker-rules F9, F10, F11: no page said what the noise wakes, nor what lies between the fights.
  it("says what each fight's noise wakes, and gives the run between fights a page", () => {
    const run = visibleText(page("run.html"));
    expect(run).toContain("The Stall");
    expect(run).toMatch(/Events in Act 1/);
    expect(visibleText(page("manual.html"))).not.toMatch(/Events in Act [23]/);
    const fights = [...files].filter(([p]) => p.startsWith("cases/") && p !== "cases/index.html");
    expect(fights.every(([, h]) => /The (?:first|second|third|fourth) time the dark hears you here, an? .+ wakes and comes in\./.test(visibleText(h)))).toBe(true);
  });

  // looker-screen 7, looker-rules F17: the People page showed four empty frames. Since 2026-12-23 a stop is a place, and
  // the tinker is the one person a run meets.
  it("pictures the people the game draws", () => {
    const people = source.wiki?.people ?? [];
    expect(people.map((p) => p.name)).toEqual(["The tinker"]);
    const shown = page("people.html").match(/<li class="person"[\s\S]*?<\/li>/g) ?? [];
    expect(shown).toHaveLength(people.length);
    for (const li of shown) expect(li).toMatch(/data-art="event\/[a-z]+"/);
  });

  // looker-screen 4: a card's page printed one sentence five times, and its + changed nothing but the level.
  it("says once that a card's words are the same at every level, and draws it no upgraded face", () => {
    const lode = model.cards.find((c) => c.def.name === "Struck Lode")!;
    const h = page(`cards/${lode.slug}.html`);
    expect(visibleText(h)).toContain("The same words from Struck Lode (level 1) to Struck Lode (level 4).");
    expect(h).not.toContain("cf-up");
  });

  // looker-rules F22: the front page's Fights tile showed one meadow four times.
  it("shows each fight picture once on the front page's Fights tile", () => {
    const tile = /<a class="tile" href="cases\/index\.html">([\s\S]*?)<\/a>/.exec(page("index.html"))![1]!;
    const keys = [...tile.matchAll(/data-art="([^"]+)"/g)].map((m) => m[1]);
    expect(keys.length).toBeGreaterThan(1);
    expect(new Set(keys).size).toBe(keys.length);
  });

  // looker-screen 8: the Hit tip read "It hits Wren for N".
  it("words an intent icon's number as the number beside it", () => {
    for (const i of model.intentIcons) expect(i.line, i.name).not.toMatch(/\bN\b/);
  });

  // looker-screen 6: the King's moves named his keepers' items as plain text.
  it("links the King's keepers' items from his moves", () => {
    const king = model.enemies.find((e) => e.def.name === "The King")!;
    expect(page(`enemies/${king.slug}.html`)).toMatch(/data-tip="f:[^"]+">the King's horn</);
    expect(tipsJs(model)).toContain("It changes this: what The King does in");
  });
});
