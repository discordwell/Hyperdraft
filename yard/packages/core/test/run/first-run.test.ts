// A player's very first run opens on the act's own fight for it (content `ActDef.firstRun`), and no later run does. Its
// foes may stand there late (`EnemySlot.late`): they sit out the enemies' first turn, as one just in does (rule 54).

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, GameState, Profile } from "../../src/index.ts";
import { legalActions, newRun, seed, step } from "../../src/index.ts";
import { game as scaffold } from "../../../../harness/scaffold/content/index.ts";

const act = scaffold.content.acts[0];
const open = scaffold.content.cases[act.coldOpens[0]]! as CaseDef;
const SOFT = "scaffold_soft" as CaseId;
const soft: CaseDef = { ...open, id: SOFT, name: "Scaffold Soft", enemies: open.enemies.map((e) => ({ ...e, late: true as const })) };
const game: Game = { ...scaffold, content: { ...scaffold.content, cases: { ...scaffold.content.cases, [SOFT]: soft }, acts: [{ ...act, firstRun: SOFT }, ...scaffold.content.acts.slice(1)] as unknown as Game["content"]["acts"] } };

const NEW: Profile = { runsPlayed: 0, coldOpensSeen: [] };
const opened = (g: Game, n: number, profile?: Profile): CaseId => newRun(g, { seed: seed(n), difficulty: "regular", ...(profile === undefined ? {} : { profile }) }).run.coldOpen;

/** The fight a run opens on, with her turn ended once. */
function firstTurnEnded(coldOpen: CaseId): { readonly before: number; readonly after: number; readonly late: readonly boolean[] } {
  let s: GameState = newRun(game, { seed: seed(3), difficulty: "regular", coldOpen });
  const go = (want: (k: string) => boolean) => {
    const l = legalActions(game, s).find((a) => want(a.action.t)) ?? legalActions(game, s)[0]!;
    const r = step(game, s, l.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  };
  for (let i = 0; i < 50 && s.screen.screen !== "encounter"; i++) go(() => false);
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const late = s.screen.enc.enemies.map((e) => e.justIn);
  const before = s.run.hp;
  go((t) => t === "endTurn");
  return { before, after: s.run.hp, late };
}

describe("a player's first run", () => {
  it("opens on the act's own fight for it, once", () => {
    for (const n of [1, 2, 3, 8]) {
      expect(opened(game, n, NEW)).toBe(SOFT);
      expect(opened(game, n, { runsPlayed: 0, coldOpensSeen: [SOFT] }), "a run started is a run").not.toBe(SOFT);
      expect(opened(game, n, { runsPlayed: 4, coldOpensSeen: [...act.coldOpens] })).not.toBe(SOFT);
      expect(opened(game, n), "a simulation has no player").not.toBe(SOFT);
      expect(opened(scaffold, n, NEW), "a game with none").toBe(opened(scaffold, n, { runsPlayed: 0, coldOpensSeen: [] }));
    }
  });

  it("opens on Hard only on the fights the act names for it, and on Regular on any", () => {
    const only: Game = { ...game, content: { ...game.content, acts: [{ ...act, coldOpens: [SOFT, open.id], coldOpensHard: [open.id] }, ...scaffold.content.acts.slice(1)] as unknown as Game["content"]["acts"] } };
    const on = (difficulty: "regular" | "hard", n: number, profile?: Profile) => newRun(only, { seed: seed(n), difficulty, ...(profile === undefined ? {} : { profile }) }).run.coldOpen;
    const seeds = Array.from({ length: 12 }, (_, i) => i + 1);
    expect(new Set(seeds.map((n) => on("hard", n)))).toEqual(new Set([open.id]));
    expect(new Set(seeds.map((n) => on("regular", n)))).toEqual(new Set([SOFT, open.id]));
    // Nor does what the player has not met yet bring it, or what they met longest ago.
    expect(on("hard", 1, NEW)).toBe(open.id);
    expect(on("hard", 1, { runsPlayed: 2, coldOpensSeen: [SOFT, open.id] })).toBe(open.id);
  });

  it("gives her a turn before foes that come late can touch her", () => {
    const late = firstTurnEnded(SOFT);
    expect(late.late.every(Boolean)).toBe(true);
    expect(late.after).toBe(late.before);
    const usual = firstTurnEnded(open.id);
    expect(usual.late.some(Boolean)).toBe(false);
  });
});
