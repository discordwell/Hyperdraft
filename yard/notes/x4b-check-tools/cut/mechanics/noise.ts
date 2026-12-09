// X4b check: the X4 check's rough cut of delve's risk module, `noise`, brought onto the contract as X4b left it, using
// only docs/yard/harness/X4-contract.md and yard/notes/harness-X4.md's steps. It hears the course's public events (`dug`,
// `rang`) as a turn ends; each third noise is a mark; one Work that passes a mark tells one arrival, which comes in two
// turns later at the fight's noise level, heavier by the level through `addEnemy`'s `hp` (X4b); what was heard goes on
// to the act's count. The kind it sends is the case's (`mech.noise.kind`). A told arrival has a `value` at the leaf.

import type { EncSim, EnemyId, Game, Json, Mechanic, MechFault } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, changeStacks, emitMech, enemyId, enemyMaxHp } from "../../../packages/core/src/index.ts";

export type Told = { due: number; level: number };
export type NoiseState = { noise: number; marks: number; level0: number; told: Told[]; arrived: number };
export type NoiseRun = { act: number; count: number };

export const MARK = 3;
export const ACT_STEP = 12;
/** The kind a case sends when it names none. */
export const ARRIVAL = enemyId("cut_barrow");
/** Turns a told arrival stands before the row fells it (a slate Mattock's 12 against its 12 health, and a turn to come in). */
const STANDS = 2;

const st = (s: Json): NoiseState => s as unknown as NoiseState;
const level = (n: NoiseState): number => n.level0 + n.marks;
/** The kind this fight's noise sends: the case's `mech.noise.kind`, else the Barrow Wight. */
const kindOf = (es: EncSim): EnemyId => ((es.game.content.cases[es.enc.caseId]?.mech?.["noise"] as { kind?: string } | undefined)?.kind ?? ARRIVAL) as EnemyId;

/** An arrival's health at a level: three tenths more for each level above the first. */
const weight = (base: number, lvl: number): number => Math.round(base * (1 + 0.3 * Math.max(0, lvl - 1)));

/** What a told arrival costs at the leaf, in HP: its hit (2 more a level above the first) for each turn it stands. */
function arrivalCost(es: EncSim, t: Told): number {
  const def = es.game.content.enemies[kindOf(es)];
  if (def === undefined) return 0;
  const hits = def.pattern.actions.map((a) => a.effect.reduce((n, op) => n + (op.op === "attack" && typeof op.amount === "number" && typeof op.times === "number" ? op.amount * op.times : 0), 0));
  const mean = hits.reduce((a, b) => a + b, 0) / Math.max(1, hits.length);
  return (mean + 2 * Math.max(0, t.level - 1)) * STANDS;
}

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
    const out: MechFault[] = [];
    for (const c of Object.values(game.content.cases)) {
      const kind = ((c.mech?.["noise"] as { kind?: string } | undefined)?.kind ?? ARRIVAL) as EnemyId;
      const def = game.content.enemies[kind];
      if (def === undefined) {
        out.push({ code: "kind", path: `cases.${c.id}.mech.noise.kind`, message: `the noise's kind ${kind} is not in the content` });
        continue;
      }
      const rime = def.pattern.actions.some((a) => a.effect.some((op) => (op.op === "attack" && (op.flags ?? []).includes("rime")) || (op.op === "mech" && op.ev === "rime")));
      if (rime) out.push({ code: "rime", path: `enemies.${kind}`, message: "a kind the noise brings carries rime, which takes the course's blocks" });
    }
    return out;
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
        const kind = kindOf(es);
        // Heavier, not a crowd: each level above the first adds health (X4b's arrival `hp`) and a hit bonus.
        const hp = weight(enemyMaxHp(es.game, es.run, es.game.content.enemies[kind]!), t.level);
        const uid = addEnemy(es, kind, { origin: arrivalOrigin(es, kind), cast: null, ownStep: null, from: null, hp });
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
  // Each told arrival costs what it will hit for; a won fight owes nothing (noise.won).
  value: (es, s) => (es.enc.outcome === "victory" ? 0 : -st(s).told.reduce((v, t) => v + arrivalCost(es, t), 0)),
  tell: (ev) => (ev.ev === "told" ? `Something stirs past the light (level ${ev.n}).` : ev.ev === "arrived" ? `Something comes in out of the dark (level ${ev.n}).` : null),
  observe: (es, s) => {
    const n = st(s);
    return { rings: n.noise % MARK, level: level(n), told: n.told.map((t) => ({ in: t.due - es.enc.turn, level: t.level })), next: level(n) + 1 } as unknown as Json;
  },
  narrate: (view) => {
    const v = view as { rings: number; level: number; told: { in: number; level: number }[]; next: number };
    const lines = [`Noise: ${"o".repeat(v.rings)}${".".repeat(MARK - v.rings)} on the face; the next mark wakes something at level ${v.next}`];
    for (const t of v.told) lines.push(`Something stirs past the light (level ${t.level}, ${t.in <= 1 ? "next turn" : `in ${t.in} turns`}).`);
    return lines;
  },
};
