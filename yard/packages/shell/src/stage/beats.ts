// Who strikes the hits that land. A `hit` beat names its victim and the weight of the blow, not its attacker: the
// attack beat before it named the attacker, its victims and how many hits it throws. The replay (to time the attacker's
// return after its last hit) and the director (to move the attacker on each hit) both read a hit through this one rule,
// so they never disagree about whose blow it was.

import type { Beat, FigureId, Swing, Weight } from "../game.ts";

export type AttackBeat = Extract<Beat, { readonly beat: "attack" }>;

/** A blow struck hand to hand: its figure goes to its victim. A shot, a throw and a sweep stay where they stand. */
export function melee(swing: Swing | null): boolean {
  return swing === "blow" || swing === "raise" || swing === "bite";
}

export class Strikes {
  private open: { readonly who: FigureId; readonly at: readonly FigureId[]; readonly weight: Weight; readonly stays: boolean; left: number }[] = [];

  /** An attack starts: its hits are owed to its victims, replacing any its attacker still owed. */
  attack(b: AttackBeat): void {
    this.open = this.open.filter((o) => o.who !== b.who);
    if (b.hits > 0) this.open.push({ who: b.who, at: b.at, weight: b.weight, stays: b.stays === true || b.past === true, left: b.hits });
  }

  /**
   * A hit lands on `who`: the newest attack with a hit still owed to it threw it. Returns its attacker, the attack's
   * weight, whether it strikes from its place and whether that was its last hit, or null for a hit nobody threw (a thorn, a fall, a trigger).
   */
  hit(who: FigureId): { readonly who: FigureId; readonly weight: Weight; readonly stays: boolean; readonly last: boolean } | null {
    for (let i = this.open.length - 1; i >= 0; i--) {
      const o = this.open[i]!;
      if (!o.at.includes(who)) continue;
      o.left--;
      if (o.left <= 0) this.open.splice(i, 1);
      return { who: o.who, weight: o.weight, stays: o.stays, last: o.left <= 0 };
    }
    return null;
  }

  clear(): void {
    this.open = [];
  }
}
