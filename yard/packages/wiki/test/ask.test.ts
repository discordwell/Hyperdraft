// `wiki/ask.json` (src/ask.ts): all a game's wiki says as plain text, one file beside the page, which the ask box and the
// site's ask answer from. What it holds of a page and what it keeps back; on the harness's stub game, given three acts.

import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it, onTestFinished } from "vitest";
import type { ActNo, EnemyDef, Game } from "@yard/core";
import { wordsOf } from "@yard/core";
import { terms } from "../../../harness/scaffold/wiki/terms.ts";
import { readManifest } from "../../core/node/manifest.ts";
import { testDir } from "../../tmp/src/test.ts";
import { askFor, packGame, writeAsk } from "../bin/ask.ts";
import type { AskFile } from "../src/ask.ts";
import { shellAskFile, spoilerFoe, wikiAskFile } from "../src/ask.ts";
import type { OwnEntries } from "../src/entries-own.ts";
import { loadSource } from "../src/game.ts";
import { cardsOf } from "../src/made/cards.ts";
import type { Marker } from "../src/made/mark.ts";
import type { GameTerm, GameTerms } from "../src/registry.ts";
import { OTHER_WORDS, pagesAt } from "../src/registry.ts";
import { moveDoes } from "../src/said.ts";

const stub = readManifest("stub"), pack = await packGame(stub), [dummyId, dummy] = Object.entries(pack.content.enemies)[0]!;
const foe = (id: string, name: string, act: ActNo, more: Partial<EnemyDef> = {}): EnemyDef => ({ ...dummy, id: id as EnemyDef["id"], name, acts: [act], ...more });
const withFoes = (...foes: readonly EnemyDef[]): typeof pack => ({ ...pack, content: { ...pack.content, acts: [1, 2, 3].map((act) => ({ ...pack.content.acts[0], act })) as unknown as Game["content"]["acts"], enemies: { ...pack.content.enemies, ...Object.fromEntries(foes.map((f) => [f.id, f])) } } });
const file = (g: typeof pack = pack, its: GameTerms = terms, more: Parameters<typeof shellAskFile>[4] = {}): AskFile => shellAskFile(g, "stub", stub.title, its, more);
const page = (f: AskFile, id: string) => [...f.pages, ...(f.later ?? [])].find((p) => p.id === id)!;
const lines = (f: AskFile, id: string): string[] => page(f, id).text.split("\n");
const word = (id: string, name: string): GameTerm => ({ id, name, kind: "keyword", short: "A word.", page: ["A word."], rules: [], makes: [], reads: [] });
const block = (...said: string[]): GameTerms => ({ ...terms, terms: terms.terms.map((t) => (t.id === "block" ? { ...t, page: said } : t)) });

// 2026-12-19, read in the built files: a move said its name twice, a page a line twice, and statuses nobody meets had pages.
it("tells each card, foe, term and rule once, and links only pages it has", async () => {
  const f = (await askFor(stub))!, ids = f.pages.map((p) => p.id);
  expect([new Set(ids).size, f.pages.filter((p) => p.title.trim() === "" || p.text.trim() === "")]).toEqual([ids.length, []]);
  expect(f.pages.flatMap((p) => [...p.links, ...(p.makes ?? []), ...(p.reads ?? [])].filter((to) => !ids.includes(to)).map((to) => `${p.id} -> ${to}`))).toEqual([]);
  expect(ids.filter((id) => id.startsWith("t:"))).toEqual(["t:block", "t:drunk"]);
  expect(page(f, "c:scaffold_guard")).toMatchObject({ text: "Scaffold Guard (costs 1): Gain 5 Block.\nScaffold Guard+ (costs 1): Gain 8 Block.", links: ["t:block"] });
  expect(lines(f, `e:${dummyId}`)).toEqual(["Health 30.", "Its moves go in order: Swing, then Brace, then round again.", "Swing: 6 damage.", "Brace: 3 damage and gains 4 Block."]);
  expect(lines(file(pack, block("Stops a hit.", "Stops a hit.")), "t:block").filter((l) => l === "Stops a hit.")).toHaveLength(1);
});

