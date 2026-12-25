// The grey number of somebody just in, his blow in the turn after this one, keeps its word: it is the number he shows
// when that turn comes, or it wears a plus and is the least he then shows.
//
// Regression (a reader, 2026-12-24, The Eleventh Day of the Dance): Major Farrell hits harder for every card you hold. His
// grey number was worked out with the hand of the turn before: it said 14, and he hit for 29.
// Regression (a player, 2026-12-25, Fingers Farrow): his counted a card he had yet to steal; with none left him he hit for less.

import { expect, it } from "vitest";
import type { EncounterView, GameState, IntentView, PartView } from "@yard/core";
import { endTurnPlan, legalActions, observe, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { intentChips, nextTurnChips } from "../../src/encounter/chips.ts";
import { firstTurnSession, firstTurnState } from "../../src/shared/hooks/fixtures.ts";

type Hit = Extract<PartView, { part: "hit" }>;
const encOf = (s: GameState): EncounterView | null => {
  const v = observe(noir, s).screen;
  return v.view === "encounter" ? v : null;
};
const hitsOf = (i: IntentView): readonly Hit[] => (i.nothing === null && !i.hesitate ? i.parts.filter((p): p is Hit => p.part === "hit") : []);

/** The same turn once every card of `yours` is played or spent; what the room puts in your hand each turn (the marked man's hat) stays. */
const emptied = (s: GameState, yours: GameState["run"]["deck"]): GameState => {
  const t = structuredClone(s);
  if (t.screen.screen !== "encounter") return t;
  const { piles } = t.screen.enc, hand = piles.hand;
  piles.hand = hand.filter((h) => yours[h.uid] === undefined);
  piles.discard.push(...hand.filter((h) => yours[h.uid] !== undefined).map((h) => h.uid));
  return t;
};

/** Turns ended with nothing done in them, of each fight. */
const TURNS = 6;

it("is the number he shows as that turn comes, or the least of it with a plus, over every case and many turns", () => {
  const wrong: string[] = [];
  let same = 0;
  let least = 0;
  for (const kase of Object.values(noir.content.cases))
    for (const hard of [false, true]) {
      const first = firstTurnState(noir, kase.id, hard ? { hard } : {});
      let s: GameState = { ...first, run: { ...first.run, hp: 9000, maxHp: 9000 } };
      for (let turn = 0; turn < TURNS; turn++) {
        const end = legalActions(noir, s).find((l) => l.action.t === "endTurn");
        const before = encOf(s);
        const plan = end?.action.t === "endTurn" ? endTurnPlan(noir, s, end.action.payload) : null;
        if (end === undefined || before === null || plan === null) break;
        const r = step(noir, s, end.action);
        const after = r.ok ? encOf(r.state) : null;
        if (!r.ok || after === null) break;
        const empty = encOf(emptied(r.state, s.run.deck))!;
        s = r.state;
        // What stands in grey: the move of one just in, of one the end of the turn brings in, and the move told a turn ahead.
        const grey = plan.actors.flatMap((a) => (a.uid === null ? [] : a.justIn && !a.unknown ? [{ uid: a.uid, move: a.intent }] : a.next !== undefined ? [{ uid: a.uid, move: a.next }] : []));
        for (const { uid, move } of grey) {
          for (const [when, there] of [["as it comes", after], ["with no card left in your hand", empty]] as const) {
            const then = there.enemies.find((x) => x.uid === uid);
            if (then === undefined || move === null || then.intent?.action !== move.action) continue;
            const comes = hitsOf(then.intent);
            hitsOf(move).forEach((h, i) => {
              const n = comes[i];
              if (n === undefined) return;
              if (h.more === undefined ? n.perHit === h.perHit : n.perHit >= h.more.least) h.more === undefined ? same++ : least++;
              else wrong.push(`${kase.id}${hard ? " (hard)" : ""}, turn ${before.turn}, ${then.name}: ${h.more === undefined ? h.perHit : `${h.more.least}+`} in grey, ${n.perHit} ${when}`);
            });
          }
        }
      }
    }
  if (process.env["SHOW"]) console.log(wrong.join("\n"), same, least);
  expect(wrong).toEqual([]);
  expect([same > 400, least > 2]).toEqual([true, true]);
});

it("says what is added to it in words", () => {
  const e = (firstTurnSession(noir, "the_eleventh_day_of_the_dance").obs().screen as EncounterView).enemies[0]!;
  expect(e.justIn).toBe(true);
  const [chip] = nextTurnChips(intentChips(e.intent!, { actor: e.statuses, you: e.statuses, meter: null, steps: [] }));
  expect([chip!.n, chip!.tip.title, chip!.tip.line]).toEqual(["8+", "Next turn · The Ruler 8+", "8 damage to you, less your Block, and 3 for each card you're still holding then."]);
});
