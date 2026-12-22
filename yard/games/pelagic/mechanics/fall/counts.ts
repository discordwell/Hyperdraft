// The counts a fight keeps on its screen, for the harness that reads what each does (core `CountDef`): her mana, the food,
// what each foe has grown, the Sting on each, and how many inks she has made. Each can be read and set, says what a player
// would say of it, and claims what play must show: what raises it, what lowers it, and what it moves and where.
//
// Not among them: a turn's counts in the ledger, which stand on the card that reads them and only then (scales.ts), and a
// Dazzle, which is a mark and no number to grow.

import type { CountDef, EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../packages/core/src/index.ts";
import type { FallState } from "../types.ts";
import { COLOURS } from "../types.ts";
import { foeMark, foeRead, isKin } from "./floor.ts";
import { showMarks } from "./foes.ts";
import { manaNow } from "./mana.ts";

/** Mana set to `n`: more comes as mana of any colour; less takes that first, then the colours, then what the sources of two colours still hold. */
function setMana(s: FallState, n: number): void {
  let over = manaNow(s) - Math.max(0, n);
  if (over < 0) {
    s.mana.any -= over;
    return;
  }
  for (const c of ["any", ...COLOURS] as const) {
    const take = Math.min(s.mana[c], over);
    s.mana[c] -= take;
    over -= take;
  }
  for (const x of s.sources) {
    if (over <= 0) break;
    if (x.rested || x.colours.length !== 2) continue;
    x.rested = true;
    over -= 1;
  }
}

/** Each standing foe's number by uid. */
function perFoe(es: EncSim, of: (uid: EnemyUid) => number): Record<number, number> {
  const out: Record<number, number> = {};
  for (const e of es.enc.enemies) if (e.hp > 0) out[e.uid as number] = of(e.uid);
  return out;
}

/** A foe's growth set to `n`: a kin's body goes with it, and keeps at least 1 toughness, as nothing here sinks it. */
function setGrown(es: EncSim, s: FallState, n: number, foe: EnemyUid): void {
  const e = enemyByUid(es, foe);
  if (e === null) return;
  const mine = foeMark(s, foe);
  const more = Math.max(0, n) - mine.growth;
  if (more === 0) return;
  mine.growth += more;
  if (isKin(es, e)) {
    (e as { maxHp: number }).maxHp = Math.max(1, e.maxHp + more);
    e.hp = Math.max(1, Math.min(e.maxHp, e.hp + more));
  }
  showMarks(es, s, foe);
}

const COUNTS: readonly CountDef<FallState>[] = [
  {
    id: "mana",
    name: "mana",
    on: "fight",
    read: (_es, s) => manaNow(s),
    set: (_es, s, n) => setMana(s, n),
    says: "Each source gives me one of its colour a turn; what I don't spend is gone.",
    claims: { raisedBy: ["turn", "card"], loweredBy: ["card", "turn"], does: [{ move: "play", when: "card" }] },
    mechanic: "mana",
    empties: "turn-end",
  },
  {
    id: "fall",
    name: "the fall",
    on: "fight",
    read: (_es, s) => s.fall,
    set: (_es, s, n) => {
      s.fall = Math.max(0, n);
    },
    says: "What sinks leaves food here. Mine eat it, a Vent burns it, or the hunt eats it and grows.",
    claims: {
      raisedBy: ["turn", "card"],
      loweredBy: ["turn", "card"],
      does: [
        { move: "hurts", when: "card" },
        { move: "hurts", when: "turn-end" },
        { move: "count", when: "foes" },
        { move: "play", when: "turn-end" },
      ],
    },
    mechanic: "the fall",
  },
  {
    id: "grown",
    name: "grown",
    on: "foe",
    read: (es, s) => perFoe(es, (uid) => foeRead(s, uid).growth),
    set: (es, s, n, foe) => {
      if (foe !== undefined) setGrown(es, s, n, foe);
    },
    says: "What it ate makes it that much bigger till the fight ends.",
    claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "costs", when: "foes" }, { move: "keeps", when: "turn-end" }] },
    mechanic: "the fall",
  },
  {
    id: "stung",
    name: "Stung",
    on: "foe",
    read: (es, s) => perFoe(es, (uid) => foeRead(s, uid).stung),
    set: (es, s, n, foe) => {
      if (foe === undefined) return;
      foeMark(s, foe).stung = Math.max(0, n);
      showMarks(es, s, foe);
    },
    says: "It takes that much as the hunt's turn starts, then one less each turn.",
    claims: { raisedBy: ["card", "turn"], loweredBy: ["turn"], does: [{ move: "hurts", when: "turn-end" }] },
  },
  {
    id: "inks",
    name: "inks this fight",
    on: "fight",
    read: (_es, s) => s.ledger.fight.inks,
    set: (_es, s, n) => {
      s.ledger.fight.inks = Math.max(0, n);
    },
    says: "Each ink takes one card more than the last.",
    claims: { raisedBy: ["card"], loweredBy: [], does: [{ move: "play", when: "card" }] },
  },
];

export const fallCounts = (): readonly CountDef<FallState>[] => COUNTS;
