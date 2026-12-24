// Ask T3-text-moves (delve's rule light.order: "the dark hides a foe's next move and never the order of its moves"): a
// game whose content makes the order public (`movesShown`) has each foe's line in the text game list its moves in order
// from its content's pattern, the opener then the cycle, lit or not; the next one marked while its intent is read and
// unmarked while it is not; a pattern that picks at random says so; a foe that lost its move (rule 56) is shown at the
// one after it. A game that does not declare it prints what it printed before.

import { describe, expect, it } from "vitest";
import type { Game, GameState, PatternDef, RelicDef } from "@yard/core";
import { actionId, legalActions, newRun, observe, relicId, seed, step } from "@yard/core";
import { renderObservation } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const DUMMY = Object.keys(scaffold.content.enemies)[0]! as keyof typeof scaffold.content.enemies;

/** The scaffold with its one foe opening on Brace, then Swing and Brace over and over, and the order made public. */
function withPattern(pattern: (p: PatternDef) => PatternDef, shown = true, relics: readonly RelicDef[] = [], firstShown = false): Game {
  const dummy = scaffold.content.enemies[DUMMY]!;
  return {
    ...scaffold,
    content: {
      ...scaffold.content,
      enemies: { ...scaffold.content.enemies, [DUMMY]: { ...dummy, pattern: pattern(dummy.pattern) } },
      relics: Object.fromEntries(relics.map((r) => [r.id, r])),
      ...(shown ? { movesShown: true as const } : {}),
      ...(firstShown ? { firstMoveShown: true as const } : {}),
    },
  };
}

const opening = (p: PatternDef): PatternDef => ({ ...p, opener: [actionId("brace")] });

/** The foe's line and the line under it, turn after turn: the run's first fight, ended turn by turn. */
function lines(game: Game, turns: number, change: (s: GameState) => GameState = (s) => s): string[][] {
  let state = newRun(game, { seed: seed(4), difficulty: "regular" });
  const out: string[][] = [];
  for (let t = 0; t < turns && state.screen.screen === "encounter"; t++) {
    const text = renderObservation(observe(game, change(state))).split("\n");
    const at = text.findIndex((l) => l.startsWith("  Scaffold Dummy"));
    out.push(text.slice(at, at + 2));
    const end = legalActions(game, state).find((l) => l.action.t === "endTurn")!;
    const r = step(game, state, end.action);
    if (!r.ok) throw new Error("refused");
    state = r.state;
  }
  return out;
}

