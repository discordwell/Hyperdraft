// `wiki/ask.json` (ask.ts; the YARD kit's design 2.2): the whole of what a game's wiki says, as plain text, one file
// beside the page. Its shape is the contract the in-game pages, the ask box and the site's ask endpoint read; its links
// name only pages of the file; and nothing the static wiki hides (a foe first met in a game's last act) is in it.

import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import type { EnemyDef, Mechanic, Words } from "@yard/core";
import { wordsOf } from "@yard/core";
import { readManifest } from "../../core/node/manifest.ts";
import { askFor, packGame, writeAsk } from "../bin/ask.ts";
import { wikiFrom } from "../bin/which-game.ts";
import type { AskFile } from "../src/ask.ts";
import { askBuild, shellAskFile, spoilerFoe, wikiAskFile } from "../src/ask.ts";
import type { OwnEntries } from "../src/entries-own.ts";
import { cardsOf } from "../src/made/cards.ts";
import type { Marker } from "../src/made/mark.ts";
import type { GameTerms } from "../src/registry.ts";
import { OTHER_WORDS, pagesAt } from "../src/registry.ts";
import { moveDoes } from "../src/said.ts";
import { terms } from "../../../harness/scaffold/wiki/terms.ts";
import { loadSource } from "../src/game.ts";
import { testDir } from "../../tmp/src/test.ts";

const PREFIX: Readonly<Record<string, string>> = { t: "term", c: "card", r: "trophy", e: "foe", u: "rule" };

/** Every way a file breaks the contract's shape, a line each. */
function shapeFaults(f: AskFile): string[] {
  const out: string[] = [];
  if (f.v !== 1) out.push(`v is ${String(f.v)}`);
  if (!/^[0-9a-f]{16}$/.test(f.build)) out.push(`build ${f.build} is not a hash`);
  const ids = new Set<string>();
  for (const p of f.pages) {
    if (ids.has(p.id)) out.push(`${p.id} twice`);
    ids.add(p.id);
    const kind = PREFIX[p.id.slice(0, p.id.indexOf(":"))];
    if (kind !== p.kind) out.push(`${p.id} is a ${p.kind}`);
    if (p.title.trim() === "" || p.text.trim() === "") out.push(`${p.id} has no title or no text`);
    if (p.kind === "term" && (p.short === undefined || p.makes === undefined || p.reads === undefined)) out.push(`${p.id} has no short, makes or reads`);
  }
  return out;
}

/** Each link, maker and reader that names no page of the file. */
const loose = (f: AskFile): string[] => {
  const ids = new Set(f.pages.map((p) => p.id));
  return f.pages.flatMap((p) => [...p.links, ...(p.makes ?? []), ...(p.reads ?? [])].filter((l) => !ids.has(l)).map((l) => `${p.id} -> ${l}`));
};

