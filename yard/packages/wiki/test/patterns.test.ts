// The pattern check (checks.ts checkPatterns) reads an enemy's "What it does" as the screen prints each move. The
// wiki's pages link terms inside words ("Its <a>case</a>'s step") and draw symbols as glyphs with hidden names; read
// with every tag as a space, seven enemies and a Scene failed though their pages print every move (the trunk merge,
// 2026-12-07).

import { describe, expect, it } from "vitest";
import type { ActionDef, EnemyDef, FlagDef, Game, Op } from "@yard/core";
import { actionId, enemyId } from "@yard/core";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { buildWiki } from "../src/build.ts";
import { checkPatterns, growsTo, sectionText } from "../src/checks.ts";
import { buildModel } from "../src/model.ts";
import type { PackWikiData } from "../src/pack.ts";
import { packBook, packSource, packWiki } from "../src/pack.ts";

describe("a page section as plain text", () => {
  it("reads a term linked inside a word as the word, and a symbol drawn as a glyph by its name", () => {
    const html = `<h2>What it does</h2><p class="behaviour">Always opens with <span class="intent">Bar the Door: Its <a href="../glossary.html#t-case" class="kw">case</a>'s <a href="../glossary.html#t-step">step</a> asks 1 more</span>, then <span class="intent">Opens the <a class="kw kw-symbol"><svg viewBox="0 0 24 24"><use href="#g-book"></use></svg><span class="vh">Book</span></a>: Advance 1</span>.</p><p>Second.</p><h2>Cases</h2><p>Not this.</p>`;
    expect(sectionText(html, /<h2>What it does<\/h2>/)).toBe("Always opens with Bar the Door: Its case's step asks 1 more, then Opens the Book: Advance 1. Second.");
  });

  it("is null for a page without the heading", () => {
    expect(sectionText("<h2>Other</h2>", /<h2>What it does<\/h2>/)).toBeNull();
  });
});

