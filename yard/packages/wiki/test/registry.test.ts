// One registry of a game's terms (registry.ts; the YARD kit's design 2.1): browser-safe, so a game's client takes it;
// matched as the glossary matches (a capitalised form is a proper name, found only as written: the Beast's "Put Up Bars"
// was marked inside "Put up bars equal to..." under the shell's any-case matcher); a status's row and its term one
// thing; makers and readers read from the game's data.

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { EnemyDef, Game } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { statusTerms, termsOf } from "../src/game-terms.ts";
import { termsShapeFaults } from "../src/load-terms.ts";
import { glossaryOf, packBook } from "../src/pack.ts";
import type { GameTerm, GameTerms } from "../src/registry.ts";
import { compileTerms, findTerms, moveNames, pageOf, statusRow, termsUsed, thingNames, withStatusRows } from "../src/registry.ts";
import type { MadeBy } from "../src/roles.ts";
import { coreRoles, makerLineOf, makerLines, rolesOf } from "../src/roles.ts";

const PACKAGES = fileURLToPath(new URL("../../", import.meta.url));

/** Every module a file reaches by its value imports (type-only imports are erased), and every bare specifier it names. */
function reach(file: string, seen = new Set<string>(), named = new Set<string>()): { files: Set<string>; named: Set<string> } {
  if (seen.has(file)) return { files: seen, named };
  seen.add(file);
  const src = readFileSync(file, "utf8");
  for (const m of src.matchAll(/^(?:import|export)\s+(?!type\b)(?:[^"';]*?\sfrom\s+)?["']([^"']+)["']/gm)) {
    const spec = m[1]!;
    if (spec.startsWith(".")) reach(resolve(dirname(file), spec), seen, named);
    else {
      named.add(spec);
      const pkg = /^@yard\/([a-z-]+)$/.exec(spec);
      if (pkg !== null) reach(join(PACKAGES, pkg[1]!, "src", "index.ts"), seen, named);
    }
  }
  return { files: seen, named };
}

const term = (t: Partial<GameTerm> & Pick<GameTerm, "id" | "name">): GameTerm => ({ kind: "keyword", short: "It does a thing.", page: ["It does a thing."], rules: [], makes: [], reads: [], ...t });

describe("the registry in a browser", () => {
  it("reaches no node: module and nothing of the sim, from the registry, the game's whole registry or the makers' walk", () => {
    for (const f of ["registry.ts", "game-terms.ts", "roles.ts"]) {
      const { files, named } = reach(join(PACKAGES, "wiki", "src", f));
      expect([...named].filter((s) => s.startsWith("node:") || s === "@yard/sim"), f).toEqual([]);
      expect([...files].filter((x) => x.includes(`${join("packages", "sim")}`) || x.endsWith("cases.ts")), f).toEqual([]);
    }
    // The walk reaches core and the protocol through the whole registry: a walk that stopped at the first file would prove nothing.
    const whole = reach(join(PACKAGES, "wiki", "src", "game-terms.ts")).files;
    expect([...whole].some((x) => x.endsWith(join("core", "src", "index.ts"))) && [...whole].some((x) => x.endsWith(join("protocol", "src", "text.ts")))).toBe(true);
  });

  it("takes only types from core in the registry itself", () => {
    const src = readFileSync(join(PACKAGES, "wiki", "src", "registry.ts"), "utf8");
    expect(src).not.toMatch(/^import\s+\{[^}]*\}\s+from\s+"@yard\/core"/m);
  });
});

describe("finding a game's terms", () => {
  const c = compileTerms(
    {
      game: "beast",
      terms: [
        term({ id: "put-up-bars", name: "Put Up Bars" }),
        term({ id: "bar", name: "bar", forms: ["bars?"] }),
        term({ id: "guard", name: "Guard" }),
        term({ id: "course", name: "course" }),
        term({ id: "night-thing", name: "night thing", forms: ["night things?"] }),
        term({ id: "mark", name: "Mark" }),
      ],
    },
    "Her Mark",
  );
  const said = (text: string) => findTerms(c, text).map((h) => `${text.slice(h.start, h.end)}=${h.term.id}`);

  // Regression (measured 2026-12-23): the counts of a fight asked for their words' pages at every step of a play, and each
  // time the text was looked through by every word of the game.
  it("looks through a text once, whoever asks again", () => {
    const text = "Put up 6 bars.", first = findTerms(c, text);
    expect(first).toHaveLength(1);
    expect(findTerms(c, text)).toBe(first);
  });

  it("finds a capitalised name only as written: Put Up Bars is a card, put up bars is a sentence (the trunk's ask, 2026-12-19)", () => {
    expect(said("Put up bars equal to your Hype.")).toEqual(["bars=bar"]);
    expect(said("Play Put Up Bars twice.")).toEqual(["Put Up Bars=put-up-bars"]);
  });

  it("finds a lower-case form at a sentence's start, a capitalised one never in lower case, and a plural only where a form writes it", () => {
    expect(said("Course: every block. The course fires.")).toEqual(["Course=course", "course=course"]);
    expect(said("Gain 5 Guard, then guard it.")).toEqual(["Guard=guard"]);
    expect(said("Two night things and a night thing.")).toEqual(["night things=night-thing", "night thing=night-thing"]);
    expect(said("Three courses.")).toEqual([]);
  });

  it("takes the game's title whole first, and the longest form on a tie", () => {
    expect(said("Her Mark leaves a Mark.")).toEqual(["Mark=mark"]);
    expect(termsUsed(c, "Put Up Bars", "bars and Guard").map((t) => t.id)).toEqual(["put-up-bars", "bar", "guard"]);
  });

  // The verifier of 2026-12-19: the title was taken wherever its letters stood, so with the title "Stub" the term
  // "Stubborn" was never found (and the card "Everybody Back In" never found in "Everybody Back Inside").
  it("takes the game's title only as a whole word, so a word that starts with the title's letters is still found", () => {
    const stub = compileTerms({ game: "stub", terms: [term({ id: "stubborn", name: "Stubborn" }), term({ id: "mark", name: "Mark" })] }, "Stub");
    expect(findTerms(stub, "It is Stubborn. Stub is the game.").map((h) => h.term.id)).toEqual(["stubborn"]);
    const her = compileTerms({ game: "noir", terms: [term({ id: "mark", name: "Mark" }), term({ id: "markets", name: "Her Markets" })] }, "Her Mark");
    expect(findTerms(her, "Her Mark: a Mark. Her Markets.").map((h) => h.term.id)).toEqual(["mark", "markets"]);
  });

  // The wiki-data verifier of 2026-12-19: a term's word inside a thing's name was marked as the term ("Behind the Wall"
  // gave wall, "Hype Man" gave hype). A name is read first, whole and as written, and is no term.
  it("reads a thing's name first, whole and as written, and marks no term inside it", () => {
    const named = compileTerms({ game: "g", terms: [term({ id: "wall", name: "wall", forms: ["walls?"] }), term({ id: "hype", name: "Hype" }), term({ id: "guard", name: "Guard" })], names: ["Behind the Wall", "Hype Man", "Guard"] });
    const said = (text: string) => findTerms(named, text).map((h) => `${text.slice(h.start, h.end)}=${h.term.id}`);
    expect(said("Lay Behind the Wall on a wall.")).toEqual(["wall=wall"]);
    expect(said("Hype Man gives 2 Hype.")).toEqual(["Hype=hype"]);
    // As written only: the words of a name in another case are words, and a term's.
    expect(said("hype man, behind the wall")).toEqual(["wall=wall"]);
    // A name that is a term's word whole is the term.
    expect(said("Gain 5 Guard.")).toEqual(["Guard=guard"]);
    // Unnamed, the same words are the terms' (the names are what changes it).
    expect(findTerms(compileTerms({ game: "g", terms: named.terms }), "Lay Behind the Wall.").map((h) => h.term.id)).toEqual(["wall"]);
    // Names ride the terms over the status rows, and a caller may give them.
    expect(withStatusRows([], { game: "g", terms: [], names: ["Hype Man"] }).names).toEqual(["Hype Man"]);
    expect(findTerms(compileTerms({ game: "g", terms: named.terms }, undefined, ["Hype Man"]), "Hype Man").map((h) => h.term.id)).toEqual([]);
  });

  it("names a game's things from its content: cards, trophies, foes and places", () => {
    const names = thingNames(scaffold);
    expect(names).toContain(Object.values(scaffold.content.cards)[0]!.name);
    expect(names).toContain(Object.values(scaffold.content.enemies)[0]!.name);
    expect(names.length).toBe(Object.keys(scaffold.content.cards).length + Object.keys(scaffold.content.relics).length + Object.keys(scaffold.content.enemies).length + Object.keys(scaffold.content.cases).length);
  });

  it("names a foe's move of two words or more, once, and no move of one word, which may be a term", () => {
    const dummy = Object.values(scaffold.content.enemies)[0]!;
    const card = Object.values(scaffold.content.cards)[0]!.name;
    const move = (name: string) => ({ ...dummy.pattern.actions[0], name });
    const foe: EnemyDef = { ...dummy, pattern: { ...dummy.pattern, actions: [move("Swing at the Cab"), move("Batter"), move("Swing at the Cab"), move(card)] } };
    expect(moveNames({ content: { ...scaffold.content, enemies: { [foe.id]: foe } } })).toEqual(["Swing at the Cab"]);
  });

  it("refuses two terms of one id and an id that is no page's address", () => {
    expect(() => compileTerms({ game: "g", terms: [term({ id: "a", name: "A" }), term({ id: "a", name: "B" })] })).toThrow(/two terms have the id a/);
    expect(() => compileTerms({ game: "g", terms: [term({ id: "Leaves its block", name: "Leaves its block" })] })).toThrow(/not lower case/);
  });
});

describe("a status's row and its term are one thing", () => {
  it("reads every status of the table as a term, its note's own opening dropped", () => {
    const rows = statusTerms(scaffold);
    expect(rows.map((r) => r.id)).toEqual(["grit", "exposed", "shaken", "bleeding"]);
    expect(statusRow({ id: "cracks", name: "Cracks" }, "Cracks: as its turn starts, this foe loses 1 health for each point").short).toBe("As its turn starts, this foe loses 1 health for each point.");
  });

  it("puts a term of a status's id in its row's place, and the game's other terms after", () => {
    const mine: GameTerms = { game: "stub", terms: [term({ id: "block", name: "Block" }), term({ id: "exposed", name: "Exposed", kind: "status", short: "Hits on it deal half again." })] };
    const all = termsOf(scaffold, mine);
    expect(all.terms.map((t) => `${t.id}:${t.short}`)).toEqual([
      `grit:${statusTerms(scaffold)[0]!.short}`,
      "exposed:Hits on it deal half again.",
      `shaken:${statusTerms(scaffold)[2]!.short}`,
      `bleeding:${statusTerms(scaffold)[3]!.short}`,
      "block:It does a thing.",
    ]);
    expect(withStatusRows([], mine)).toEqual(mine);
  });
});

describe("makers and readers from the game's data", () => {
  const poke = { op: "applyStatus", status: "exposed", stacks: 2, target: { sel: "chosen" } } as const;
  const read = { op: "damage", amount: { base: 0, per: 3, of: { count: "statusStacks", status: "exposed", target: { sel: "chosen" } } }, times: 1, target: { sel: "chosen" } } as const;

  it("reads core's ops: applyStatus and gainGrit make, a status count, the statuses-on-enemies condition and the statusApplied trigger read", () => {
    expect(coreRoles([poke, read, { op: "gainGrit", n: 1 }], scaffold)).toEqual([
      { term: "exposed", role: "makes", on: "foes", way: "puts" },
      { term: "exposed", role: "reads" },
      { term: "grit", role: "makes", on: "you", way: "puts" },
    ]);
    expect(coreRoles({ on: "statusApplied", to: "enemy", status: "shaken", when: { cond: "statusesOnEnemies", statuses: ["bleeding"] }, effect: [] }, scaffold)).toEqual([
      { term: "shaken", role: "reads" },
      { term: "bleeding", role: "reads" },
    ]);
  });

  it("says whom a status is given: the hero for a card's self or the player, foes for a foe's self, a trigger's subject as the trigger says", () => {
    const on = (target: object) => ({ op: "applyStatus", status: "exposed", stacks: 1, target });
    expect(coreRoles([on({ sel: "player" }), on({ sel: "self" }), on({ sel: "allEnemies" })], scaffold).map((r) => r.on)).toEqual(["you", "you", "foes"]);
    expect(coreRoles([on({ sel: "self" }), on({ sel: "player" })], scaffold, "foes").map((r) => r.on)).toEqual(["foes", "you"]);
    expect(coreRoles({ on: "statusApplied", to: "enemy", status: "shaken", when: null, effect: [on({ sel: "subject" })] }, scaffold).find((r) => r.role === "makes")).toEqual({ term: "exposed", role: "makes", on: "foes", way: "puts" });
    expect(coreRoles([{ op: "block", amount: 5 }], scaffold, "you", "guard")).toEqual([{ term: "guard", role: "makes", on: "you", way: "puts" }]);
    expect(coreRoles([{ op: "block", amount: 5 }], scaffold)).toEqual([]);
  });

  it("F3: a count of your Block reads the game's Block term, and nothing where the game names none", () => {
    const stiffArm = [{ op: "damage", amount: { base: 0, per: 1, of: { count: "block" } }, times: 1, target: { sel: "chosen" } }] as const;
    expect(coreRoles(stiffArm, scaffold, "you", "guard")).toEqual([{ term: "guard", role: "reads" }]);
    expect(coreRoles(stiffArm, scaffold)).toEqual([]);
  });

  // The verifier of 2026-12-19: the first draft's Rise page said "To give a foe Rise it has none of, lay Spit on Your
  // Hands, or hold Heavy Gloves, Trophy Tooth and Sun-Stone", where only Sun-Stone gives a foe Rise; and its Cracks page
  // said Run the Crack only adds to Cracks a foe holds, where it gives them to foes with none; and (round 2) its pass line
  // said "on to the foes with none", where Run the Crack gives every other foe the front foe's count, held or not.
  it("tells how a player comes by a status from its makers' sides and ways, never a hero's status as a foe's", () => {
    const by = (kind: "card" | "trophy" | "foe", id: string, on: MadeBy["on"], ways: MadeBy["ways"]): MadeBy => ({ ref: { kind, id }, on, ways });
    const say = (r: { readonly kind: string; readonly id: string }) => (r.kind === "card" ? `lay ${r.id}` : r.kind === "trophy" ? `hold ${r.id}` : r.id);
    expect(makerLines("Rise", [by("card", "Spit", ["you"], ["puts"]), by("trophy", "Gloves", ["you"], ["puts"]), by("trophy", "Sun-Stone", ["foes"], ["puts"]), by("foe", "Wolf", ["foes"], ["puts"])], say)).toEqual([
      "To give a foe Rise, hold Sun-Stone.",
      "To gain Rise, lay Spit or hold Gloves.",
      "Wolf gains Rise by its own moves.",
    ]);
    expect(makerLines("Cracks", [by("card", "Wedge", ["foes"], ["puts"]), by("card", "Run the Crack", ["foes"], ["passes"]), by("card", "Feather and Plug", ["foes"], ["adds"]), by("trophy", "Bell", ["foes"], ["puts"]), by("card", "Odd", [], [])], say)).toEqual([
      "To give a foe Cracks, lay Wedge or hold Bell.",
      "To pass a foe's Cracks on to other foes, lay Run the Crack.",
      "To add to the Cracks a foe holds, lay Feather and Plug.",
    ]);
  });

  // Regression (the judge of the Beast's wiki, 2026-12-22): its Starstruck page said "To give a thing Starstruck, play
  // Selfie, play Free Samples or play Cut to Black. To add to the Starstruck a thing holds, play Selfie, ..." of the same three.
  it("names what gives a status once, though it adds to what is held too", () => {
    const selfie: MadeBy = { ref: { kind: "card", id: "Selfie" }, on: ["foes"], ways: ["puts", "adds"] };
    const plug: MadeBy = { ref: { kind: "card", id: "Plug" }, on: ["foes"], ways: ["adds"] };
    const say = (r: { readonly id: string }) => `play ${r.id}`;
    expect(makerLines("Starstruck", [selfie], say)).toEqual(["To give a foe Starstruck, play Selfie."]);
    expect(makerLines("Starstruck", [selfie, plug], say)).toEqual(["To give a foe Starstruck, play Selfie.", "To add to the Starstruck a foe holds, play Plug."]);
  });

  // Regression (the fourth game's W1, 2026-12-21): its Rise page said "Foreman, Mender, Mender, Lamp-eater ... gain Rise",
  // where two of its foes share the name Mender.
  it("names each maker once where two of them share a name", () => {
    const foe = (id: string): MadeBy => ({ ref: { kind: "foe", id }, on: ["foes"], ways: ["puts"] });
    const names: Readonly<Record<string, string>> = { tender: "Mender", tender2: "Mender", wolf: "Wolf" };
    expect(makerLines("Rise", [foe("tender"), foe("wolf"), foe("tender2")], (r) => names[r.id] ?? r.id)).toEqual(["Mender and Wolf gain Rise by their own moves."]);
  });

  it("reads back the side and way of each line makerLines writes, whatever the game calls a foe, and no other line", () => {
    const all: MadeBy[] = [
      { ref: { kind: "card", id: "x" }, on: ["foes", "you"], ways: ["puts", "passes"] },
      { ref: { kind: "card", id: "y" }, on: ["foes", "you"], ways: ["adds"] },
    ];
    for (const foe of [undefined, { one: "thing", many: "things" }]) {
      const lines = makerLines("Cracks", all, (r) => `lay ${r.id}`, foe);
      expect(lines.map((l) => makerLineOf(l, "Cracks")).map((x) => x && `${x.on} ${x.way} ${x.rest}`)).toEqual([
        "foes puts lay x.",
        "foes passes lay x.",
        "foes adds lay y.",
        "you puts lay x.",
        "you passes lay x.",
        "you adds lay y.",
      ]);
    }
    expect(makerLineOf("To give an enemy Cracks, lay Wedge.", "Cracks")).toEqual({ on: "foes", way: "puts", head: "To give an enemy Cracks", rest: "lay Wedge." });
    expect(makerLineOf("Cracks never wear off.", "Cracks")).toBeNull();
    expect(makerLineOf("To give a foe Rise, hold Sun-Stone.", "Cracks")).toBeNull();
  });

  it("walks every card at every tier, every trophy and every foe, and says at which tiers a card makes a term", () => {
    const c = scaffold.content;
    const strike = Object.values(c.cards).find((d) => d.id.endsWith("strike"))!;
    if (strike.type === "junk") throw new Error("not a card");
    const game: Game = {
      ...scaffold,
      content: {
        ...c,
        cards: { ...c.cards, [strike.id]: { ...strike, upgraded: { ...strike.upgraded, effect: [...strike.upgraded.effect, poke] } } },
      },
    };
    const roles = rolesOf(game, { foe: (d) => (d.id.endsWith("dummy") ? [{ term: "exposed", role: "reads" }] : []) });
    expect(roles.makes("exposed")).toEqual([{ kind: "card", id: strike.id }]);
    expect(roles.made("exposed")).toEqual([{ ref: { kind: "card", id: strike.id }, on: ["foes"], ways: ["puts"] }]);
    expect(roles.tiers("exposed", "makes", strike.id)).toEqual([1]);
    expect(roles.reads("exposed").map((r) => r.kind)).toEqual(["foe"]);
    expect(rolesOf(scaffold).terms).toEqual([]);
  });
});

describe("the registry's terms in the pack's glossary and in a page's address", () => {
  it("cites each rule by its number in the pack's book, from the rule's own id", () => {
    const book = packBook(scaffold);
    const first = book.rules[0]!;
    expect(first.id).toBeDefined();
    const g = glossaryOf({ game: "stub", terms: [term({ id: "x", name: "X", rules: [first.id!, "no.such-rule"] })] }, book);
    expect(g[0]!.rules).toEqual([first.n]);
  });

  it("gives each kind of thing its page's prefix", () => {
    expect([pageOf({ kind: "card", id: "delve_wedge" }), pageOf({ kind: "trophy", id: "r" }), pageOf({ kind: "foe", id: "e" }), pageOf({ kind: "status", id: "Cracks" }), pageOf({ kind: "rule", id: "course.width" })]).toEqual([
      "c:delve_wedge",
      "r:r",
      "e:e",
      "t:cracks",
      "u:course.width",
    ]);
  });

  it("refuses terms of the wrong shape, a line each", () => {
    expect(termsShapeFaults({ game: "g", terms: [term({ id: "a", name: "A" })] })).toEqual([]);
    expect(termsShapeFaults({ game: "g", terms: [{ id: "A b", name: "A", kind: "word", short: "", page: "x", rules: [], makes: [{ kind: "card" }], reads: [] }] })).toEqual([
      "terms[0] (A): its id is not lower case words joined by hyphens",
      "terms[0] (A): its kind is not one of status, keyword, symbol, term",
      "terms[0] (A): it has no short line",
      "terms[0] (A): its page is not a list of lines",
      "terms[0] (A): its makes are not a list of { kind, id }",
    ]);
  });

  it("refuses questions of the wrong shape, a line each, and two of one id anywhere in the game", () => {
    const terms = [term({ id: "a", name: "A" })];
    const good = { id: "a-stays", q: "Does it stay?", a: "No.", also: ["is it kept"] };
    expect(termsShapeFaults({ game: "g", terms, questions: { "t:a": [good], "u:end": [{ ...good, id: "end" }] } })).toEqual([]);
    expect(termsShapeFaults({ game: "g", terms, questions: { "t:a": [good, { id: "B c", q: "It stays", a: "No.\nIt goes.", also: "kept" }], "u:end": [good], "u:map": good } })).toEqual([
      "questions[t:a][1]: its id is not lower case words joined by hyphens",
      'questions[t:a][1]: its question is not one line that ends in "?"',
      "questions[t:a][1]: its answer is not one line",
      "questions[t:a][1]: its other wordings are not a list of words",
      "questions[u:end][0]: two questions have the id a-stays",
      "questions[u:map] is not a list",
    ]);
    expect(termsShapeFaults({ game: "g", terms, questions: [good] })).toEqual(["`terms.questions` is not an object of lists by page"]);
  });
});
