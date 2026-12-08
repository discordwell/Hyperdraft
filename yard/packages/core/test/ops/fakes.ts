// Stand-ins for the engine functions the operations call (units U1, U4, U5),
// so the operation and interpreter tests check this unit's code alone. Each
// records its call in `calls` and makes the smallest state change the
// operations rely on. Tests mock the engine modules with these through
// vi.mock (see ops.test.ts). Type imports only: this file is loaded inside the
// mock factories, before the real modules.
// Unit: operations and text (U2).

import type { CardUid, EffectCtx, EffectSource, EncSim, EnemyId, EnemyOrigin, EnemyUid, FlagId, RunState, Sim, StatusId, UnitRef } from "../../src/index.ts";

export type Call =
  | { readonly fn: "hit"; readonly target: UnitRef; readonly base: number; readonly attack: boolean; readonly source: EffectSource["src"] }
  | { readonly fn: "block"; readonly unit: UnitRef; readonly n: number }
  | { readonly fn: "heal"; readonly n: number }
  | { readonly fn: "status"; readonly unit: UnitRef; readonly status: StatusId; readonly stacks: number }
  | { readonly fn: "draw"; readonly n: number }
  | { readonly fn: "scry"; readonly n: number }
  | { readonly fn: "makePaired"; readonly card: CardUid }
  | { readonly fn: "finishCardPlay"; readonly card: CardUid }
  | { readonly fn: "defeat"; readonly enemy: EnemyUid; readonly how: string }
  | { readonly fn: "settle" }
  | { readonly fn: "addEnemy"; readonly enemy: EnemyId; readonly ownStep: string | null }
  | { readonly fn: "refreshSwaps" }
  | { readonly fn: "setFlag"; readonly flag: FlagId };

export const calls: Call[] = [];

/** Test hooks: what a status application or a scry does besides recording. */
export const hooks: {
  onStatus: ((es: EncSim, unit: UnitRef, ctx: EffectCtx) => void) | null;
  onScry: ((es: EncSim, n: number) => void) | null;
} = { onStatus: null, onScry: null };

export function reset(): void {
  calls.length = 0;
  hooks.onStatus = null;
  hooks.onScry = null;
}

function removeEnemy(es: EncSim, uid: EnemyUid): void {
  es.enc.enemies = es.enc.enemies.filter((e) => e.uid !== uid);
}

/** Stand-in for rule 69: the player at 0 loses; otherwise no enemies left is a victory. */
function check(es: EncSim): void {
  if (es.run.hp <= 0) es.enc.outcome = "loss";
  else if (es.enc.enemies.length === 0) es.enc.outcome = "victory";
}

export const damageFakes = {
  dealHit(es: EncSim, source: EffectSource, _attacker: UnitRef | null, target: UnitRef, base: number, attack: boolean): number {
    calls.push({ fn: "hit", target, base, attack, source: source.src });
    if (target.unit === "player") {
      es.run.hp -= base;
    } else {
      const e = es.enc.enemies.find((x) => x.uid === target.uid);
      if (e === undefined) throw new Error("hit on an enemy that is gone");
      e.hp -= base;
      if (e.hp <= 0) removeEnemy(es, e.uid);
    }
    check(es);
    return base;
  },
  addBlock(es: EncSim, unit: UnitRef, n: number): void {
    calls.push({ fn: "block", unit, n });
    if (unit.unit === "player") es.enc.player.block += n;
    else es.enc.enemies.find((e) => e.uid === unit.uid)!.block += n;
  },
  healPlayer(run: RunState, n: number): number {
    calls.push({ fn: "heal", n });
    const healed = Math.min(n, run.maxHp - run.hp);
    run.hp += healed;
    return healed;
  },
};

