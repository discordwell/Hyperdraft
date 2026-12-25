// A game's terms (src/registry.ts, src/roles.ts, src/term-figures.ts): where a text's words are marked as terms, what the
// game's own data says of who gives a status, and what of a game's terms is refused. On the harness's scaffold game.

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import type { Game } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { terms as scaffoldTerms } from "../../../harness/scaffold/wiki/terms.ts";
import { statusTerms, termsOf } from "../src/game-terms.ts";
import { compileTerm } from "../src/glossary.ts";
import { termsShapeFaults } from "../src/load-terms.ts";
import type { GameTerm, GameTerms } from "../src/registry.ts";
import { compileTerms, findTerms, moveNames, thingNames } from "../src/registry.ts";
import type { MadeBy } from "../src/roles.ts";
import { coreRoles, makerLines, rolesOf } from "../src/roles.ts";
import { ruleWords } from "../src/rule-words.ts";
import { loadRules } from "../src/rules.ts";
import { entityMatchers, rich } from "../src/site/html.ts";
import { figureMisses } from "../src/term-figures.ts";

const term = (t: Partial<GameTerm> & Pick<GameTerm, "id" | "name">): GameTerm => ({ kind: "keyword", short: "It does a thing.", page: ["It does a thing."], rules: [], makes: [], reads: [], ...t });
const c = scaffold.content;

// 2026-12-19: "Put Up Bars", a card, was marked in "Put up bars equal to your Hype"; "Behind the Wall" gave wall, "Hype
// Man" gave hype, and with the title "Stub" the term "Stubborn" was never found.
it.each([
  ["Put up bars equal to your Hype.", "bars Hype"],
  ["Play Put Up Bars twice.", "Put Up Bars"],
  ["Course: every block. The course fires.", "Course course"],
  ["Gain 5 Guard, then guard it.", "Guard"],
  ["Three courses, two bars and a bar.", "bars bar"],
  ["Lay Behind the Wall on a wall.", "wall"],
  ["Hype Man gives 2 Hype; a hype man does not.", "Hype"],
  ["It is Stubborn. Stub is the game.", "Stubborn"],
])("marks a word as a term only as it is written, and never inside a name: %s", (text, marked) => {
  const terms = [term({ id: "put-up-bars", name: "Put Up Bars" }), term({ id: "bar", name: "bar", forms: ["bars?"] }), term({ id: "wall", name: "wall" }), term({ id: "guard", name: "Guard" }), term({ id: "course", name: "course" }), term({ id: "hype", name: "Hype" }), term({ id: "stubborn", name: "Stubborn" }), term({ id: "stub", name: "stub" })];
  const its = compileTerms({ game: "g", terms, names: ["Behind the Wall", "Hype Man", "Guard"] }, "Stub");
  expect(findTerms(its, text).map((h) => text.slice(h.start, h.end)).join(" ")).toBe(marked);
  // Measured 2026-12-23: a fight looked its texts through anew at every step of a play.
  expect(findTerms(its, text)).toBe(findTerms(its, text));
});

it("takes its names from the game: every card, foe and fight, and a foe's move of two words or more", () => {
  const dummy = Object.values(c.enemies)[0]!, card = Object.values(c.cards)[0]!, move = (name: string) => ({ ...dummy.pattern.actions[0]!, name });
  const foe = { ...dummy, pattern: { ...dummy.pattern, actions: [move("Swing at the Cab"), move("Batter"), move("Swing at the Cab")] } } as unknown as typeof dummy;
  expect(moveNames({ content: { ...c, enemies: { [foe.id]: foe } } })).toEqual(["Swing at the Cab"]);
  expect(thingNames(scaffold)).toEqual(expect.arrayContaining([card.name, dummy.name, Object.values(c.cases)[0]!.name]));
});

// 2026-12-22: "Foes whose own rule names Cracks: Risen Stone, The Thaw, Standing Stone" led to the card of that name.
// Pelagic's hunters, the same day: "Grows" stood cut to "Gro" in the round that is made for one sign.
it("links a name a card and a foe share to the foe among foes, and a symbol with no drawing as a word", () => {
  const named = (key: string, name: string) => ({ key, name, path: `${key}.html`, matchers: entityMatchers(name, key.startsWith("e:")) });
  const entities = [named("c:stone", "Standing Stone"), named("c:wall", "Stone Wall"), named("e:thaw", "The Thaw"), named("e:stone", "Standing Stone"), named("e:hound", "Hound")];
  const led = (text: string, foe = false) => [...rich(text, { from: "x.html", terms: [], book: loadRules(), entities, ...(foe ? { foe } : {}) }).matchAll(/data-tip="([^"]+)"/g)].map((m) => m[1]!).join(" ");
  expect(led("First met here: The Thaw, Standing Stone and Hound.")).toBe("e:thaw e:stone e:hound");
  expect(led("Stone Wall and Standing Stone.")).toBe("c:wall c:stone");
  expect(led("Lay a Standing Stone. The Thaw comes.")).toBe("c:stone e:thaw");
  expect(led("Standing Stone", true)).toBe("e:stone");
  const grow = (glyph?: string) => rich("It will Grow.", { from: "x.html", book: loadRules(), terms: [compileTerm({ id: "grow", name: "Grow", kind: "symbol", short: "Gets stronger.", rules: [], ...(glyph === undefined ? {} : { glyph }) })], glyphOf: (x) => x.glyph ?? null });
  expect([grow(), grow("boot")]).toEqual([expect.stringContaining(">Grow</a>"), expect.not.stringContaining(">Grow</a>")]);
});

