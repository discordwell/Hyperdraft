// Shell still on from last turn counts double in a moult: what was on her when their turn ended is old, everything since
// is new, and the button's number is what she gets.

import { expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import type { MoultView } from "../mechanics/moult.ts";

type Enc = Extract<GameState["screen"], { readonly screen: "encounter" }>["enc"];
const encOf = (s: GameState): Enc => {
  if (s.screen.screen !== "encounter") throw new Error("the fight is over");
  return s.screen.enc;
};
/** A first turn against the Watchman, who winds up and hits nobody, with this one card ten times over. */
function begin(card: string, relics: readonly string[] = [], upgraded = false): GameState {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 10 }, () => ({ card, upgraded })) } as never);
  state.run.relics = relics as never;
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  return state;
}
const view = (s: GameState): MoultView => {
  const { screen } = observe(game, s);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen.mech!["moult"] as unknown as MoultView;
};
const might = (s: GameState): number => encOf(s).player.statuses.grit;
function go(s: GameState, ...kinds: readonly ("play" | "mech" | "endTurn")[]): GameState {
  return kinds.reduce((at, t) => {
    const legal = legalActions(game, at).find((l) => l.action.t === t);
    if (legal === undefined) throw new Error(`cannot ${t}`);
    const r = step(game, at, legal.action);
    if (!r.ok) throw new Error(`refused to ${t}`);
    return r.state;
  }, s);
}
/** The same fight with so much Shell on her now, as if it had just been put on. */
const wearing = (s: GameState, shell: number): GameState => {
  const at = structuredClone(s);
  encOf(at).player.block = shell;
  return at;
};
/** What the button says, and what she then has more. */
const pays = (s: GameState): readonly number[] => [view(s).moult.might, might(go(s, "mech")) - might(s)];

it("counts what she walks in with once, and what the Borrowed Cuirass adds to it not at all on turn 1", () => {
  expect([view(begin("cut")).shell, view(begin("cut")).old, ...pays(begin("cut"))]).toEqual([15, 0, 3, 3]);
  expect([view(begin("cut", ["cuirass"])).shell, view(begin("cut", ["cuirass"])).idle, ...pays(begin("cut", ["cuirass"]))]).toEqual([30, 15, 3, 3]);
  const kept = go(begin("cut", ["cuirass"]), "endTurn");
  expect([view(kept).shell, view(kept).idle, ...pays(kept)]).toEqual([30, 0, 12, 12]);
});

