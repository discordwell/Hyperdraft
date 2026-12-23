// The chassis's text in a game's own words (core text/words.ts; ask T5-chassis-text, what HG left): the second game's
// text printed "HP 20/20" beside its own "(20 health)", "Exhausted: 1" for a Cairn standing on its course, "The Great Tor
// 1" for a lone foe, and "intends Howl: gains 2 Rise" a turn before Rise's note said what Rise is. Each is the game's
// Words (or a module's member), never its id, and a game that states none reads as before. The first game states its
// foes' numbers: only beside a twin, as its plates show them.

import { describe, expect, it } from "vitest";
import type { EncounterView, Observation, StatusId, Words } from "@yard/core";
import { healthWord, storyStartsWord } from "@yard/core";
import { foeName, narrate, renderObservation } from "../src/index.ts";
import { copy, encounterObservation, uid } from "./fixtures.ts";

const shaken = "shaken" as StatusId;

/** The hand-written fight (fixtures.ts) under words of its own, with `edit` made to its screen. */
function fight(words: Partial<Words> = {}, edit: (v: { -readonly [K in keyof EncounterView]: EncounterView[K] }) => void = () => {}): Observation {
  const o = copy(encounterObservation()) as Observation & { screen: EncounterView };
  edit(o.screen as never);
  return { ...o, words: { ...o.words!, ...words } };
}

const text = (o: Observation) => renderObservation(o).split("\n");

describe("a game's words for the chassis's text", () => {
  it("names health by the game's word, and HP where it states none", () => {
    expect(text(fight())[0]).toContain(". HP 68/70,");
    expect(text(fight()).filter((l) => l.startsWith("  Sewer Rat"))).toEqual([expect.stringContaining(": HP 5/5,"), expect.stringContaining(": HP 5/5,")]);
    const said = text(fight({ health: "health" }));
    expect(said[0]).toContain(". Health 68/70,");
    expect(said.filter((l) => l.startsWith("  Sewer Rat")).every((l) => l.includes(": health 5/5,"))).toBe(true);
    expect(said.join("\n")).not.toMatch(/\bHP\b/);
    expect(healthWord({})).toBe("HP");
  });

  it("gives a lone foe no number where the game says twins, as the first game does, and every foe its number where it says every or states none", () => {
    const lone = (words: Partial<Words>) => text(fight(words, (v) => void (v.enemies = [v.enemies[0]!]))).filter((l) => l.startsWith("  Sewer Rat"));
    expect(lone({ foeNumbers: "every" })).toEqual([expect.stringMatching(/^ {2}Sewer Rat 1: /)]);
    expect(foeName({ uid: 1, name: "Sewer Rat", cast: null }, [], {})).toBe("Sewer Rat 1");
    expect(lone({})).toEqual([expect.stringMatching(/^ {2}Sewer Rat: /)]);
    expect(lone({ foeNumbers: "twins" })).toEqual([expect.stringMatching(/^ {2}Sewer Rat: /)]);
    // Two of a name keep their numbers either way.
    expect(text(fight({ foeNumbers: "twins" })).filter((l) => /^ {2}Sewer Rat \d: /.test(l))).toHaveLength(2);
    // The narration names it as the screen does: a hit on the lone rat.
    const before = fight({ foeNumbers: "twins" }, (v) => void (v.enemies = [v.enemies[0]!]));
    const after = copy(before) as Observation & { screen: EncounterView };
    const lines = narrate([{ e: "hit", source: { src: "card", card: uid(1) }, target: { unit: "enemy", uid: 1 }, amount: 6, absorbed: 0, attack: true } as never], before, after);
    expect(lines.join(" ")).toMatch(/Sewer Rat takes 6/);
  });

  it("names a foe no screen shows by its kind in words where the game says twins, and by its number where it says every", () => {
    // One called in and gone within a step: no screen ever stands it, and a log from before 2026-12-23 holds no name of it.
    const came = { e: "arrived", enemy: 6, def: "debtor", hp: 9, cast: null, from: null };
    const events = [
      came,
      { e: "hit", source: { src: "card", card: uid(1) }, target: { unit: "enemy", uid: 7 }, amount: 6, absorbed: 0, attack: true },
    ] as never;
    const told = (words: Partial<Words>) => {
      const before = fight(words);
      return narrate(events, before, copy(before));
    };
    expect(told({ foeNumbers: "twins" })).toEqual(["A debtor arrives (HP 9).", "An enemy takes 6."]);
    expect(told({ foeNumbers: "every" })).toEqual(["Enemy 6 arrives (HP 9).", "Enemy 7 takes 6."]);
    // Since then its arrival brings its kind's name (a guest of Mothlight's read "A moth 3 drop arrives").
    const own = fight({ foeNumbers: "twins" });
    expect(narrate([{ ...came, name: "Moth" }] as never, own, copy(own))).toEqual(["Moth arrives (HP 9)."]);
  });

  it("notes a status from the turn an intent names it, where the game says so, and once it stands where it states none", () => {
    const named = (words: Partial<Words>) =>
      text(
        fight(words, (v) => {
          // Nobody holds Shaken yet; the first rat intends to put 2 on you.
          v.enemies = v.enemies.map((e) => ({ ...e, statuses: { ...e.statuses, [shaken]: 0 } }));
          const i = v.enemies[0]!.intent!;
          v.enemies = [{ ...v.enemies[0]!, intent: { ...i, text: "Snarl: 2 Shaken", parts: [{ part: "status", status: shaken, stacks: 2, on: "you" }] } }, v.enemies[1]!];
        }),
      ).filter((l) => l.startsWith("Note: Shaken"));
    expect(named({})).toEqual([]);
    expect(named({ notesOnIntent: true })).toHaveLength(1);
  });

  it("counts what a module says stands on its board apart from the exhausted pile", () => {
    const piles = (standing?: readonly number[]) =>
      text(
        fight({}, (v) => {
          v.exhausted = [copy(v.window[0]!)];
          if (standing !== undefined) (v as { standing?: readonly number[] }).standing = standing;
        }),
      ).find((l) => l.startsWith("Draw pile:"));
    expect(piles()).toBe("Draw pile: 2 (1 unseen). Discard: 0. Exhausted: 1.");
    expect(piles([4])).toBe("Draw pile: 2 (1 unseen). Discard: 0. Exhausted: 0. Standing: 1.");
  });

  // Regression (ask last-train T5-standing-word): the piles line said "Standing: 3" for cards laid in cars just under
  // the goal line's "Beat the 1 standing": one word for two things on one screen.
  it("counts what stands on a module's board by the game's word for it", () => {
    const line = text(
      fight({ standingPile: "In cars" }, (v) => {
        v.exhausted = [copy(v.window[0]!)];
        (v as { standing?: readonly number[] }).standing = [4];
      }),
    ).find((l) => l.startsWith("Draw pile:"));
    expect(line).toBe("Draw pile: 2 (1 unseen). Discard: 0. Exhausted: 0. In cars: 1.");
  });

  it("says when the story starts in the game's words, and nothing where the game states none", () => {
    expect(storyStartsWord({})).toBeNull();
    expect(storyStartsWord({ storyStarts: "once the first fight is won" })).toBe("once the first fight is won");
  });
});