it("takes a term of a status's id in place of the status's own line, and the game's other terms after", () => {
  const all = termsOf(scaffold, { game: "stub", terms: [term({ id: "block", name: "Block" }), term({ id: "exposed", name: "Exposed", kind: "status", short: "Hits on it deal half again." })] }).terms, rows = statusTerms(scaffold);
  expect(all.map((t) => t.id)).toEqual([...rows.map((r) => r.id), "block"]);
  expect(all.map((t) => t.short)).toEqual([...rows.map((r) => (r.id === "exposed" ? "Hits on it deal half again." : r.short)), "It does a thing."]);
});

const on = (sel: string) => ({ op: "applyStatus", status: "exposed", stacks: 2, target: { sel } }) as const;
it("reads from cards and moves who is given a status, and what counts one", () => {
  const given = (of: "you" | "foes", ...sels: string[]) => coreRoles(sels.map(on), scaffold, of).map((r) => (r.role === "makes" ? r.on : "")).join(" ");
  expect([given("you", "player", "self", "allEnemies", "chosen"), given("foes", "self", "player")]).toEqual(["you you foes foes", "foes you"]);
  // A trigger names whom its subject is.
  const when = (to: "player" | "enemy") => coreRoles({ on: "statusApplied", to, status: "marked", effect: [on("subject")] }, scaffold).flatMap((r) => (r.role === "makes" ? [r.on] : []));
  expect([when("player"), when("enemy")]).toEqual([["you"], ["foes"]]);
  const counts = [{ op: "damage", amount: { base: 0, per: 3, of: { count: "statusStacks", status: "exposed", target: { sel: "chosen" } } }, times: 1, target: { sel: "chosen" } }];
  expect(coreRoles(counts, scaffold)).toEqual([{ term: "exposed", role: "reads" }]);
  // A card that gives it only once it is upgraded, among all a game has.
  const strike = Object.values(c.cards).find((d) => d.id.endsWith("strike"))! as Extract<Game["content"]["cards"][string & keyof Game["content"]["cards"]], { readonly upgraded: unknown }>;
  const roles = rolesOf({ ...scaffold, content: { ...c, cards: { ...c.cards, [strike.id]: { ...strike, upgraded: { ...strike.upgraded, effect: [...strike.upgraded.effect, on("chosen")] } } } } } as unknown as Game);
  expect([roles.made("exposed"), roles.tiers("exposed", "makes", strike.id)]).toEqual([[{ ref: { kind: "card", id: strike.id }, on: ["foes"], ways: ["puts"] }], [1]]);
});

// The Delve's Rise page, 2026-12-19: "To give a foe Rise ... hold Heavy Gloves, Trophy Tooth and Sun-Stone", where one of
// them does. 2026-12-21: "Foreman, Mender, Mender gain Rise". The Beast's Starstruck, 2026-12-22: the same three cards twice.
it("tells how a player comes by a status: to give it, pass it on or add to it, each maker named once", () => {
  const by = (kind: "card" | "trophy" | "foe", id: string, on: "you" | "foes", ...ways: MadeBy["ways"]): MadeBy => ({ ref: { kind, id }, on: [on], ways });
  const lines = (name: string, ...made: MadeBy[]) => makerLines(name, made, (r) => (r.kind === "card" ? `lay ${r.id}` : r.kind === "trophy" ? `hold ${r.id}` : r.id.replace(/\d$/, "")));
  expect(lines("Rise", by("card", "Spit", "you", "puts"), by("trophy", "Sun-Stone", "foes", "puts"), by("foe", "Mender", "foes", "puts"), by("foe", "Wolf", "foes", "puts"), by("foe", "Mender2", "foes", "puts"))).toEqual(["To give a foe Rise, hold Sun-Stone.", "To gain Rise, lay Spit.", "Mender and Wolf gain Rise by their own moves."]);
  expect(lines("Cracks", by("card", "Wedge", "foes", "puts", "adds"), by("card", "Run the Crack", "foes", "passes"), by("card", "Plug", "foes", "adds"))).toEqual(["To give a foe Cracks, lay Wedge.", "To pass a foe's Cracks on to other foes, lay Run the Crack.", "To add to the Cracks a foe holds, lay Plug."]);
});