it("counts what is on her before her first turn once, whatever put it there", () => {
  const sworn = begin("cut");
  const next = go(wearing(sworn, 28), "endTurn");
  expect(view(next).old).toBe(28);
  // The next fight begins with the relic that brings the last one's Shell along.
  next.run.mech = { ...next.run.mech, moult: { ...(next.run.mech?.["moult" as never] as object | undefined), wore: 22 } } as never;
  next.run.relics = ["cover"] as never;
  startEncounter({ game, state: next, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  expect([encOf(next).turn, view(next).shell > 15, view(next).old]).toEqual([1, true, 0]);
});

it("counts what stood through their turn double, and what she put on since once", () => {
  const next = go(wearing(begin("plate"), 20), "endTurn");
  expect([view(next).shell, view(next).old, ...pays(next)]).toEqual([20, 20, 8, 8]);
  const more = go(next, "play");
  expect([view(more).shell, view(more).old, ...pays(more)]).toEqual([27, 20, 9, 9]);
});

it("has nothing old left after a moult, till the new shell has stood through a turn", () => {
  const out = go(go(wearing(begin("plate"), 20), "endTurn"), "mech", "play");
  expect([view(out).shell, view(out).old]).toEqual([7, 0]);
  const next = go(out, "endTurn");
  expect(view(next).old).toBe(view(next).shell);
});

it("counts Shell that comes as her turn begins once, and a cast put back on once", () => {
  const buckled = go(wearing(begin("buckram"), 0), "play", "endTurn");
  expect(view(buckled).shell - view(buckled).old).toBeGreaterThan(0);
  const climbed = go(go(wearing(begin("climb"), 20), "endTurn"), "mech", "play");
  expect([view(climbed).shell > 0, view(climbed).old]).toEqual([true, 0]);
});

it("takes the newest off first when she sheds a part", () => {
  const next = wearing(go(wearing(begin("half"), 10), "endTurn"), 30);
  expect(view(next).old).toBe(10);
  // 15 of 30 come off, all of them new: 3 Might, and the 10 are still old.
  const half = go(next, "play");
  expect([might(half) - might(next), view(half).shell, view(half).old]).toEqual([3, 15, 10]);
  // With nothing new on, the 5 that come off are old and count as 10.
  const alone = go(wearing(begin("half"), 10), "endTurn");
  expect(might(go(alone, "play")) - might(alone)).toBe(2);
});

it("does not count new Shell as old in place of what came off as her turn began", () => {
  // Borrowed Door: 14 on, and 7 off as the next turn starts.
  const next = go(wearing(begin("takedoor"), 10), "play", "endTurn");
  expect([view(next).shell, view(next).old]).toEqual([17, 17]);
  const more = go(next, "play");
  expect([view(more).shell, view(more).old, ...pays(more)]).toEqual([30, 17, 9, 9]);
});

// Skin and All+ kept 38 Shell on, and a moult after it made Might of the same 38 again, on turn 1 to 3 (by hand, 2026-12-23).
it("pays once in a turn for the Shell that Skin and All keeps on her, and double again in her next", () => {
  const worn = go(wearing(begin("skin"), 20), "endTurn"), skinned = go(worn, "play");
  expect([might(skinned) - might(worn), view(skinned).shell, view(skinned).idle, ...pays(skinned)]).toEqual([8, 20, 20, 0, 0]);
  const next = go(skinned, "endTurn");
  // Somebody smelt it and hit her: 10 of the 20 are left.
  expect([view(next).old, view(next).idle, ...pays(next)]).toEqual([10, 0, 4, 4]);
});

it("pays the Trophy Cord only for a first moult with Shell still on from last turn", () => {
  const corded = begin("cut", ["cord"]);
  corded.run.mech = { ...corded.run.mech, moult: { ...(corded.run.mech?.["moult" as never] as object | undefined), trophies: 2 } } as never;
  expect(pays(corded)).toEqual([3, 3]);
  expect(pays(go(corded, "endTurn"))).toEqual([6 + 4, 6 + 4]);
  // Haste loses it for the rest of the fight.
  const hasty = go(go(corded, "mech"), "endTurn");
  const late = go(wearing(hasty, 30), "endTurn");
  expect([view(late).shell, view(late).old, ...pays(late)]).toEqual([20, 20, 8, 8]);
});

// The button said 2 and the moult gave 4 once all her old Shell was off again in the same turn (2026-12-23).
it("counts the Shell the Shoehorn lends once, whatever was on her before", () => {
  const worn = go(wearing(begin("cut", ["shoehorn"]), 20), "endTurn");
  expect([view(worn).old, ...pays(wearing(worn, 0))]).toEqual([20, 2, 2]);
});

// For nothing each time, it was a turn without end beside Split the Back and Shan't Miss It (2026-12-24).
it("asks 2 health for a moult through the Shoehorn after the first in a turn, by a card as by the button, and says so", () => {
  const soft = begin("split", ["shoehorn"], true), hp = (s: GameState) => s.run.hp;
  const bare = (s: GameState): GameState => wearing(s, 0);
  expect(view(bare(soft)).moult.health).toBe(0);
  const once = go(bare(soft), "play"), twice = go(bare(once), "play");
  expect([hp(soft) - hp(once), hp(once) - hp(twice)]).toEqual([0, 2]);
  expect(view(bare(twice)).moult.health).toBe(2);
  expect(hp(twice) - hp(go(bare(twice), "mech"))).toBe(2);
  const next = go(twice, "endTurn");
  expect(view(bare(next)).moult.health).toBe(0);
});

// Everyone read its first sentence as leave to moult again in the same turn, and for two shops and a boss it was not (player 10, 2026-12-24).
it("lets her press Moult again in the same turn through the Shoehorn, for the energy of any moult and 2 health", () => {
  const twenty = wearing(begin("cut", ["shoehorn"]), 20), once = go(twenty, "mech"), more = wearing(once, 20), twice = go(more, "mech");
  const { why, health, cost } = view(more).moult;
  expect({ why, health, cost }).toEqual({ why: null, health: 2, cost: 1 });
  expect([once.run.hp - twice.run.hp, encOf(once).player.energy - encOf(twice).player.energy, view(twice).shell]).toEqual([2, 1, 0]);
  expect(encOf(twice).player.statuses["grit"]! - encOf(once).player.statuses["grit"]!).toBe(4);
  // With nothing on as well, and no dearer.
  expect(view(once).moult.health).toBe(2);
  expect(once.run.hp - go(once, "mech").run.hp).toBe(2);
  expect(view(wearing(go(wearing(begin("cut"), 20), "mech"), 20)).moult.why).toBe("Moulted this turn.");
});

// With A Size Too Small+ on, the button said 7 and the moult gave 6: the health was counted by fives after a moult by fours (2026-12-23).
it("counts the health under the Bloody Apron as the Shell of the same moult", () => {
  const tight = go(wearing(begin("tight", ["apron"], true), 0), "play"), m = encOf(tight).mech!["moult"] as unknown as { things: { lost: number } };
  m.things.lost = 23;
  const [says, gets] = pays(tight);
  expect([gets, view(tight).moult.per]).toEqual([says, 4]);
  expect(says).toBe(Math.floor((view(tight).shell + 23) / 4));
});

it("says what took health for a second moult and what had waited since last turn: it is not Leaking", () => {
  // "You lose 3 to Leaking", with nothing Leaking (by hand, 2026-12-23).
  const told = (s: GameState, t: "mech" | "endTurn"): string => {
    const r = step(game, s, legalActions(game, s).find((l) => l.action.t === t)!.action);
    if (!r.ok) throw new Error(`refused to ${t}`);
    return narrate(r.events, observe(game, s), observe(game, r.state)).join(" ");
  };
  expect(told(wearing(go(begin("already"), "mech"), 20), "mech")).toContain("You lose 3 health to Already Split.");
  expect(told(wearing(go(begin("paper"), "play", "mech"), 20), "mech")).toContain("You lose 3 health to One After Another.");
  const later = go(begin("tomorrow"), "play");
  Object.assign((encOf(later).mech as unknown as { moult: object }).moult, { due: 5 });
  expect(told(later, "endTurn")).toContain("You lose 5 health to Feel It Tomorrow.");
});

it("reads a fight saved before it as one with nothing old", () => {
  const next = go(wearing(begin("cut"), 20), "endTurn");
  delete (encOf(next).mech!["moult"] as { old?: number }).old;
  expect(pays(next)).toEqual([4, 4]);
});