describe("a foe's moves in order in the text game", () => {
  it("lists the opener and the cycle, the next one marked as its intent shows it, turn after turn", () => {
    const seen = lines(withPattern(opening), 5);
    expect(seen[0]![1]).toBe("    Moves: Brace (next) once, then Swing, Brace over and over");
    expect(seen[1]![1]).toBe("    Moves: Brace once, then Swing (next), Brace over and over");
    expect(seen[2]![1]).toBe("    Moves: Brace once, then Swing, Brace (next) over and over");
    expect(seen[3]![1]).toBe("    Moves: Brace once, then Swing (next), Brace over and over");
    // The mark is on the move its intent shows.
    for (const [foe, moves] of seen) expect(foe).toContain(moves!.match(/(\w+) \(next\)/)![1]!.toLowerCase() === "swing" ? "6" : "3");
  });

  it("lists the order and marks none while its intent is unread", () => {
    const dark: RelicDef = { id: relicId("scaffold_dark"), name: "Dark", rarity: "common", passives: { triggers: [], statics: [{ mod: "hideIntents" }] } };
    const g = withPattern(opening, true, [dark]);
    const text = renderObservation(observe(g, newRun(g, { seed: seed(4), difficulty: "regular", relics: [dark.id] })));
    expect(text).toContain("    Moves: Brace once, then Swing, Brace over and over; which is next is not seen");
    expect(text).not.toContain("(next)");
  });

  it("where the game's rules say a foe opens on its first move, marks it before the foe has moved, unread or not, and none once it has moved unread", () => {
    // Ask T5-moves-first-turn (delve's rule light.order): a foe opens on the first of its moves, so before it has moved
    // its next move is known from the order alone, though the dark hides its intent.
    const dark: RelicDef = { id: relicId("scaffold_dark"), name: "Dark", rarity: "common", passives: { triggers: [], statics: [{ mod: "hideIntents" }] } };
    for (const pattern of [opening, (p: PatternDef): PatternDef => p]) {
      const g = withPattern(pattern, true, [dark], true);
      let state = newRun(g, { seed: seed(4), difficulty: "regular", relics: [dark.id] });
      const first = renderObservation(observe(g, state));
      expect(first).toContain(pattern === opening ? "    Moves: Brace (next) once, then Swing, Brace over and over\n" : "    Moves: Swing (next), Brace over and over\n");
      const end = legalActions(g, state).find((l) => l.action.t === "endTurn")!;
      const r = step(g, state, end.action);
      if (!r.ok) throw new Error("refused");
      state = r.state;
      const second = renderObservation(observe(g, state));
      expect(second).toContain("; which is next is not seen");
      expect(second).not.toContain("(next)");
    }
  });

  it("shows a foe that lost its move at the one after it, since the order runs on", () => {
    const lost = (s: GameState): GameState => {
      if (s.screen.screen !== "encounter") return s;
      const enc = s.screen.enc;
      return { ...s, screen: { ...s.screen, enc: { ...enc, enemies: enc.enemies.map((e) => ({ ...e, intent: e.intent === null ? null : { ...e.intent, hesitate: true } })) } } };
    };
    const seen = lines(withPattern(opening), 2, lost);
    expect(seen[0]![1]).toBe("    Moves: Brace once, then Swing (next), Brace over and over");
    expect(seen[1]![1]).toBe("    Moves: Brace once, then Swing, Brace (next) over and over");
  });

  it("says a pattern that picks at random does so, with nothing marked", () => {
    const picks = (p: PatternDef): PatternDef => ({ ...p, opener: [], then: { kind: "pick", options: [{ action: actionId("swing"), weight: 1, notTwice: false }, { action: actionId("brace"), weight: 1, notTwice: true }] } });
    expect(lines(withPattern(picks), 1)[0]![1]).toBe("    Moves: picks at random from Swing, Brace");
    expect(lines(withPattern((p) => ({ ...picks(p), opener: [actionId("brace")] })), 1)[0]![1]).toBe("    Moves: Brace once, then picks at random from Swing, Brace");
  });

  it("prints nothing of the order for a game that does not make it public", () => {
    const seen = lines(withPattern(opening, false), 3);
    for (const [, next] of seen) expect(next).not.toContain("Moves:");
  });

  it("a foe whose slot opens further on starts there and runs on in order, and that move is marked before it has moved, unread or not", () => {
    const dark: RelicDef = { id: relicId("scaffold_dark"), name: "Dark", rarity: "common", passives: { triggers: [], statics: [{ mod: "hideIntents" }] } };
    const open = (g: Game): Game => ({ ...g, content: { ...g.content, cases: Object.fromEntries(Object.entries(g.content.cases).map(([id, c]) => [id, { ...c, enemies: c.enemies.map((x) => ({ ...x, opensOn: actionId("brace") })) }])) } });
    const seen = lines(open(withPattern((p) => p)), 3);
    expect(seen.map(([, moves]) => moves)).toEqual(["    Moves: Swing, Brace (next) over and over", "    Moves: Swing (next), Brace over and over", "    Moves: Swing, Brace (next) over and over"]);
    const g = open(withPattern((p) => p, true, [dark], true));
    expect(renderObservation(observe(g, newRun(g, { seed: seed(4), difficulty: "regular", relics: [dark.id] })))).toContain("    Moves: Swing, Brace (next) over and over\n");
  });

  it("a shown move that is none of its order's is said to stand in its place, and none is marked", () => {
    const g = withPattern((p) => ({ ...p, then: { kind: "cycle", order: [actionId("swing")] } }));
    const [[, moves]] = lines(g, 1, (s) => {
      const c = structuredClone(s);
      if (c.screen.screen === "encounter") c.screen.enc.enemies[0]!.intent = { action: actionId("brace"), hesitate: false };
      return c;
    }) as [[string, string]];
    expect(moves).toBe("    Moves: Swing every turn; this turn Brace instead");
  });
});