// Delve!, 2026-12-23: each card's page began at level 0, where no card of a run ever is, and 2026-12-25 the wiki in the game
// said "Hit 3" of each card whose face beside it said "Hit 5". Pelagic, 2026-12-22: a card said neither its cost nor its body.
it("tells a card from the tier a run starts at, and its cost as the game's module says it", () => {
  const { mechanics } = pack.rules, cardHead = (_: unknown, def: { readonly name: string }, tier: number) => (def.name === "Scaffold Guard" ? `${2 - tier} Glow` : null);
  const from1 = { ...pack, content: { ...pack.content, tuning: { ...pack.content.tuning, starterTier: 1 } } }, headed = { ...pack, rules: { ...pack.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, cardHead } } } };
  expect(lines(file(from1), "c:scaffold_guard").filter((l) => l.startsWith("Scaffold Guard"))).toEqual([expect.stringContaining("Gain 8 Block.")]);
  const tiers = cardsOf(from1, {} as OwnEntries, { mark: (s: string) => s, words: () => [] } as unknown as Marker).find((c) => c.id === "scaffold_guard")!.tiers;
  expect(tiers.map((t) => t.text.map((s) => s.text))).toEqual([["Gain 8 Block."]]);
  expect(lines(file(headed), "c:scaffold_guard")).toEqual(["Scaffold Guard (2 Glow): Gain 5 Block.", "Scaffold Guard+ (1 Glow): Gain 8 Block."]);
});

// The Beast, 2026-12-22: the Grey Man has a card discarded for every second one played, and the page and the ask box gave his
// moves alone; how hard a thing pushes was on its hosted page alone. "Batter 4" and "Reload" stood with no word for them.
it("tells a foe's own rules, what the game's wiki says of it, and each move in words", () => {
  const field = { id: "field", name: "Field", says: "Every second card you play discards another" }, parts = (place?: "first" | "moves") => ({ parts: (id: string) => (id === dummyId ? [{ title: "Turns", lines: ["It grows."], ...(place === undefined ? {} : { place }) }] : []) });
  expect(lines(file(withFoes(foe(dummyId, dummy.name, 1, { traits: [field] }))), `e:${dummyId}`).at(-1)).toBe("Field: Every second card you play discards another.");
  const kit = lines(file(), `e:${dummyId}`), said = (place?: "first" | "moves") => lines(file(pack, terms, parts(place)), `e:${dummyId}`);
  expect([said("moves"), said("first"), said()]).toEqual([[kit[0], "It grows."], [kit[0], "It grows.", ...kit.slice(1)], [...kit, "It grows."]]);
  const does = [["Bite", "Bite 8"], ["Tear", "Tear 4x2"], ["Batter", "Batter 14 (twice as hard on a wall)"], ["Howl", "Howl: gains 2 Rise"], ["Reload", "Reload"]].map(([name, text]) => moveDoes(name!, text!));
  expect(does).toEqual(["8 damage", "4 damage twice", "14 damage (twice as hard on a wall)", "gains 2 Rise", "does nothing"]);
});

// Pelagic's lead, 2026-12-22: only the last act's foes were kept back. Mothlight's, the same day: a boss's second shape stood
// in the list of foes from the act's first stop, while his page did not say that he comes back.
it("keeps back the foes of each act from the one the game names, and what a foe comes back as until it has stood", () => {
  const back = { id: "back", name: "Comes back", says: "When it falls, the Kraken." }, g = withFoes(foe("eel", "Eel", 2, { traits: [back] }), foe("kraken", "Kraken", 2), foe("whale", "Whale", 3));
  const held = (f: AskFile) => (f.later ?? []).map((p) => `${p.id} ${p.act}`), comesBack = { eel: ["kraken"] };
  expect([held(file(g)), held(file(g, terms, { foldsFrom: 2, lastAct: "left out" }))]).toEqual([["e:whale 3"], ["e:eel 2", "e:kraken 2"]]);
  const f = file(g, terms, { foldsFrom: 2, comesBack });
  expect([held(f), JSON.stringify(f.pages).match(/Eel|Whale|Kraken/i), [1, 2, 3].map((act) => pagesAt(f, act).held.length)]).toEqual([["e:eel 2", "e:whale 3"], null, [2, 1, 0]]);
  expect(lines(f, "e:eel")).toContain("Comes back: When it falls, the Kraken.");
  expect(JSON.stringify(f.later)).not.toContain("e:kraken");
  expect(f.met!.map((p) => [p.id, p.met])).toEqual([["e:eel", ["e:kraken"]], ["e:kraken", ["e:kraken"]]]);
  const { game, ...noir } = loadSource(), hidden = Object.values(game.content.enemies).filter((d) => spoilerFoe(game, d)), its = wikiAskFile({ game, ...noir }, "noir", "Harrow");
  expect([hidden.length > 0, its.pages.filter((p) => hidden.some((d) => p.id === `e:${d.id}`))]).toEqual([true, []]);
});