describe("the ask file of a game the shell draws", () => {
  it("holds the stub's terms (Block and Drunk: none of its status rows is met in it), its cards at every tier, its foe and its rules, in the contract's shape", async () => {
    const f = (await askFor(readManifest("stub")))!;
    expect(shapeFaults(f)).toEqual([]);
    expect([f.v, f.game, f.title]).toEqual([1, "stub", readManifest("stub").title]);
    expect(f.pages.filter((p) => p.kind === "term").map((p) => p.id)).toEqual(["t:block", "t:drunk"]);
    const block = f.pages.find((p) => p.id === "t:block")!;
    expect(block.makes).toEqual(["c:scaffold_guard", "c:scaffold_brace", "e:scaffold_dummy"]);
    expect(block.text.split("\n").at(-1)).toBe("Makes it: Scaffold Guard, Scaffold Brace, Scaffold Dummy.");
    expect(f.pages.find((p) => p.id === "c:scaffold_guard")).toMatchObject({ text: "Scaffold Guard (costs 1): Gain 5 Block.\nScaffold Guard+ (costs 1): Gain 8 Block.", links: ["t:block"] });
    expect(f.pages.some((p) => p.id === "e:scaffold_dummy") && f.pages.some((p) => p.id === "u:case.spend")).toBe(true);
    expect(f.build).toBe(askBuild(JSON.stringify({ v: 1, game: f.game, title: f.title, relic: f.relic, pages: f.pages })));
  });

  it("is the pack's own where the pack exports one: a game with rules of its own has no core content to read", async () => {
    const dir = testDir("yard-ask-");
    try {
      const own: AskFile = { v: 1, game: "stub", title: "Own", build: "0123456789abcdef", pages: [{ id: "t:block", kind: "term", title: "Block", short: "Stops a hit.", text: "Stops a hit.", links: [], makes: [], reads: [] }] };
      writeFileSync(join(dir, "pack.mjs"), `export const run = {};\nexport const ask = ${JSON.stringify(own)};\n`);
      const m = readManifest("stub");
      expect(await askFor({ ...m, pack: { module: relative(m.root, join(dir, "pack.mjs")), export: "run" } })).toEqual(own);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  // The verifier of 2026-12-19 read these in the built files: a foe's move said its name twice ("Howl: Howl: gains 2
  // Rise"), a rule that makes a term was listed as if it were a thing ("Makes it: Salt."), a page said a line twice, and
  // the classic statuses a game's table carries and nothing in the game meets had pages.
  it("says each foe's move once, names a rule that makes a term as a rule, says no line twice and leaves out a status nobody meets", async () => {
    const m = readManifest("stub");
    const f = (await askFor(m))!;
    expect(f.pages.find((p) => p.id === "e:scaffold_dummy")!.text).toBe("Health 30.\nIts moves go in order: Swing, then Brace, then round again.\nSwing: 6 damage.\nBrace: 3 damage and gains 4 Block.");
    const pack = await packGame(m);
    const block = { ...terms.terms[0]!, page: [terms.terms[0]!.short, terms.terms[0]!.short, "A hit takes Block before health."], makes: [...terms.terms[0]!.makes, { kind: "rule" as const, id: "case.spend" }] };
    const g = shellAskFile(pack, "stub", m.title, { ...terms, terms: [block, ...terms.terms.slice(1)] });
    const text = g.pages.find((p) => p.id === "t:block")!.text.split("\n");
    expect(text).toEqual([block.short, "A hit takes Block before health.", "Makes it: Scaffold Guard, Scaffold Brace, Scaffold Dummy.", "Made by the rule Spend."]);
    expect(g.pages.filter((p) => p.kind === "term").map((p) => p.id)).toEqual(["t:block", "t:drunk"]);
  });

  // Regression (2026-12-23): each of Delve!'s card pages began with the card at level 0, where no card of a run ever is; and
  // (2026-12-25) the wiki in the game said "Hit 3" of each card whose face beside it said "Hit 5".
  it("begins a card's page at the game's starting tier", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const from1 = { ...pack, content: { ...pack.content, tuning: { ...pack.content.tuning, starterTier: 1 } } };
    const lines = (g: typeof pack) => shellAskFile(g, "stub", m.title, terms).pages.find((p) => p.id === "c:scaffold_guard")!.text.split("\n").filter((l) => l.startsWith("Scaffold Guard"));
    expect([lines(pack).length, lines(from1).length]).toEqual([2, 1]);
    expect(lines(from1)[0]).toContain("Gain 8 Block.");
    const tiers = cardsOf(from1, {} as OwnEntries, { mark: (s: string) => s, words: () => [] } as unknown as Marker).find((c) => c.id === "scaffold_guard")!.tiers;
    expect(tiers.map((t) => t.text.map((s) => s.text))).toEqual([["Gain 8 Block."]]);
  });

  it("titles a rule's page as the game says, and by its id where it says nothing", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const titles = (t: GameTerms) => shellAskFile(pack, "stub", m.title, t).pages.filter((p) => p.kind === "rule").map((p) => [p.id, p.title] as const);
    const [first, ...rest] = titles(terms);
    const id = first![0].slice("u:".length);
    expect(titles({ ...terms, ruleTitles: { [id]: "In plain words" } })).toEqual([[first![0], "In plain words"], ...rest]);
    expect(() => titles({ ...terms, ruleTitles: { "case.none": "Nothing" } })).toThrow("case.none");
  });

  // Regression (2026-12-22): the Beast's Grey Man has a card discarded for every second one played, which his hover and the
  // hosted page said; his page in the game and the ask file, which the ask box answers from, gave his moves alone.
  it("says a foe's own rules after its moves", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const [id, dummy] = Object.entries(pack.content.enemies)[0]!;
    const field = { id: "field", name: "Antimemetic field", says: "Every second card you play discards another" };
    const g = { ...pack, content: { ...pack.content, enemies: { ...pack.content.enemies, [id]: { ...dummy, traits: [field] } } } };
    const page = shellAskFile(g, "stub", m.title, terms).pages.find((p) => p.id === `e:${id}`)!;
    expect(page.text.split("\n").at(-1)).toBe("Antimemetic field: Every second card you play discards another.");
  });

  // Pelagic's lead asked for these four, 2026-12-22, each seen on their built pages: a card said neither its cost nor its
  // body, a hunter's strikes were told a turn too weak beside its own lines, and only the last act's foes were kept back.
  describe("a game whose module writes a card's head and says its foes' turns itself", () => {
    const stub = readManifest("stub");
    const three = async () => {
      const pack = await packGame(stub);
      const [id, dummy] = Object.entries(pack.content.enemies)[0]!;
      const at = (act: number, name: string) => ({ ...dummy, id: name.toLowerCase() as typeof dummy.id, name, acts: [act] });
      const foes = [at(2, "Eel"), at(3, "Whale")];
      const act1 = pack.content.acts[0];
      const acts: typeof pack.content.acts = [act1, { ...act1, act: 2 }, { ...act1, act: 3 }];
      return { id, game: { ...pack, content: { ...pack.content, acts, enemies: { ...pack.content.enemies, ...Object.fromEntries(foes.map((f) => [f.id, f])) } } } };
    };
    const page = (f: AskFile, id: string) => [...f.pages, ...(f.later ?? [])].find((p) => p.id === id)!;

    it("says a card's cost, kind and body as the module does, at each tier", async () => {
      const { game } = await three();
      const { mechanics } = game.rules;
      const cardHead: Mechanic["cardHead"] = (_, def, tier) => (def.name === "Scaffold Guard" ? `${2 - tier} Glow, 2/${3 + tier} follower` : null);
      const headed = { ...game, rules: { ...game.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, cardHead } } } };
      const f = shellAskFile(headed, "stub", stub.title, terms);
      expect(page(f, "c:scaffold_guard").text).toBe("Scaffold Guard (2 Glow, 2/3 follower): Gain 5 Block.\nScaffold Guard+ (1 Glow, 2/4 follower): Gain 8 Block.");
      expect(page(f, "c:scaffold_brace").text).toMatch(/^Scaffold Brace \(costs \d\): /);
    });

    it("puts the module's own lines on a foe where it says: first, in place of the kit's moves, or after them", async () => {
      const { id, game } = await three();
      const said = (place?: "first" | "moves") => page(shellAskFile(game, "stub", stub.title, terms, { parts: (e) => (e === id ? [{ title: "Turn by turn", lines: ["On turn 1 it grows.", "Then it strikes for 5."], ...(place === undefined ? {} : { place }) }] : []) }), `e:${id}`).text.split("\n");
      const own = ["On turn 1 it grows.", "Then it strikes for 5."];
      const kit = ["Its moves go in order: Swing, then Brace, then round again.", "Swing: 6 damage.", "Brace: 3 damage and gains 4 Block."];
      expect(said("moves")).toEqual(["Health 30.", ...own]);
      expect(said("first")).toEqual(["Health 30.", ...own, ...kit]);
      expect(said()).toEqual(["Health 30.", ...kit, ...own]);
    });

    it("holds back the foes of each act from the one the game names, under their own act, and names none before it", async () => {
      const { game } = await three();
      const last = shellAskFile(game, "stub", stub.title, terms);
      expect([last.pages.some((p) => p.id === "e:eel"), last.later!.map((p) => [p.id, p.act])]).toEqual([true, [["e:whale", 3]]]);
      const from2 = shellAskFile(game, "stub", stub.title, terms, { foldsFrom: 2 });
      expect(from2.pages.filter((p) => p.kind === "foe").map((p) => p.id)).toEqual(["e:scaffold_dummy"]);
      expect(from2.later!.map((p) => [p.id, p.act])).toEqual([["e:eel", 2], ["e:whale", 3]]);
      expect(shapeFaults({ ...from2, pages: [...from2.pages, ...from2.later!] })).toEqual([]);
      expect(JSON.stringify(from2.pages)).not.toMatch(/Eel|Whale/);
      expect([1, 2, 3].map((act) => pagesAt(from2, act).held.length)).toEqual([2, 1, 0]);
      // A game that leaves its last act out has none of it in the file, held back or not.
      expect(shellAskFile(game, "stub", stub.title, terms, { foldsFrom: 2, lastAct: "left out" }).later!.map((p) => p.id)).toEqual(["e:eel"]);
    });

    // A boss's second shape is a surprise in its own act too: opened by the act alone, its page stood in the game's list
    // of foes from the act's first stop. That the boss comes back is none, for its plate says so from the start (the lead
    // of Mothlight, 2026-12-22): its page left that out until it had happened.
    it("says from the start that a foe comes back, and has no page of what rises before that has stood", async () => {
      const { game } = await three();
      const [eel, whale] = ["Eel", "Whale"].map((name) => Object.values(game.content.enemies as Readonly<Record<string, EnemyDef>>).find((d) => d.name === name)!);
      const traits = [{ id: "bites", name: "Bites", says: "It bites." }, { id: "back", name: "Comes back", says: "When it falls, the Kraken." }];
      const enemies = { ...game.content.enemies, [eel!.id]: { ...eel!, traits }, kraken: { ...eel!, id: "kraken" as EnemyDef["id"], name: "Kraken" } };
      const f = shellAskFile({ ...game, content: { ...game.content, enemies } }, "stub", stub.title, terms, { foldsFrom: 2, comesBack: { [eel!.id]: ["kraken"] } });
      expect(f.later!.map((p) => p.id)).toEqual(["e:eel", `e:${whale!.id}`]);
      expect(JSON.stringify(f.pages)).not.toMatch(/Kraken|kraken/);
      expect(f.later![0]!.text).toContain("Bites: It bites.\nComes back: When it falls, the Kraken.");
      expect(JSON.stringify(f.later)).not.toContain("e:kraken");
      expect(f.met!.map((p) => [p.id, p.met])).toEqual([["e:eel", ["e:kraken"]], ["e:kraken", ["e:kraken"]]]);
      expect(f.met![0]).toMatchObject({ text: f.later![0]!.text, links: expect.arrayContaining(["e:kraken"]) });
    });
  });

  // Regression (2026-12-22): what a game's wiki data says of a foe (how hard a thing pushes in the cage, where a foe of
  // Last Train stands) was on its hosted page alone. Read off the data, so a game may say it in other words tomorrow.
  it.each(["beast", "delve"])("says what the wiki data of %s has on each foe, as its hosted page does", async (id) => {
    const m = readManifest(id);
    const parts = (await wikiFrom(m, "the ask file's test")).game.source().own.enemyParts!;
    const foes = (await askFor(m))!.pages.filter((p) => p.kind === "foe");
    const own = foes.map((p) => ({ said: p.text.split("\n"), lines: parts(p.id.slice(2)).flatMap((x) => x.lines) }));
    expect(own.some((f) => f.lines.length > 0)).toBe(true);
    expect(own.flatMap((f) => f.lines.filter((l) => !f.said.includes(l)))).toEqual([]);
  });

  // Regression (2026-12-22): "Batter 4" and "Reload" stood on a page as they do on a foe's plate, a figure with no word
  // for it and a move with no word at all.
  it("says a plain hit as damage, and a move that does nothing as that", () => {
    expect([["Bite", "Bite 8"], ["Tear", "Tear 4x2"], ["Swarm", "Swarm 3x4"], ["Batter", "Batter 14 (twice as hard on a wall)"], ["Howl", "Howl: gains 2 Rise"], ["Reload", "Reload"]].map(([name, text]) => moveDoes(name!, text!))).toEqual([
      "8 damage",
      "4 damage twice",
      "3 damage 4 times",
      "14 damage (twice as hard on a wall)",
      "gains 2 Rise",
      "does nothing",
    ]);
  });

  // Regression (2026-12-22): a foe's move "Duck Away" linked the card Duck, and "Swing at the Cab" would link a term cab.
  it("links no card and no term whose word stands inside the name of a foe's move", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const [id, dummy] = Object.entries(pack.content.enemies)[0]!;
    const [guardId, guard] = Object.entries(pack.content.cards).find(([, c]) => c.name === "Scaffold Guard")!;
    const [first, ...rest] = dummy.pattern.actions;
    const actions = [{ ...first!, name: "Duck Behind Cover" }, ...rest];
    const g = { ...pack, content: { ...pack.content, cards: { ...pack.content.cards, [guardId]: { ...guard, name: "Duck" } }, enemies: { ...pack.content.enemies, [id]: { ...dummy, pattern: { ...dummy.pattern, actions } } } } };
    const cover = { id: "cover", name: "Cover", kind: "keyword" as const, short: "A word.", page: ["A word."], rules: [], makes: [], reads: [] };
    const page = shellAskFile(g, "stub", m.title, { ...terms, terms: [cover, ...terms.terms] }).pages.find((p) => p.id === `e:${id}`)!;
    expect(page.text).toContain("Duck Behind Cover: 6 damage.");
    expect(page.links).toEqual(["t:block"]);
  });

  // The wiki-data verifier of 2026-12-19: a page that named a card holding a term's word linked the term too ("Behind the
  // Wall" gave wall). A thing's name is read first, whole and as written, in the same pass as the terms (match.ts).
  it("links a thing a page names, and no term whose word stands inside that name", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const guard = { id: "guard", name: "Guard", kind: "keyword" as const, short: "A word.", page: ["A word."], rules: [], makes: [], reads: [] };
    const block = { ...terms.terms[0]!, page: ["Scaffold Guard gives it."] };
    const f = shellAskFile(pack, "stub", m.title, { ...terms, terms: [block, guard, ...terms.terms.slice(1)] });
    const links = f.pages.find((p) => p.id === "t:block")!.links;
    expect(links).toContain("c:scaffold_guard");
    expect(links).not.toContain("t:guard");
    // The word alone is the term's.
    const g = shellAskFile(pack, "stub", m.title, { ...terms, terms: [{ ...block, page: ["A Guard gives it."] }, guard, ...terms.terms.slice(1)] });
    expect(g.pages.find((p) => p.id === "t:block")!.links).toContain("t:guard");
  });

  // The words a player brings for a page (registry.ts `GameTerms.asks`), 2026-12-21: said in the text, where the site's ask
  // finds a page by its words and an older one reads them too.
  it("says the words a player brings for a page as its text's last line, a term's or a rule's, and refuses a page it does not hold", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const f = shellAskFile(pack, "stub", m.title, { ...terms, asks: { "t:block": ["shield", "take a hit"], "u:case.spend": ["pay"] } });
    const last = (id: string) => f.pages.find((p) => p.id === id)!.text.split("\n").at(-1);
    expect([last("t:block"), last("u:case.spend")]).toEqual([`${OTHER_WORDS}shield, take a hit.`, `${OTHER_WORDS}pay.`]);
    expect(f.pages.filter((p) => p.text.includes(OTHER_WORDS))).toHaveLength(2);
    expect(() => shellAskFile(pack, "stub", m.title, { ...terms, asks: { "t:nothing": ["shield"] } })).toThrow("t:nothing");
  });

  // Regression (the reading of Harrow's answers, 2026-12-22): the site's ask called every game's relics trophies, since the
  // file said only that a page is of that kind.
  // The Beast's text builder, 2026-12-24: its rules' ids hold words its screen no longer uses ("Nerve"), and they were titles.
  it("titles a rule by its own title, where it has one, and otherwise by the last part of its id", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const { mechanics } = pack.rules;
    const named = { ...pack, rules: { ...pack.rules, mechanics: { ...mechanics, defining: { ...mechanics.defining, rules: mechanics.defining.rules.map((r) => (r.id === "case.spend" ? { ...r, title: "Paying for a card" } : r)) } } } };
    const title = (g: typeof pack): string => shellAskFile(g, "stub", m.title, terms).pages.find((p) => p.id === "u:case.spend")!.title;
    expect([title(pack), title(named)]).toEqual(["Spend", "Paying for a card"]);
  });

  it("says what its game calls a relic, for one and for many", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const called = (words: Partial<Words>) => shellAskFile({ ...pack, words: { ...wordsOf(pack), ...words } }, "stub", m.title, terms).relic;
    expect(shellAskFile(pack, "stub", m.title, terms).relic).toEqual(["relic", "relics"]);
    expect([called({ relic: "trophy" }), called({ relic: "fitting" })]).toEqual([["trophy", "trophies"], ["fitting", "fittings"]]);
  });

  it("holds the game's own pages, each with the words a player brings for it", async () => {
    const m = readManifest("stub");
    const f = shellAskFile(await packGame(m), "stub", m.title, { ...terms, pages: [{ id: "run.rest", title: "Rest", text: "Sleep and heal.", asks: ["sleep"] }] });
    expect(f.pages.find((p) => p.id === "u:run.rest")).toMatchObject({ kind: "rule", title: "Rest", text: `Sleep and heal.\n${OTHER_WORDS}sleep.` });
  });

  // The questions a page answers (registry.ts `GameTerms.questions`), 2026-12-22: a line of its text each, for the site's ask,
  // and beside it as they are, for the page in the game.
  it("says each question a page answers as a line of its text, before what makes it, links what the answers name, and refuses a page it does not hold", async () => {
    const m = readManifest("stub");
    const pack = await packGame(m);
    const block = [
      { id: "block-gone", q: "Does it stay?", a: "No. It goes as your next turn begins.", also: ["is it kept"] },
      { id: "block-brace", q: "Does Scaffold Brace give it?", a: "Yes." },
    ];
    const f = shellAskFile(pack, "stub", m.title, { ...terms, questions: { "t:block": block, "u:case.spend": [{ id: "spend", q: "Must I pay?", a: "Yes." }] } });
    const page = f.pages.find((p) => p.id === "t:block")!;
    const lines = page.text.split("\n");
    const makes = lines.findIndex((l) => l.startsWith("Makes it: "));
    expect(lines.slice(makes - 2, makes)).toEqual(["Does it stay? No. It goes as your next turn begins.", "Does Scaffold Brace give it? Yes."]);
    expect(page.questions).toEqual(block);
    expect(page.links).toContain("c:scaffold_brace");
    expect(f.pages.find((p) => p.id === "u:case.spend")!.text.split("\n").at(-1)).toBe("Must I pay? Yes.");
    expect(f.pages.filter((p) => p.questions !== undefined).map((p) => p.id).sort()).toEqual(["t:block", "u:case.spend"]);
    expect(() => shellAskFile(pack, "stub", m.title, { ...terms, questions: { "t:nothing": block } })).toThrow("t:nothing");
  });

  it("links only pages of the file", async () => {
    const f = (await askFor(readManifest("stub")))!;
    expect(f.pages.flatMap((p) => p.links).length).toBeGreaterThan(2);
    expect(loose(f)).toEqual([]);
  });

  it("is written beside the page for a game that names its terms, and not for one that names none", async () => {
    const dir = testDir("yard-ask-");
    try {
      expect(await writeAsk(readManifest("stub"), join(dir, "stub"))).toBe(join(dir, "stub", "wiki", "ask.json"));
      expect((JSON.parse(readFileSync(join(dir, "stub", "wiki", "ask.json"), "utf8")) as AskFile).game).toBe("stub");
      expect(await writeAsk(readManifest("bench"), join(dir, "bench"))).toBeNull();
      expect(existsSync(join(dir, "bench"))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("the ask file of the first game, whose wiki is its own static site", () => {
  const source = loadSource();
  const f = wikiAskFile(source, "four-dollars", "Her Mark");
  const hidden = Object.values(source.game.content.enemies).filter((d) => Math.min(...d.acts) === 3);

  it("holds its glossary, its numbered rules, its cards, trophies and foes, in the contract's shape, linking only its own pages", () => {
    expect(shapeFaults(f)).toEqual([]);
    expect(f.pages.filter((p) => p.kind === "term").length).toBe(source.wiki.terms.length);
    expect(f.pages.filter((p) => p.kind === "rule").length).toBe(Object.keys(source.wiki.rules).length);
    expect(f.pages.find((p) => p.id === "t:boot")!.links).toContain("u:1");
    expect(loose(f)).toEqual([]);
  });

  it("holds no foe the static wiki hides: none first met in Act 3, every other foe", () => {
    expect(hidden.length).toBeGreaterThan(0);
    expect(hidden.every((d) => spoilerFoe(source.game, d))).toBe(true);
    const foes = f.pages.filter((p) => p.kind === "foe").map((p) => p.id);
    expect(foes.filter((id) => hidden.some((d) => `e:${d.id}` === id))).toEqual([]);
    expect(foes.length).toBe(Object.keys(source.game.content.enemies).length - hidden.length);
  });
});
