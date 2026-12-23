// The battle log tells a foe's hit before what the hit caused (ADDENDUM-13 item 2, 2026-12-20; LN523). The Mac's browser
// check of the hosted build: "Drystone Wall takes 6." stood in the log above the wolf's hit that caused it. The course
// told what a foe's hit did to it (a wall struck, a wall lying flat or leaving for the discard pile, the status a wall
// gives the foe) as its step met the hit, and core tells the hit after the step (damage.ts
// `dealHit`); core's `afterHit` is the place to tell it once the hit has landed (mechanic.ts; only-skating T5 r2).
//
// Held here: the tester's case on the pack's first fights with the starter, and the class on real fights in each act
// with decks of walls: every event a foe's hit causes on the course comes after that hit, and before the next hit.
//
// ADDENDUM-16 item 1 (2026-12-20): a fight that ends in the middle of the course. The Mac's browser check of the hosted
// f3793bc54, Wren going down to a snap-back with cards laid to its right: "You take 6. The fight is over, so the 2
// cards to the right do not fire. You go down." The Work said its unfired cards as it stopped, and core tells "You go
// down" as the fight closes (encounter.ts `finishEncounter`). The lines told only because a fight is over are the
// course's `unfired` and the noise's `waits` and `neverCame` (a won fight's arrivals told and not come); each comes after the event
// that says why the fight ended: Wren's going down, or the last foe's fall.

import { describe, expect, it } from "vitest";
import type { CaseId, CardUid, EventBlock, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, legalActions, observe, step } from "../../../packages/core/src/index.ts";
import { narrate } from "../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { STATUS_ID } from "../content/statuses.ts";
import { cardData } from "../mechanics/course/data.ts";
import { signIn } from "../mechanics/course/forecast.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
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
type Seen = { hits: number; walled: number; battered: number; flat: number; broke: number; frost: number; bites: number };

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
  // Whether the hit is a fallen foe's last act (the Lake Eel's shock): there is no one left for a wall to bite.
  let fallen = false, last = false;
  const close = (): void => {
    const taken = hit !== null && hit.target.unit === "player" ? (hit.taken ?? 0) : 0;
    if (taken === 0) return;
    seen.hits++;
    const walls = tail.filter((e) => course(e, "walled"));
    const took = walls.reduce((n, e) => n + (e.e === "mech" ? e.n : 0), 0);
    if (took < taken) wrong.push(`a hit the walls took ${taken} of is followed by walls that took ${took}`);
    for (const w of walls) {
      const bites = cardData(game, s.run.deck[aboutCard(w) as CardUid]?.card ?? "")?.wall?.bites;
      if (bites === undefined || last) continue;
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
      [last, fallen] = [fallen, false];
      continue;
    }
    if (e.e === "defeated") fallen = true;
    tail.push(e);
    if (!course(e, "walled", "flat", "broke") || e.e !== "mech") continue;
    seen[e.ev as "walled" | "flat" | "broke"]++;
    if (e.ev === "walled" && /battering/.test(e.told ?? "")) seen.battered++;
    if (hit === null || hit.target.unit !== "player") wrong.push(`"${e.ev}" comes before the foe's hit that caused it`);
    else if ((hit.taken ?? 0) === 0) wrong.push(`"${e.ev}" follows a hit the walls took nothing of`);
  }
  close();
  return wrong;
}