// 2026-12-19 and 22: a page that named "Behind the Wall" linked wall, and a foe's move "Duck Away" the card Duck.
it("links a thing a page names, and no term or card whose word stands inside another's name", () => {
  const links = (f: AskFile, id: string) => page(f, id).links, guard = (said: string) => links(file(pack, { ...block(said), terms: [word("guard", "Guard"), ...block(said).terms] }), "t:block");
  expect([guard("Scaffold Guard gives it."), guard("A Guard gives it.")]).toEqual([expect.not.arrayContaining(["t:guard"]), expect.arrayContaining(["t:guard"])]);
  expect(guard("Scaffold Guard gives it.")).toContain("c:scaffold_guard");
  const [first, ...rest] = dummy.pattern.actions, ducks = withFoes(foe(dummyId, dummy.name, 1, { pattern: { ...dummy.pattern, actions: [{ ...first!, name: "Duck Behind Cover" }, ...rest] as unknown as EnemyDef["pattern"]["actions"] } }));
  const cards = Object.fromEntries(Object.entries(ducks.content.cards).map(([id, c]) => [id, c.name === "Scaffold Guard" ? { ...c, name: "Duck" } : c]));
  expect(links(file({ ...ducks, content: { ...ducks.content, cards } } as typeof pack, { ...terms, terms: [word("cover", "Cover"), ...terms.terms] }), `e:${dummyId}`)).toEqual(["t:block"]);
});

// As asked, 2026-12-21 and 22: the words a player brings for a page, and the questions it answers.
it("tells with a page the words players bring for it and the questions it answers, and refuses them for a page it does not hold", () => {
  const its = [{ id: "stays", q: "Does Scaffold Brace keep it?", a: "No." }], f = file(pack, { ...terms, asks: { "t:block": ["shield", "take a hit"] }, questions: { "t:block": its }, pages: [{ id: "run.rest", title: "Rest", text: "Sleep and heal.", asks: ["sleep"] }] });
  expect(lines(f, "t:block")).toEqual(expect.arrayContaining(["Does Scaffold Brace keep it? No.", `${OTHER_WORDS}shield, take a hit.`]));
  expect([page(f, "t:block").questions, page(f, "t:block").links.includes("c:scaffold_brace"), page(f, "u:run.rest").text]).toEqual([its, true, `Sleep and heal.\n${OTHER_WORDS}sleep.`]);
  for (const wrong of [{ asks: { "t:nothing": ["shield"] } }, { questions: { "t:nothing": its } }]) expect(() => file(pack, { ...terms, ...wrong })).toThrow("t:nothing");
});

// Harrow, 2026-12-22: the ask called every game's relics trophies. The Beast, 2026-12-24: its rules' ids, whose words its
// screen no longer uses, were its rules' titles.
it("calls a relic and a rule as the game does", () => {
  const called = (relic: string) => file({ ...pack, words: { ...wordsOf(pack), relic } }).relic, titled = (g: typeof pack, its = terms) => page(file(g, its), "u:case.spend").title;
  expect([file().relic, called("trophy")]).toEqual([["relic", "relics"], ["trophy", "trophies"]]);
  const { mechanics } = pack.rules, own = { ...pack, rules: { ...pack.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, rules: mechanics.defining.rules.map((r) => (r.id === "case.spend" ? { ...r, title: "Paying" } : r)) } } } };
  expect([titled(pack), titled(own), titled(pack, { ...terms, ruleTitles: { "case.spend": "In plain words" } })]).toEqual(["Spend", "Paying", "In plain words"]);
  expect(() => titled(pack, { ...terms, ruleTitles: { "case.none": "Nothing" } })).toThrow("case.none");
});

it("is written beside the page of a game that names its terms, with what its wiki module says, and is the game's own where it brings one", async () => {
  const dir = testDir("yard-ask-"), own = { v: 1, game: "stub", title: "Own", build: "0123456789abcdef", pages: [] };
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  expect((JSON.parse(readFileSync((await writeAsk(stub, join(dir, "stub")))!, "utf8")) as AskFile).game).toBe("stub");
  expect([await writeAsk(readManifest("bench"), join(dir, "bench")), existsSync(join(dir, "bench"))]).toEqual([null, false]);
  writeFileSync(join(dir, "wiki.mjs"), `export const wikiData = { own: { enemyParts: () => [{ title: "Turns", lines: ["It grows."] }] } };\n`);
  expect(lines((await askFor({ ...stub, wiki: relative(stub.root, join(dir, "wiki.mjs")) }))!, `e:${dummyId}`).at(-1)).toBe("It grows.");
  writeFileSync(join(dir, "pack.mjs"), `export const run = {};\nexport const ask = ${JSON.stringify(own)};\n`);
  expect(await askFor({ ...stub, pack: { module: relative(stub.root, join(dir, "pack.mjs")), export: "run" } })).toEqual(own);
});
