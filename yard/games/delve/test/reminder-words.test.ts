// A4 r2 integrator (2026-12-19; LN443, LN448, the owner: "stuff like the reminder text being off makes me wonder about
// how well it's coded"): the census of every card's and keepsake's words against the engine found seven mismatches, each
// held where it was mended (test/pool/mason.test.ts, test/noise.test.ts, client/test/words.test.tsx). This file holds the
// plainest words over the whole pool by test: every sentence that names whom a card hits and for how much is read
// against the hits the real turn end makes (course/forecast.ts `preview`, the one function the fight and the preview
// share), the card laid alone on block 1 of a meadow fight at stone and two tiers up.

import { describe, expect, it } from "vitest";
import type { CardUid, CaseId, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, encSim, createLog } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { preview } from "../mechanics/course/forecast.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { cardText } from "../mechanics/course/words.ts";

/** A sentence that names whom a card hits and for how much: "Hit the front foe for 5.", "Hit every foe for 5, twice." */
const HIT = /(?<=^|\. )Hit (the front|the farthest|every) foe for (\d+)(, twice)?\./g;

/** The hits a card's words promise, by foe (0 the front, 2 the farthest of three), each sorted. */
function promised(text: string): number[][] {
  const out: number[][] = [[], [], []];
  for (const m of text.matchAll(HIT)) {
    const n = Number(m[2]);
    const times = m[3] === undefined ? 1 : 2;
    const foes = m[1] === "every" ? [0, 1, 2] : m[1] === "the front" ? [0] : [2];
    for (let k = 0; k < times; k++) for (const f of foes) out[f]!.push(n);
  }
  return out.map((xs) => xs.sort((a, b) => a - b));
}

/** The card alone in hand with two Braces, laid on block 1 of the wolves' meadow fight; three foes at 300 health, bare. */
function laidAlone(card: string, tier: number): { readonly s: GameState; readonly uid: number; readonly foes: readonly number[] } {
  const deck = [card, kindId("brace"), kindId("brace")].map((c, i) => ({ card: c as never, upgraded: true, tier: i === 0 ? tier : 1 }));
  const s = cloneState(encounterState(game, { caseId: "delve_fight_5" as CaseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 3));
  const es = encSim({ game, state: s, log: createLog(false) });
  for (const e of es.enc.enemies) Object.assign(e, { hp: 300, maxHp: 300, block: 0, statuses: Object.fromEntries(Object.keys(e.statuses).map((k) => [k, 0])) });
  const uid = Number(Object.keys(s.run.deck).find((u) => s.run.deck[Number(u) as CardUid]!.card === card));
  return { s, uid, foes: es.enc.enemies.map((e) => e.uid) };
}

describe("A4 r2: every card's words that name a hit hit as they say (LN443, LN448)", () => {
  const cards = Object.values(game.content.cards).filter((c) => c.type !== "junk");
  const rows = cards.flatMap((c) => [1, 3].map((tier) => ({ c, tier, text: cardText(game, c, tier) ?? "" }))).filter((r) => promised(r.text).some((xs) => xs.length > 0));

  it("the census reads a good share of the pool: every card that hits by a plain number", () => {
    expect(new Set(rows.map((r) => r.c.name)).size).toBeGreaterThanOrEqual(15);
  });

  it("each such card, laid alone, deals each foe what its words say, at stone and two tiers up", () => {
    const wrong: string[] = [];
    for (const { c, tier, text } of rows) {
      const { s, uid, foes } = laidAlone(c.id, tier);
      const p = preview(game, s, `${uid}@0`);
      if (p === null) {
        wrong.push(`${c.name} t${tier}: refused`);
        continue;
      }
      const dealt = foes.map((f) => p.dealt.filter((d) => d.card === uid && d.foe === f).map((d) => d.amount).sort((a, b) => a - b));
      const said = promised(text);
      if (JSON.stringify(dealt) !== JSON.stringify(said)) wrong.push(`${c.name} t${tier}: says ${JSON.stringify(said)}, deals ${JSON.stringify(dealt)}`);
    }
    expect(wrong).toEqual([]);
  });
});