/** The Thaw's frost comes as its turn does (2026-12-22), and no hit causes it: in its act every block freezes before its first hit. */
function lateFrost(log: readonly EventBlock[], seen: Seen): string[] {
  return log.flatMap((b) => {
    const events = flat([b]);
    if (b.block !== "enemyAct") return lateFrost(b.children.filter((x) => "block" in x), seen);
    const at = events.flatMap((e, i) => (signIn(e)?.kind === "frost" ? [i] : []));
    seen.frost += at.length;
    const hit = events.findIndex((e) => e.e === "hit" && e.target.unit === "player");
    return hit >= 0 && at.some((i) => i > hit) ? [`${b.label} freezes a block after its hit`] : [];
  });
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
    const seen: Seen = { hits: 0, walled: 0, battered: 0, flat: 0, broke: 0, frost: 0, bites: 0 };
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
              if (r !== null) wrong.push(...[...outOfOrder(s, r.events, seen), ...lateFrost(r.log, seen)].map((w) => `[${c.id}] deck ${d} turn ${t + 1} row "${payload}": ${w}`));
            }
            const next = endTurn(s, rows[0] ?? "");
            if (next === null) break;
            s = next.state;
          }
        }
    expect(wrong.slice(0, 10), `${wrong.length} out of order`).toEqual([]);
    // The sweep reaches the class: walls struck plain and battered, walls lying flat and leaving, biting walls, and frost.
    for (const k of ["hits", "walled", "battered", "flat", "broke", "frost", "bites"] as const) expect(seen[k], k).toBeGreaterThan(0);
  }, 240_000);
});

/** The events told only because the fight is over (ADDENDUM-16 item 1): every place that writes one. */
const OVER: readonly (readonly [by: string, ev: string])[] = [
  [COURSE, "unfired"],
  [NOISE, "neverCame"],
  [NOISE, "waits"],
];
const isOver = (e: GameEvent): boolean => e.e === "mech" && OVER.some(([by, ev]) => e.by === by && e.ev === ev);

/** Rows of several cards: the hand in `n` orders, each card laid at the first block after the last one the step takes. */
function rowsLaid(s: GameState, n: number): string[] {
  if (s.screen.screen !== "encounter") return [];
  const hand = s.screen.enc.piles.hand.map((h) => h.uid as number);
  const out = new Set<string>();
  for (let k = 0; k < n; k++) {
    const order = [...hand].sort((a, b) => ((a * 7919 + k * 104729) % 97) - ((b * 7919 + k * 104729) % 97));
    let row: string[] = [];
    let at = 0;
    for (const uid of order)
      for (let b = at; b < at + 4; b++) {
        const next = [...row, `${uid}@${b}`];
        if (endTurn(s, next.join(",")) === null) continue;
        row = next;
        at = b + 1;
        break;
      }
    if (row.length > 0) out.add(row.join(","));
  }
  return [...out];
}

/** The same turn with every foe at 1 health. */
function frail(s: GameState): GameState {
  const f = cloneState(s);
  if (f.screen.screen === "encounter") for (const e of f.screen.enc.enemies) e.hp = 1;
  return f;
}

/** Where a step that ends the fight tells a line the fight's end causes before the event that says why it ended. */
function overTooSoon(events: readonly GameEvent[]): { readonly result: "victory" | "loss"; readonly over: readonly string[]; readonly wrong: readonly string[] } | null {
  const end = events.findIndex((e) => e.e === "encounterEnded");
  if (end < 0) return null;
  const ended = events[end] as Extract<GameEvent, { e: "encounterEnded" }>;
  // Why it ended: Wren goes down (core's "You go down", the fight's end), or its last foe falls (or flees).
  const fell = events.findLastIndex((e, i) => i < end && e.e === "defeated");
  const why = ended.result === "loss" || fell < 0 ? end : fell;
  const over = events.flatMap((e, i) => (isOver(e) && e.e === "mech" ? [{ i, name: `${e.by}.${e.ev}` }] : []));
  return { result: ended.result, over: over.map((x) => x.name), wrong: over.filter((x) => x.i < why).map((x) => `"${x.name}" before ${ended.result === "loss" ? "Wren goes down" : "the last foe falls"}`) };
}

