// The battle log tells a foe's hit before what the hit caused (ADDENDUM-13 item 2, 2026-12-20; LN523). The Mac's browser
// check of the hosted build: "Drystone Wall takes 6." stood in the log above the wolf's hit that caused it. The course
// told what a foe's hit did to it (a wall struck, a wall lying flat or leaving for the discard pile, the status a wall
// gives the foe, blocks frozen by rime) as its step met the hit, and core tells the hit after the step (damage.ts
// `dealHit`); core's `afterHit` is the place to tell it once the hit has landed (mechanic.ts; only-skating T5 r2).
//
// Held here: the tester's case on the pack's first fights with the starter, and the class on real fights in each act
// with decks of walls: every event a foe's hit causes on the course comes after that hit, and before the next hit.

import { describe, expect, it } from "vitest";
import type { CaseId, CardUid, EventBlock, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { STATUS_ID } from "../content/statuses.ts";
import { cardData } from "../mechanics/course/data.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE } from "../mechanics/types.ts";
import { flat } from "./helpers/course-fixture.ts";

type Hit = Extract<GameEvent, { e: "hit" }>;

const STARTER = (game.content as unknown as { readonly starterDeck: readonly string[] }).starterDeck;

/** The rows the turn could take: the longest first, at most `n`. */
function rowsOf(s: GameState, n: number): string[] {
  const pays = [...new Set(legalActions(game, s).flatMap((l) => (l.action.t === "endTurn" ? [l.action.payload] : [])))];
  return pays.sort((a, b) => b.length - a.length).slice(0, n);
}

/** One End Turn with its events (as logged, and in order), or null where the step refuses it. */
function endTurn(s: GameState, payload: string): { readonly state: GameState; readonly log: readonly EventBlock[]; readonly events: GameEvent[] } | null {
  const r = step(game, cloneState(s), { t: "endTurn", payload }, { events: true });
  return r.ok ? { state: r.state, log: r.events, events: flat(r.events) } : null;
}

const waits = (s: GameState): boolean => s.screen.screen === "encounter" && s.screen.enc.outcome === null;
const course = (e: GameEvent, ...evs: readonly string[]): boolean => e.e === "mech" && e.by === COURSE && evs.includes(e.ev);
const aboutCard = (e: GameEvent): number | undefined => (e.e === "mech" ? e.about?.card : undefined);

/** What a foe's hit caused, as the sweep counts it. */
type Seen = { hits: number; walled: number; battered: number; flat: number; broke: number; rimed: number; bites: number };

/**
 * Each place a step's events tell something a foe's hit caused before that hit, or past the next one. The events after
 * a hit and before the next are its tail: a course event a hit causes stands in the tail of a hit on Wren (a wall's
 * only of one the walls took a share of); a hit the walls took a share of has its walls in its tail, and with them
 * the status a biting wall gives and the card a leaving wall sends to the discard pile.
 */
function outOfOrder(s: GameState, events: readonly GameEvent[], seen: Seen): string[] {
  const wrong: string[] = [];
  let hit: Hit | null = null;
  let tail: GameEvent[] = [];
  const close = (): void => {
    const taken = hit !== null && hit.target.unit === "player" ? (hit.taken ?? 0) : 0;
    if (taken === 0) return;
    seen.hits++;
    const walls = tail.filter((e) => course(e, "walled"));
    const took = walls.reduce((n, e) => n + (e.e === "mech" ? e.n : 0), 0);
    if (took < taken) wrong.push(`a hit the walls took ${taken} of is followed by walls that took ${took}`);
    for (const w of walls) {
      const bites = cardData(game, s.run.deck[aboutCard(w) as CardUid]?.card ?? "")?.wall?.bites;
      if (bites === undefined) continue;
      seen.bites++;
      if (!tail.some((e) => e.e === "status" && e.unit.unit === "enemy" && e.status === STATUS_ID[bites.status])) wrong.push(`a biting wall struck, and no ${bites.status} on a foe after the hit`);
    }
    for (const b of tail.filter((e) => course(e, "broke"))) {
      const at = tail.indexOf(b);
      if (!tail.slice(at).some((e) => e.e === "cardMoved" && e.card === aboutCard(b) && e.to === "discard")) wrong.push("a wall left the course, and went to the discard pile before the hit");
    }
  };
  for (const e of events) {
    if (e.e === "hit") {
      close();
      hit = e;
      tail = [];
      continue;
    }
    tail.push(e);
    if (!course(e, "walled", "flat", "broke", "rimed") || e.e !== "mech") continue;
    seen[e.ev as "walled" | "flat" | "broke" | "rimed"]++;
    if (e.ev === "walled" && /battering/.test(e.told ?? "")) seen.battered++;
    if (hit === null || hit.target.unit !== "player") wrong.push(`"${e.ev}" comes before the foe's hit that caused it`);
    else if (e.ev !== "rimed" && (hit.taken ?? 0) === 0) wrong.push(`"${e.ev}" follows a hit the walls took nothing of`);
  }
  close();
  return wrong;
}

describe("the battle log tells a foe's hit before what it caused (ADDENDUM-13 item 2, LN523)", () => {
  it("the tester's case: on the pack's first fights with the starter, a wall's line comes after the wolf's hit it took", () => {
    const deck = STARTER.map((c) => ({ card: c as never, upgraded: false, tier: 1 }));
    const wallLine = /^(?:> )?Drystone Wall(?: on block \d+)? takes \d+\.$/;
    let lines: readonly string[] = [];
    for (let sd = 1; sd < 60 && !lines.some((l) => wallLine.test(l.trim())); sd++)
      for (const n of [1, 2]) {
        const s = encounterState(game, { caseId: fightId(n), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, sd);
        const wall = (s.screen.screen === "encounter" ? s.screen.enc.piles.hand : []).find((h) => s.run.deck[h.uid]!.card === kindId("wall"));
        const payload = wall === undefined ? undefined : rowsOf(s, 99).find((p) => p.split(",").some((l) => l.startsWith(`${wall.uid}@`)));
        if (payload === undefined) continue;
        const r = endTurn(s, payload);
        if (r === null) continue;
        const told = narrate(r.log, observe(game, s), observe(game, r.state));
        if (told.some((l) => wallLine.test(l.trim()))) {
          lines = told.map((l) => l.trim());
          break;
        }
      }
    const at = lines.flatMap((l, i) => (wallLine.test(l) ? [i] : []));
    expect(at.length, "a wolf's hit a Drystone Wall takes").toBeGreaterThan(0);
    // The line before each wall's is the hit it took, naming the walls' share.
    for (const i of at) expect(lines[i - 1] ?? "", lines.join("\n")).toMatch(/^(?:> )?Starving Wolf(?: \d+)? hits for \d+: .*taken by your walls/);
  });

  it("on real fights in each act with decks of walls, each thing a foe's hit does to the course is told after the hit and before the next", () => {
    const decks: readonly (readonly KindKey[])[] = [
      ["wall", "wall", "wall", "brace", "brace", "pick", "pick", "mattock"],
      ["wall", "hurdle" as KindKey, "shalewall" as KindKey, "turf", "fold", "rampart", "brace", "pick"],
    ];
    const seen: Seen = { hits: 0, walled: 0, battered: 0, flat: 0, broke: 0, rimed: 0, bites: 0 };
    const wrong: string[] = [];
    for (const act of [1, 2, 3])
      for (const c of Object.values(game.content.cases).filter((x) => x.act === act))
        for (const [d, keys] of decks.entries()) {
          const deck = keys.map((k) => ({ card: kindId(k) as never, upgraded: d === 1, tier: d === 1 ? 2 : 1 }));
          let s = encounterState(game, { caseId: c.id as CaseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 90 }, 500 + d);
          for (let t = 0; t < 6 && waits(s); t++) {
            const rows = rowsOf(s, 2);
            for (const payload of rows) {
              const r = endTurn(s, payload);
              if (r !== null) wrong.push(...outOfOrder(s, r.events, seen).map((w) => `[${c.id}] deck ${d} turn ${t + 1} row "${payload}": ${w}`));
            }
            const next = endTurn(s, rows[0] ?? "");
            if (next === null) break;
            s = next.state;
          }
        }
    expect(wrong.slice(0, 10), `${wrong.length} out of order`).toEqual([]);
    // The sweep reaches the class: walls struck plain and battered, walls lying flat and leaving, biting walls, and rime.
    for (const k of ["hits", "walled", "battered", "flat", "broke", "rimed", "bites"] as const) expect(seen[k], k).toBeGreaterThan(0);
  });
});