describe("the second game's sixth round of chassis words (asks delve T5-chassis-words-r6)", () => {
  it("says why a lead is gone in the game's own words for a fight won, and the first game's as before", async () => {
    const { noirWords } = await import("@yard/content-noir");
    const gone = [{ e: "leadGone", lead: "his_folk", title: "His Folk", why: "closedRoute" }] as never;
    const told = (words: Partial<Words>) => {
      const before = fight(words);
      return narrate(gone, before, copy(before));
    };
    expect(told({ fight: "fight", passed: "won" })).toEqual(["“His Folk” is gone: its fight is already won."]);
    expect(told(noirWords)).toEqual(["“His Folk” is gone: its case is already closed."]);
  });

  it("names the move a held piece stops and says what stops it, never quoting the move whole", async () => {
    const { game: scaffold } = await import("../../../harness/scaffold/content/index.ts");
    const { actionId, flagId, newRun, observe, seed } = await import("@yard/core");
    const shield = flagId("scaffold_shield");
    const dummy = Object.values(scaffold.content.enemies)[0]!;
    const blow = { op: "attack", amount: 6, times: 1 } as const;
    const swing = { id: actionId("swing"), name: "Swing", effect: [{ op: "if", cond: { cond: "flag", flag: shield, set: true }, then: [], else: [blow] }], how: "fist" } as const;
    const g = {
      ...scaffold,
      content: {
        ...scaffold.content,
        flags: { [shield]: { id: shield, name: "The shield", meaning: "You have the shield that takes the Dummy's swing." } },
        enemies: { ...scaffold.content.enemies, [dummy.id]: { ...dummy, pattern: { ...dummy.pattern, actions: [swing, dummy.pattern.actions[1]!], opener: [], then: { kind: "cycle", order: [swing.id] } } } },
      },
    } as never as typeof scaffold;
    const state = newRun(g, { seed: seed(4), difficulty: "regular" });
    const held = { ...state, run: { ...state.run, flags: [shield] } };
    const line = renderObservation(observe(g, held)).split("\n").find((l) => l.startsWith("  Scaffold Dummy"))!;
    expect(line).toMatch(/; Swing does nothing now: you have the shield that takes the Dummy's swing$/);
    expect(line).not.toContain("“");
    // Without the piece the move is told as before.
    expect(renderObservation(observe(g, state))).toContain("intends Swing: 6 damage, unless you have the shield");
  });
});