export const statusFakes = {
  statusesOf(es: EncSim, unit: UnitRef) {
    if (unit.unit === "player") return es.enc.player.statuses;
    const e = es.enc.enemies.find((x) => x.uid === unit.uid);
    if (e === undefined) throw new Error("statuses of an enemy that is gone");
    return e.statuses;
  },
  differentStatuses(s: { readonly [k: string]: number }): number {
    return Object.values(s).filter((n) => n > 0).length;
  },
  applyStatus(es: EncSim, unit: UnitRef, status: StatusId, stacks: number, ctx: EffectCtx): void {
    calls.push({ fn: "status", unit, status, stacks });
    const s = unit.unit === "player" ? es.enc.player.statuses : es.enc.enemies.find((e) => e.uid === unit.uid)!.statuses;
    s[status] += stacks;
    hooks.onStatus?.(es, unit, ctx);
  },
};

export const zoneFakes = {
  drawCards(_es: EncSim, n: number): number {
    calls.push({ fn: "draw", n });
    return n;
  },
  toDiscard(es: EncSim, uid: CardUid): void {
    es.enc.piles.discard.push(uid);
    es.log.emit({ e: "cardMoved", card: uid, from: "deck", to: "discard", index: es.enc.piles.discard.length - 1 });
  },
  toDrawTop(es: EncSim, uid: CardUid): void {
    es.enc.piles.window.unshift(uid);
    es.log.emit({ e: "cardMoved", card: uid, from: "deck", to: "window", index: 0 });
  },
  toHandOrDiscard(es: EncSim, uid: CardUid): void {
    const piles = es.enc.piles;
    if (piles.hand.length >= es.game.content.economy.handCap) {
      zoneFakes.toDiscard(es, uid);
      return;
    }
    piles.hand.push({ uid, paired: false });
    es.log.emit({ e: "cardMoved", card: uid, from: "deck", to: "hand", index: piles.hand.length - 1 });
  },
};

export const scryFakes = {
  beginScry(es: EncSim, n: number): void {
    calls.push({ fn: "scry", n });
    hooks.onScry?.(es, n);
  },
};

export const pairFakes = {
  makePaired(_es: EncSim, card: CardUid): void {
    calls.push({ fn: "makePaired", card });
  },
};

export const encounterFakes = {
  finishCardPlay(_es: EncSim, card: CardUid): void {
    calls.push({ fn: "finishCardPlay", card });
  },
  defeatEnemy(es: EncSim, enemy: EnemyUid, how: "killed" | "fled"): void {
    calls.push({ fn: "defeat", enemy, how });
    removeEnemy(es, enemy);
  },
  settle(es: EncSim): void {
    calls.push({ fn: "settle" });
    check(es);
  },
  arrivalOrigin(es: EncSim, enemy: EnemyId): EnemyOrigin {
    return `${enemy}#${es.enc.arrived.length}` as EnemyOrigin;
  },
  addEnemy(es: EncSim, enemy: EnemyId, arrival: { readonly origin: EnemyOrigin; readonly cast: string | null; readonly ownStep: string | null }): EnemyUid {
    calls.push({ fn: "addEnemy", enemy, ownStep: arrival.ownStep });
    es.enc.arrived.push(arrival.origin);
    const uid = es.enc.arrived.length as EnemyUid;
    es.enc.enemies.push({
      uid,
      origin: arrival.origin,
      enemy,
      cast: arrival.cast,
      ownStep: null,
      hp: 5,
      maxHp: 5,
      block: 0,
      statuses: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 },
      cursor: { taken: 0, lastPick: null, prevPick: null },
      intent: null,
      justIn: false,
      exposedFresh: false,
    });
    return uid;
  },
};

export const intentFakes = {
  refreshSwappedIntents(_es: EncSim): void {
    calls.push({ fn: "refreshSwaps" });
  },
};

export const flagFakes = {
  setFlag(sim: Sim, flag: FlagId): boolean {
    calls.push({ fn: "setFlag", flag });
    if (sim.state.run.flags.includes(flag)) return false;
    sim.state.run.flags.push(flag);
    return true;
  },
};

export const triggerFakes = {
  /** Printed symbols; no relic turns a symbol wild in these tests. */
  effectiveSymbols(es: EncSim, card: CardUid) {
    const def = es.game.content.cards[es.run.deck[card]!.card]!;
    return def.type === "junk" ? [] : [...def.symbols];
  },
  staticTotal(): number {
    return 0;
  },
};
