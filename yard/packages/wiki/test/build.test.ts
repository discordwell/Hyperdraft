// The first game's wiki builds with every check of its own holding (src/build.ts, src/checks.ts, src/player.ts): every
// rule in force told with its figures, every link, every example played on the rules. What this file adds: that the checks
// find what they are for. The checks of a foe's moves in played fights, which take the wiki's own build minutes, are
// checks.test.ts's on a few of its foes.

import { expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { buildWiki } from "../src/build.ts";
import { caseFacts, flagFacts, paysText } from "../src/cases.ts";
import { checkExamples, checkOnFill } from "../src/checks.ts";
import { loadSource, wikiGame } from "../src/game.ts";
import { slugOf } from "../src/glossary.ts";
import { laterActMentions, laterActNames } from "../src/manual.ts";
import { buildModel } from "../src/model.ts";
import type { Model } from "../src/model.ts";
import { PLAN_CSS } from "../src/plan/look.ts";
import { checkPlayerRules, checkPlayerText } from "../src/player.ts";
import { extractFromBible, extractRules, loadNoExample, loadRules, numberingProblems } from "../src/rules.ts";

const source = loadSource(), book = loadRules(), model = buildModel(source, book, [], loadNoExample()), built = buildWiki(wikiGame, { fights: false });

it("holds every check it makes, and has a page for every card, relic and foe", () => {
  expect(built.checks.filter((c) => !c.ok).map((c) => `${c.title}: ${c.details.join("; ")}`)).toEqual([]);
  const { cards, relics, enemies } = noir.content, pages = { cards: model.cards.map((c) => c.def.id), relics: Object.keys(relics), enemies: Object.keys(enemies) };
  expect(pages.cards.length).toBeGreaterThan(Object.keys(cards).length / 2);
  expect(Object.entries(pages).flatMap(([of, ids]) => ids.map((id) => `${of}/${slugOf(id)}.html`)).filter((p) => !built.files.has(p))).toEqual([]);
});

// The wiki-v2 look, defect 10: the build's report, with its retired rules, dates and seeds, shipped in the player's site.
it("works from any path, and keeps the build's report out of the player's site", () => {
  expect(built.report).toContain("How this wiki is checked");
  expect([...built.files].filter(([path, text]) => path === "checks.html" || text.includes("checks.html") || (path.endsWith(".html") && /\s(?:href|src)="\/(?!\/)/.test(text))).map(([p]) => p)).toEqual([]);
});

// Over a slow line, 2026-12-23: the letters came two seconds after the page, and the whole page rose by a row.
it("has letters of the reader's own device, set to the same height, next behind each face that comes over the line", () => {
  const css = `${built.files.get("assets/site.css")}${PLAN_CSS}`, set = [...css.matchAll(/@font-face \{ font-family: "([^"]+)"; src: local\([^}]*ascent-override/g)].map((m) => m[1]);
  const fetched = [...built.files.get("index.html")!.matchAll(/family=([^:&"]+)/g)].map((m) => m[1]!.replaceAll("+", " "));
  const behind = fetched.map((face) => [...css.matchAll(new RegExp(`: "${face}"(?:, "([^"]+)")?`, "g"))].map((m) => m[1]));
  expect(fetched.length).toBeGreaterThan(0);
  expect(fetched.filter((_, i) => behind[i]!.length === 0 || behind[i]!.some((face) => !set.includes(face)))).toEqual([]);
});

// An ordered list of Markdown counts for itself, so rule 151 after rule 11 read as 12. Pelagic, 2026-12-22: Carmine's
// Biggest, a foe of Act 1, failed the manual for naming Carmine of Act 3.
it("gives each rule of the manual its own number, and names nobody met after Act 1", () => {
  const md = built.files.get("manual.md")!, numbers = [...md.matchAll(/^- \*\*(\d+)\.\*\* /gm)].map((m) => Number(m[1]));
  expect(numbers.toSorted((a, b) => a - b)).toEqual(Object.keys(model.wiki.rules).map(Number).toSorted((a, b) => a - b));
  const later = laterActNames(model)[0]!, foe = model.enemies.find((e) => e.def.acts.includes(1))!;
  const dog: Model = { ...model, enemies: [...model.enemies, { ...foe, def: { ...foe.def, name: `${later}'s Dog` } }] };
  expect([`${later}'s Dog bites.`, `${later} bites, and ${later}'s Dog.`].map((said) => laterActMentions(dog, said))).toEqual([[], [later]]);
});

it("finds a rule told without a figure it states, though not one its design's example ends on, and a gap in the numbers", () => {
  const { wiki } = source, without = (n: number, text: string) => checkPlayerRules({ ...model, wiki: { ...wiki, rules: { ...wiki.rules, [n]: text } } }, book).details;
  expect(without(74, "**Exposed:** its owner takes more attack damage.")).toEqual(["rule 74: the bible states 50%, the player's text does not"]);
  // Harrow's rule 172, 2026-12-23: the player's text said its example shorter.
  const quoting = { ...book, rules: book.rules.map((r) => (r.n === 74 ? { ...r, text: `${r.text} The page says "Exposed 3: 75% more".` } : r)) };
  expect(checkPlayerRules(model, quoting).details).toEqual([]);
  expect(numberingProblems(extractRules("## 2. R\n### 2.1 A\n1. a\n3. c\n3. c again"))).toEqual(["rule 2 is missing", "rule 3 appears 2 times"]);
  expect(book).toEqual(extractFromBible());
});

// The owner, 2026-12-06: "when you're writing something you don't include the process of achieving it".
// 2026-12-20: the card Previously On read as rule history on 125 pages. 2026-12-21: "it is no longer Ravenous" too.
it("finds how a thing came to be in what a player reads, and lets a name and a state in play through", () => {
  const [first, ...rest] = model.cards, named: Model = { ...model, cards: [{ ...first!, def: { ...first!.def, name: "Previously On" } }, ...rest] };
  const found = (text: string) => checkPlayerText(named, new Map([["x.html", `<main><p>${text}</p></main>`]]), "").details.length;
  for (const s of ["Gain 5 Block (2026-12-03).", "Gain 5 Block. (Owner)", "This rule was changed after playtests.", "Block no longer lasts.", "Grit is now permanent.", "Per the maintainer's ruling 12.", "Hesitate [J] replaces it.", "Previously, it drew 3."]) expect(found(s), s).toBeGreaterThan(0);
  for (const s of ["The hit as it will land if you end your turn now.", "It vanishes, since no day is left to follow it.", "Search the study is Rewritten to 4 of lens.", "Previously On draws 1 more.", "It is no longer Drunk, and you no longer draw."]) expect(found(s), s).toBe(0);
});

// Review R33: what a step does as it fills was on no page, then in other words than the screen's.
it("finds a fight's page that leaves out what a step does as it fills, words it apart from the screen, or gives it to another step", () => {
  const page = "cases/the-ledger-cage.html", html = built.files.get(page)!, check = (now: string) => checkOnFill(model, new Map([...built.files, [page, now]])).details;
  expect(check(html.replace(/<br><span class="on-fill">.*?<!--\/on-fill--><\/span>/s, ""))).toEqual([expect.stringMatching(/its page says nothing$/)]);
  expect(check(html.replace(/(<span class="on-fill">).*?(<!--\/on-fill--><\/span>)/s, "$1When it fills: Every Debtor flees$2"))).toEqual([expect.stringContaining("its page says “When it fills: Every Debtor flees”")]);
  expect(check(html.replace(/(<li data-step="the_wire_cage">.*?)(<\/li>)/s, '$1<br><span class="on-fill">When it fills, he leaves.<!--/on-fill--></span>$2'))).toEqual([expect.stringContaining("it does nothing when it fills")]);
});

it("finds an example that ends another way than the rules play it", () => {
  const [example] = source.examples, wrong = { ...example!, id: "wrong", script: [...example!.script, { expect: [{ check: "hp" as const, is: 9999 }] }] };
  expect(checkExamples(buildModel(source, book, [example!, wrong] as typeof source.examples)).details).toEqual([expect.stringMatching(/^wrong at step \d+: /)]);
});

it("says how a fight is reached, and what a flag is set by and changes, a move once however many ids it is kept under", () => {
  const facts = caseFacts(noir), reached = (id: string) => facts.find((c) => c.def.id === id)!.reachedBy.join(" ");
  expect(reached("ashworth_study")).toMatch(/joins the board when you close Down in the Wine Cellar/);
  expect(reached(noir.content.acts.find((a) => a.act === 2)!.lateCase!)).toMatch(/^Act 2's late case, on day \d+/);
  const fire = flagFacts(noir).find((f) => f.id === "fire_unanswered")!;
  expect([fire.setBy[0]!.says, fire.changes[0]!.says]).toEqual(["the lead “Smoke Over Tar Street” going cold", expect.stringContaining("The Jungle Under the Viaduct")]);
  // Delve!, 2026-12-22: its flags page said "Stand in the Dark" and "Stand in the Dark".
  const goon = Object.values(noir.content.enemies).find((e) => e.id === "goon")!, hit = goon.pattern.actions[0]!;
  const reads = (id: string, name: string) => ({ ...hit, id, name, effect: [{ op: "if", cond: { cond: "flag", flag: "joe_named", set: true }, then: [], else: hit.effect }] });
  const its = { ...goon, pattern: { ...goon.pattern, actions: [...goon.pattern.actions, reads("one", "Look Away"), reads("old", "Look Away"), reads("two", "Stand Aside")] } };
  const told = flagFacts({ ...noir, content: { ...noir.content, enemies: { ...noir.content.enemies, [goon.id]: its } } } as unknown as typeof noir).find((f) => f.id === "joe_named")!.changes.filter((l) => l.says.includes("Look Away"));
  expect(told.map((l) => l.says)).toEqual([expect.stringContaining("in “Look Away” and “Stand Aside”")]);
});

// Bug (2026-12-25): a case that also gives a card made better, one thrown out or a pick of cards had its money alone on its page.
it("says all that a way of ending a case gives, not its money alone", () => {
  const giving = Object.values(noir.content.cases).filter((c) => c.pays?.some((w) => w.gives?.some((g) => g.grant !== "more")));
  expect(giving.length).toBeGreaterThan(0);
  for (const c of giving) expect(paysText(noir, c), c.name).not.toBe(paysText(noir, { ...c, pays: c.pays!.map(({ gives: _, ...way }) => way) as unknown as NonNullable<typeof c.pays> }));
});
