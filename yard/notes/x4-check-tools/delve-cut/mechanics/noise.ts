// X4 check: a rough first cut of delve's risk module, `noise` (synthesis sections 2.10 and 6.2), written only against
// core's mechanic contract with the engine unchanged. It hears the course's public events (`dug`, `rang`) as a turn
// ends; each third noise is a mark; one Work that passes a mark tells one arrival, which comes in two turns later at
// the fight's noise level; what was heard goes on to the act's count, and a later fight opens at that level. It writes
// its own state and arrivals, never the course's.

import type { EncSim, Game, Json, Mechanic, MechFault } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, changeStacks, emitMech, enemyId } from "../../../packages/core/src/index.ts";

export type Told = { due: number; level: number };
export type NoiseState = { noise: number; marks: number; level0: number; told: Told[]; arrived: number };
export type NoiseRun = { act: number; count: number };

export const MARK = 3;
export const ACT_STEP = 12;
export const ARRIVAL = enemyId("delve_barrow");

const st = (s: Json): NoiseState => s as unknown as NoiseState;
const level = (n: NoiseState): number => n.level0 + n.marks;

export const noise: Mechanic = {
  id: "noise",
  role: "risk",
  secondWay: false,
  writes: ["noise", "arrivals"],
  tuning: { mark: MARK, actStep: ACT_STEP, delay: 2, hpPerLevel: 0.3, hitPerLevel: 2 },
  rules: [
    { id: "noise.heard", text: "Each ore dug makes one noise, unless a Muffle to its left quiets it; a spike rings one noise at every Work." },
    { id: "noise.mark", text: "Each third noise of the fight is a mark. One Work that passes a mark tells one arrival." },
    { id: "noise.bill", text: "The arrival comes in at the start of the second turn after the Work, and sits out that turn's enemy turn." },
    { id: "noise.won", text: "A room cleared first is won: what the noise told never comes." },
    { id: "noise.act-count", text: "What a fight heard goes on to the act's count; each 12 of it opens a later fight of the act a level up." },
  ],
  check: (game: Game): MechFault[] => {
    const def = game.content.enemies[ARRIVAL];
    if (def === undefined) return [{ code: "kind", path: `enemies.${ARRIVAL}`, message: "the noise's kind is not in the content" }];
    const rime = def.pattern.actions.some((a) => a.effect.some((op) => op.op === "attack" && (op.flags ?? []).includes("rime")));
    return rime ? [{ code: "rime", path: `enemies.${ARRIVAL}`, message: "a kind the noise brings carries rime, which takes the course's blocks" }] : [];
  },
  init: (es: EncSim, run) => {
    const r = run as unknown as NoiseRun | null;
    const count = r !== null && r.act === es.run.act ? r.count : 0;
    const level0 = Math.floor(count / ACT_STEP);
    // A fight that opens a level up shows a tell on its first turn; its arrival comes as any other.
    const s: NoiseState = { noise: 0, marks: 0, level0, told: level0 > 0 ? [{ due: 2, level: level0 }] : [], arrived: 0 };
    return s as unknown as Json;
  },
  run: {
    init: (_game, run) => ({ act: run.act, count: 0 }),
    close: (es, s, r) => {
      const prev = r as unknown as NoiseRun;
      return { act: es.run.act, count: (prev.act === es.run.act ? prev.count : 0) + (s === null ? 0 : st(s).noise) };
    },
  },
  hooks: {
    // It bills at the turn's start, before the course starts (ask 8).
    turnStart: (es, s) => {
      const n = st(s);
      const due = n.told.filter((t) => t.due <= es.enc.turn);
      if (due.length === 0) return;
      n.told = n.told.filter((t) => t.due > es.enc.turn);
      for (const t of due) {
        const uid = addEnemy(es, ARRIVAL, { origin: arrivalOrigin(es, ARRIVAL), cast: null, ownStep: null, from: null });
        // Heavier, not a crowd: each level above the first adds health and a hit bonus. REACH: no verb scales an
        // arrival, so the module writes the enemy's health and its statuses itself.
        const e = es.enc.enemies.find((x) => x.uid === uid)! as { hp: number; maxHp: number };
        const hp = Math.round(e.maxHp * (1 + 0.3 * Math.max(0, t.level - 1)));
        e.maxHp = hp;
        e.hp = hp;
        if (t.level > 1) changeStacks(es, { unit: "enemy", uid }, "grit", 2 * (t.level - 1));
        n.arrived += 1;
        emitMech(es, "noise", "arrived", t.level);
      }
    },
    // It hears the course's Work after it fires (ask 8).
    turnEnd: (es, s, end) => {
      const n = st(s);
      for (const ev of end.heard) if (ev.by === "course" && (ev.ev === "dug" || ev.ev === "rang")) n.noise += ev.n;
      const marks = Math.floor(n.noise / MARK);
      if (marks > n.marks) {
        n.marks = marks;
        n.told.push({ due: es.enc.turn + 2, level: level(n) });
        emitMech(es, "noise", "told", level(n));
      }
    },
  },
  observe: (es, s) => {
    const n = st(s);
    return { rings: n.noise % MARK, level: level(n), told: n.told.map((t) => ({ in: t.due - es.enc.turn, level: t.level })), next: level(n) + 1 } as unknown as Json;
  },
  narrate: (view) => {
    const v = view as { rings: number; level: number; told: { in: number; level: number }[]; next: number };
    const lines = [`Noise: ${"o".repeat(v.rings)}${".".repeat(MARK - v.rings)} on the face; the next mark wakes a Barrow Wight at level ${v.next}`];
    for (const t of v.told) lines.push(`Something stirs past the light (level ${t.level}, ${t.in <= 1 ? "next turn" : `in ${t.in} turns`}).`);
    return lines;
  },
};