// Regression (2026-12-22): seven foes of a game whose moves hang on what the player does were told in the game's own words,
// "Dive: 17 damage", and the check looked for the plate's "Dive 17" alone, so it failed pages that name every move.
describe("the check of a foe's moves on its page", () => {
  const c = fixture.content;
  const dummy = c.enemies[enemyId("scaffold_dummy")]!;
  const act = c.acts[0]!;
  const later: EnemyDef = { ...dummy, id: enemyId("lantern_eel"), name: "Lantern Eel", acts: [2] };
  const shape: EnemyDef = { ...later, id: enemyId("lantern_whale"), name: "Lantern Whale" };
  const game = (...foes: EnemyDef[]): Game => ({ ...fixture, content: { ...c, acts: [act, { ...act, act: 2 }, { ...act, act: 3 }], enemies: { ...c.enemies, ...Object.fromEntries(foes.map((f) => [f.id, f])) } } as Game["content"] });
  const faults = (data: PackWikiData, foes: EnemyDef[] = [], mend: (html: string) => string = (x) => x): readonly string[] => {
    const pack = { title: "The Cairn", game: game(...foes) };
    const { files } = buildWiki(packWiki(pack, data), { seeds: 4 });
    const model = buildModel(packSource(pack, data), packBook(pack.game), []);
    return checkPatterns(model, new Map([...files].map(([path, html]) => [path, path.startsWith("enemies/") ? mend(html) : html]))).details;
  };
  const told = (...lines: string[]): PackWikiData => ({ foldsFrom: 2, own: { enemyParts: (id) => (id === dummy.id ? [{ title: "Turn by turn", lines, place: "moves" }] : []) } });
  const WHEN = "The last card you played chooses its move.";
  const MOVES = ["Swing: 6 damage.", "Brace: 3 damage and gains 4 Block."];

  // Regression (2026-12-24): a wind-up that no room asks of a foe any more is kept for the fights saved with it and said nowhere,
  // and the check asked its page for it.
  it("asks for no move that the game's wiki says no fight has it make, and for every other", () => {
    const [swing] = later.pattern.actions;
    const kept: EnemyDef = { ...later, pattern: { ...later.pattern, actions: [...later.pattern.actions, { ...swing!, id: actionId("kept_wind"), name: "Kept Wind" }] } as EnemyDef["pattern"] };
    const data = (called: string | null): PackWikiData => ({ foldsFrom: 2, own: { lines: { called: () => called } } });
    expect(faults(data(null), [kept])).toEqual([]);
    expect(faults(data("On a turn of its own, "), [kept])).toEqual([]);
    expect(faults(data(null), [kept], (html) => html.replaceAll(swing!.name, "?"))).not.toEqual([]);
  });

  it("reads a game's own part in place of the moves, each as its plate prints it or as a page says it", () => {
    expect(faults(told(WHEN, ...MOVES))).toEqual([]);
    expect(faults(told(WHEN, "It makes Swing 6 after an attack.", MOVES[1]!))).toEqual([]);
  });

  it("fails a game's own part that leaves out a move, says another figure, or never says when a move is made", () => {
    expect(faults(told(WHEN, MOVES[1]!))).toEqual([expect.stringContaining("does not print “Swing 6”")]);
    expect(faults(told(WHEN, "Swing: 9 damage.", MOVES[1]!))).toEqual([expect.stringContaining("does not print “Swing 6”")]);
    expect(faults(told(...MOVES))).toEqual([expect.stringContaining("says nothing of when it makes them")]);
    expect(faults(told(WHEN, ...MOVES), [], (html) => html.replace("chooses its", "picks a"))).toEqual([expect.stringContaining(`does not print its own line “${WHEN}”`)]);
  });

  // Regression (2026-12-22, hyperdraft): Delve!'s King mends at each of his moves unless you have a thing from his keepers.
  // His page says so once, where the kit's list said it seventeen times, and the check called every one of his moves missing.
  describe("told once for all the moves it belongs to", () => {
    const flag = { id: "bucket", meaning: "You have the King's bucket." } as unknown as FlagDef;
    const unless = (...effect: Op[]): Op => ({ op: "if", cond: { cond: "flag", flag: flag.id, set: true }, then: [], else: effect });
    const mends = unless({ op: "mend", amount: 2, target: { sel: "self" } });
    const [swing, brace] = dummy.pattern.actions as unknown as readonly [ActionDef, ActionDef];
    const king = (...actions: ActionDef[]): EnemyDef => ({ ...dummy, pattern: { ...dummy.pattern, actions: actions as unknown as EnemyDef["pattern"]["actions"] } });
    const faultsOf = (foe: EnemyDef, lines: readonly string[], more: Partial<PackWikiData["own"]> = {}): readonly string[] => {
      const g = game(foe);
      const pack = { title: "The Cairn", game: { ...g, content: { ...g.content, flags: { ...g.content.flags, [flag.id]: flag } } } as Game };
      const data: PackWikiData = { foldsFrom: 2, own: { ...told(...lines).own, ...more } };
      const { files } = buildWiki(packWiki(pack, data), { seeds: 4, fights: false });
      return checkPatterns(buildModel(packSource(pack, data), packBook(pack.game), []), files).details;
    };
    const both = king({ ...swing, effect: [...swing.effect, mends] }, { ...brace, effect: [...brace.effect, mends] });
    const ONCE = "It mends 2 at each of its moves, unless you have the King's bucket.";

    it("takes a flag's clause said once, with what it does and when, for every move that has it", () => {
      expect(faultsOf(both, [ONCE, ...MOVES])).toEqual([]);
      expect(faultsOf(both, [WHEN, ...MOVES])).toHaveLength(2);
      expect(faultsOf(both, ["It mends at each of its moves, unless you have the King's bucket.", ...MOVES])).toHaveLength(2);
      expect(faultsOf(both, ["It mends 2 at each of its moves.", ...MOVES])).toHaveLength(2);
      expect(faultsOf(both, [ONCE, "Swing: 9 damage.", MOVES[1]!])).toEqual([expect.stringContaining("does not print “Swing: 6 damage and mends 2, unless you have the King's bucket”")]);
    });

    it("takes a move told as it stands, with when it does nothing after it", () => {
      const shield = king({ ...swing, effect: [unless(...swing.effect)] }, brace);
      expect(faultsOf(shield, [WHEN, "Swing: 6 damage. No damage if you have the King's bucket.", MOVES[1]!])).toEqual([]);
      expect(faultsOf(shield, [WHEN, "Swing: 6 damage.", MOVES[1]!])).toHaveLength(1);
    });

    it("may leave out a move that no order comes to, but not one the game's wiki says the fight calls for", () => {
      const old: ActionDef = { ...swing, id: actionId("old_blow"), name: "Old Blow", effect: [{ op: "attack", amount: 11, times: 1 }] };
      const kept = king(swing, brace, old);
      expect(faultsOf(kept, [WHEN, ...MOVES])).toEqual([]);
      expect(faultsOf(kept, [WHEN, ...MOVES], { lines: { called: "On the last turn: " } })).toEqual([expect.stringContaining("does not print “Old Blow 11”")]);
    });
  });

  // Regression (2026-12-23): a hit that grows was printed at each of its ten sizes, and now once, with how it grows.
  it("takes every size of a move that is told by how it grows, and fails one the page's step or end does not reach", () => {
    const page = "What it does Repeats in order: Pistol 10 (3 more each time it comes, up to 16), then Sling 4x2 (2 more for each stone; 1 less each time it comes, down to 2).";
    for (const said of ["Pistol 10", "Pistol 13", "Pistol 16", "Sling 4x2 (2 more for each stone)", "Sling 3x2 (2 more for each stone)", "Sling 2x2 (2 more for each stone)"]) expect(growsTo(page, said), said).toBe(true);
    for (const said of ["Pistol 12", "Pistol 19", "Pistol 7", "Gun 13", "Sling 3x2", "Sling 5x2 (2 more for each stone)", "Sling 1x2 (2 more for each stone)"]) expect(growsTo(page, said), said).toBe(false);
    expect(growsTo("Pistol 10 (3 more each round, up to 16)", "Pistol 13")).toBe(true);
    const hit = (id: string, amount: number): ActionDef => ({ id: actionId(id), name: "Pistol", effect: [{ op: "attack", amount, times: 1 }] });
    const growing: EnemyDef = { ...dummy, pattern: { ...dummy.pattern, actions: [hit("p1", 10), hit("p2", 13), hit("p3", 16)], opener: ["p1", "p2"].map((x) => actionId(x)), then: { kind: "cycle", order: [actionId("p3")] } } };
    expect(faults({ foldsFrom: 2 }, [growing])).toEqual([]);
    expect(faults({ foldsFrom: 2 }, [growing], (html) => html.replaceAll("up to 16", "up to 13"))).toEqual([expect.stringContaining("does not print “Pistol 16”")]);
  });

  // Regression (2026-12-24): what the pattern says once for several moves, and those it only names, stand in their own lines.
  it("takes a move by its name where its line says what it does, and fails it where no line does", () => {
    const junk = Object.values(c.cards).find((x) => x.type === "junk")!;
    const move = (id: string, name: string, amount: number): ActionDef => ({ id: actionId(id), name, effect: [{ op: "attack", amount, times: 1 }, { op: "addJunk", card: junk.id, to: "drawTop" }] });
    const actions = [move("m1", "Mind the Door", 5), move("m2", "After You", 6), move("m3", "Closing Time", 7)] as const;
    const doorman: EnemyDef = { ...dummy, pattern: { ...dummy.pattern, actions, opener: [], then: { kind: "cycle", order: [actions[0].id, actions[1].id, actions[2].id] } } };
    expect(faults({ foldsFrom: 2 }, [doorman])).toEqual([]);
    expect(faults({ foldsFrom: 2 }, [doorman], (html) => html.replace("6 damage", "9 damage"))).toEqual([expect.stringContaining("does not print “After You: 6 damage")]);
    expect(faults({ foldsFrom: 2 }, [doorman], (html) => html.replaceAll("After You", "Him"))).toEqual([expect.stringContaining("does not print “After You: 6 damage")]);
  });

  it("holds the moves of a foe met later, and of what one comes back as, behind the press", () => {
    const back = { foldsFrom: 2, comesBack: { [later.id]: [shape.id] } };
    expect(faults(back, [later, shape])).toEqual([]);
    const open = faults(back, [later, shape], (html) => html.replace('<details class="spoiler">', "<details>"));
    expect(open).toEqual([later, shape].map((f) => `${f.name}: its page is to be held back until asked, and stands open`));
    const leaks = faults(back, [later, shape], (html) => html.replace('<details class="spoiler">', '<p>Swing 6</p><details class="spoiler">'));
    expect(leaks).toEqual([later, shape].map((f) => `${f.name}: its page prints “Swing 6” before the press`));
    expect(faults(back, [later, { ...shape, acts: [1] }])).toEqual(["Lantern Eel: it comes back as Lantern Whale, whose page is not held back until asked"]);
    expect(faults(back, [later])).toEqual(["Lantern Eel: it comes back as lantern_whale, which has no page"]);
  });
});