// The Beast's "3 health for each bar short", where the rule says 2, passed on a reader's "3 more"; "a third softer" passed for "a quarter".
it("finds a figure on a term's page that no rule, thing or price it rests on says, and a thing it names that the game has none of", async () => {
  const misses = async (id: string, page: string, also: Partial<GameTerm> = {}, more: Partial<GameTerms> = {}) => (await figureMisses(scaffold, { ...scaffoldTerms, ...more, terms: scaffoldTerms.terms.map((t) => (t.id === id ? { ...t, ...also, page: [...t.page, page] } : t)) }, "Stub")).misses.length;
  expect([await misses("drunk", "It drops by 1 as your turn starts."), await misses("block", "A Scaffold Guard gains 5 of it, 8 raised.")]).toEqual([0, 0]);
  expect(await misses("drunk", "It drops by 5 as your turn starts.", { makes: [{ kind: "card", id: "scaffold_guard" }] })).toBe(1);
  expect([await misses("drunk", "It drops by half as your turn starts."), await misses("block", "A hit takes 5 of it.")]).toEqual([1, 1]);
  expect(await misses("drunk", "", {}, { questions: { "t:drunk": [{ id: "drop", q: "How fast does it wear off?", a: "It drops by 2 as your turn starts." }] } })).toBe(1);
  const typo = { ...scaffoldTerms, terms: scaffoldTerms.terms.map((t) => (t.id === "drunk" ? { ...t, rules: ["drink.drop", "drink.dorp"], makes: [{ kind: "card" as const, id: "scaffold_gaurd" }] } : t)) };
  expect((await figureMisses(scaffold, typo, "Stub")).unknown.map((u) => u.what)).toEqual(["the rule drink.dorp", "the card scaffold_gaurd"]);
});

it("finds a word that the rules use as a term and no term explains", async () => {
  const words = async (terms: GameTerms) => (await ruleWords(scaffold, terms, "Stub")).words.map((w) => w.word);
  expect([await words(scaffoldTerms), await words({ ...scaffoldTerms, terms: scaffoldTerms.terms.filter((t) => t.id !== "drunk") })]).toEqual([[], ["Drunk"]]);
});

it("refuses terms and questions of the wrong shape, each by its place, and two of one id", () => {
  const good = { id: "a-stays", q: "Does it stay?", a: "No.", also: ["is it kept"] }, terms = [term({ id: "a", name: "A" })];
  expect(termsShapeFaults({ game: "g", terms, questions: { "t:a": [good] } })).toEqual([]);
  const bad = termsShapeFaults({ game: "g", terms: [{ id: "A b", name: "A", kind: "word", short: "", page: "x", rules: [], makes: [{ kind: "card" }], reads: [] }, ...terms], questions: { "t:a": [good, { id: "B c", q: "It stays", a: "No.\nIt goes.", also: "kept" }], "u:end": [good], "u:map": good } });
  expect(bad.map((line) => /^(terms\[0\]|questions\[t:a\]\[1\]|questions\[u:end\]\[0\]|questions\[u:map\])/.exec(line)?.[1])).toEqual([...Array<string>(5).fill("terms[0]"), ...Array<string>(4).fill("questions[t:a][1]"), "questions[u:end][0]", "questions[u:map]"]);
  expect(() => compileTerms({ game: "g", terms: [...terms, ...terms] })).toThrow(/two terms have the id a/);
});

// The page of a game takes its terms: a node module in them, and the game does not start.
it("reaches nothing in a browser that only the machine has, and nothing of the simulator", () => {
  const packages = fileURLToPath(new URL("../../", import.meta.url)), seen = new Set<string>(), named = new Set<string>();
  const reach = (file: string): void => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const [, spec] of readFileSync(file, "utf8").matchAll(/^(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm)) {
      const pkg = /^@yard\/([a-z-]+)$/.exec(spec!);
      if (!spec!.startsWith(".")) named.add(spec!);
      if (spec!.startsWith(".") || pkg !== null) reach(pkg === null ? resolve(dirname(file), spec!) : join(packages, pkg[1]!, "src/index.ts"));
    }
  };
  for (const f of ["registry.ts", "game-terms.ts", "roles.ts"]) reach(join(packages, "wiki/src", f));
  expect(named.has("@yard/core")).toBe(true);
  expect([...named].filter((s) => s.startsWith("node:") || s === "@yard/sim")).toEqual([]);
});
