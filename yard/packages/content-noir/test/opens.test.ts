// Every case, on Regular and on Hard (docs/yard/four-dollars/tests.md, C4): it opens whatever the run brings to it, nobody
// swings on turn 1, the blow shown is the blow that lands, and a plain deck can close it. The cases come from the pack's own
// list. What people met: a case closed as it opened, a number over a man that was not his blow, a box no deck could open,
// everybody beaten and nothing left that hurts, ninety turns long (B6, B25, B42, B43; 4 to 24 December 2026).

import { describe, expect, it } from "vitest";
import type { FlagId, GameState, LegalAction } from "@yard/core";
import { legalActions, observe, progressSteps } from "@yard/core";
import { ask, stepped, told } from "../../protocol/test/truth/checks.ts";
import type { Rand } from "../../protocol/test/truth/helpers.ts";
import { encounterOf, rand } from "../../protocol/test/truth/helpers.ts";

const { game } = told, { content } = game;
const everything = Object.keys(content.flags) as FlagId[];
const deck = content.starterDeck.flatMap((card) => [{ card, upgraded: false }, { card, upgraded: true }]);
const enc = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);

const boxes = (s: GameState): number => (enc(s) === null ? Infinity : progressSteps(enc(s)!.progress).reduce((n, x) => n + x.placed + (x.filled ? 10 : 0), 0));
/** What somebody does who means to close it: blows while one can be paid for, at the weakest or at the strongest, and then of a few ways to end the turn the one that puts most on the case. */
function next(s: GameState, r: Rand): GameState | null {
  const all = legalActions(game, s), hp = new Map(enc(s)!.enemies.map((e) => [e.uid, e.hp]));
  const blows = all.filter((l) => l.action.t === "play" && l.action.target !== null);
  const least = r.chance(0.5) ? 1 : -1, by = (l: LegalAction) => (l.action.t === "play" ? least * hp.get(l.action.target!)! : 0);
  if (blows.length > 0) return stepped(game, s, blows.reduce((a, b) => (by(b) < by(a) ? b : a)))?.state ?? null;
  // What a room has besides: an answer, a purchase, energy on a lid. Not before turn 4: who is dead at a table shows by then.
  const others = all.filter((l) => l.action.t !== "play" && l.action.t !== "endTurn");
  if (others.length > 0 && enc(s)!.turn > 3 && r.chance(0.5)) return stepped(game, s, others[r.below(others.length)]!)?.state ?? null;
  const cards = (l: LegalAction) => (l.action.t !== "endTurn" || l.action.payload === "" ? 0 : l.action.payload.split(",").length);
  const most = Math.max(...all.map(cards)), full = all.filter((l) => l.action.t === "endTurn" && cards(l) === most);
  if (full.length === 0) return stepped(game, s, all[r.below(all.length)]!)?.state ?? null;
  const tried = Array.from({ length: Math.min(3, full.length) }, () => stepped(game, s, full[r.below(full.length)]!)?.state ?? null);
  return tried.reduce((a, b) => (a === null || b === null ? null : boxes(b) > boxes(a) ? b : a));
}

describe.each(["regular", "hard"] as const)("every case on %s", (difficulty) => {
  it("opens, hurts nobody on turn 1, lands what it shows, and can be closed", () => {
    const bad: string[] = [];
    let checked = 0;
    for (const [i, c] of Object.values(content.cases).entries()) {
      const r = rand(i);
      const opened = (flags: readonly FlagId[]) => encounterOf(game, { caseId: c.id, difficulty, soured: false, deck, relics: [], flags, hp: 200 }, i + 1);
      let s = opened(difficulty === "hard" ? everything : []);
      Object.assign(s.run, { hp: 9999, maxHp: 9999 });
      // Strong enough that a boss is no matter of forty turns.
      if (enc(s) !== null) enc(s)!.player.statuses.grit = 8;
      const say = (what: string) => bad.push(`${c.id}: ${what}`);
      if (enc(s) === null || (difficulty === "regular" && enc(opened(everything)) === null)) { say("is over as it opens"); continue; }
      let asked = 0;
      while (enc(s) !== null && enc(s)!.turn <= 60) {
        const { turn, pending } = enc(s)!;
        if (turn > asked && pending === null) {
          asked = turn;
          const v = observe(game, s).screen;
          // On Hard some are at it as you walk in, and their case says so (content `hardAtIt`).
          if (turn === 1 && !c.enemies.some((e) => e.hardAtIt !== undefined) && v.view === "encounter" && v.incoming.bySource.length > 0) say("somebody swings on turn 1");
          for (const what of turn === 2 ? (["turns", "ends"] as const) : turn <= 3 ? (["turns"] as const) : []) { const res = ask(what, told, s, r); checked += res.checked; bad.push(...res.bad.map((b) => `${c.id} turn ${turn}: ${b}`)); }
        }
        const then = next(s, r);
        if (then === null) break;
        s = then;
      }
      if (enc(s) !== null && enc(s)!.turn > 60) say("is not closed in 60 turns");
    }
    expect(bad).toEqual([]);
    expect(checked).toBeGreaterThan(700);
  });
});