describe("the battle log tells why a fight ended before what its end does (ADDENDUM-16 item 1)", () => {
  it("the tester's case: Wren goes down to a wolf's snap-back with cards to its right, and the log says so first", () => {
    const deck = (["pick", "pick", "pick", "mattock", "mattock", "chisel", "chisel", "lamp"] as const).map((k) => ({ card: kindId(k) as never, upgraded: false, tier: 1 }));
    let lines: readonly string[] = [];
    for (let sd = 1; sd < 40 && lines.length === 0; sd++) {
      const s = encounterState(game, { caseId: fightId(1), difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 3 }, sd);
      for (const payload of rowsLaid(s, 6)) {
        const r = endTurn(s, payload);
        if (r === null || !r.events.some((e) => course(e, "unfired")) || !r.events.some((e) => course(e, "snapped"))) continue;
        lines = narrate(r.log, observe(game, s), observe(game, r.state)).map((l) => l.trim());
        break;
      }
    }
    const down = lines.findIndex((l) => /^You go down/.test(l));
    const over = lines.findIndex((l) => /^The fight is over, so the (?:card|\d+ cards) to the right/.test(l));
    expect(down, lines.join("\n")).toBeGreaterThan(0);
    expect(lines[down - 1], lines.join("\n")).toMatch(/^You take \d+\.$/);
    expect(over, lines.join("\n")).toBeGreaterThan(down);
  });

  it("on real fights in each act, Wren going down or the last foe falling mid-course, each line the end causes comes after why", () => {
    const decks: readonly (readonly KindKey[])[] = [
      ["pick", "pick", "pick", "mattock", "mattock", "chisel", "chisel", "lamp"],
      ["mattock", "mattock", "mattock", "chisel", "chisel", "chisel", "pick", "pick"],
      ["wall", "wall", "brace", "pick", "pick", "mattock", "chisel", "lamp"],
    ];
    const reached = { lostMidCourse: 0, wonMidCourse: 0, waits: 0 };
    const wrong: string[] = [];
    for (const act of [1, 2, 3])
      for (const c of Object.values(game.content.cases).filter((x) => x.act === act))
        for (const hp of [3, 6, 12, 20])
          for (const [d, keys] of decks.entries()) {
            const deck = keys.map((k) => ({ card: kindId(k) as never, upgraded: false, tier: 1 }));
            let s = encounterState(game, { caseId: c.id as CaseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp }, 700 + d + hp);
            for (let t = 0; t < 8 && waits(s); t++) {
              const rows = rowsLaid(s, 4);
              for (const payload of rows) {
                const r = endTurn(s, payload);
                const told = r === null ? null : overTooSoon(r.events);
                if (told === null) continue;
                wrong.push(...told.wrong.map((w) => `[${c.id}] hp ${hp} deck ${d} turn ${t + 1} row "${payload}": ${w}`));
                if (told.over.includes(`${COURSE}.unfired`)) reached[told.result === "loss" ? "lostMidCourse" : "wonMidCourse"]++;
                if (told.over.includes(`${NOISE}.waits`)) reached.waits++;
              }
              const next = endTurn(s, rows[0] ?? "");
              if (next === null) break;
              s = next.state;
            }
          }
    // A Work that wins the fight and wakes who sleeps by the seam: Burst the Vein hits once the whole row has fired, for the
    // ore the row dug.
    for (const c of Object.values(game.content.cases)) {
      const deck = (["burst", "burst", "mattock", "mattock", "pick"] as const).map((k) => ({ card: kindId(k) as never, upgraded: false, tier: 1 }));
      const s = frail(encounterState(game, { caseId: c.id as CaseId, difficulty: "hard", soured: false, deck, relics: [], flags: [], hp: 70 }, 700));
      for (const payload of rowsLaid(s, 8)) {
        const told = overTooSoon(endTurn(s, payload)?.events ?? []);
        if (told === null) continue;
        wrong.push(...told.wrong.map((w) => `[${c.id}] row "${payload}": ${w}`));
        if (told.over.includes(`${NOISE}.waits`)) reached.waits++;
      }
    }
    expect(wrong.slice(0, 10), `${wrong.length} out of order`).toEqual([]);
    // The sweep reaches the class: a fight lost and a fight won with cards still to fire, and a won fight's arrivals.
    for (const k of ["lostMidCourse", "wonMidCourse", "waits"] as const) expect(reached[k], k).toBeGreaterThan(0);
  }, 240_000);
});
