// What a fight was, as the table wants it: what it cost, how long it took, and what each card of the deck was used for.

import type { Ev, Fight } from "../fight/index.ts";
import type { CardInDeck, Held, Rank, RunEvent, RunState } from "../rules/types.ts";

/** Of the times a card was drawn: into a side, to the wheel, or neither; `harm`: what its honks took off drivers. */
export type Used = { loaded: number; wheel: number; idle: number; harm: number };

export type FightLog = {
  readonly act: number;
  readonly rank: Rank;
  readonly group: string;
  readonly hull: number;
  readonly hullMax: number;
  readonly lost: number;
  readonly turns: number;
  readonly won: boolean;
  readonly deck: readonly CardInDeck[];
  readonly artifacts: readonly Held[];
  readonly used: Readonly<Record<string, Used>>;
};

export class Fought {
  readonly from: RunState;
  readonly rank: Rank;
  readonly group: string;
  readonly used: Record<string, Used> = {};
  constructor(from: RunState, rank: Rank, group: string) {
    this.from = from;
    this.rank = rank;
    this.group = group;
  }

  /** One key pressed in the fight, and what it did. */
  saw(f: Fight, key: string, events: readonly RunEvent[]): void {
    const of = (uid: string): Used | undefined => {
      const id = f.cards[uid]?.id;
      return id === undefined ? undefined : (this.used[id] ??= { loaded: 0, wheel: 0, idle: 0, harm: 0 });
    };
    const [what, uid = ""] = key.split(":");
    const u = what === "load" || what === "helm" ? of(uid) : undefined;
    if (u) u[what === "load" ? "loaded" : "wheel"]++;
    if (what !== "end") return;
    for (const c of f.hand) (of(c) as Used).idle++;
    for (const e of events) {
      if (e.e !== "fight") continue;
      const ev = e.event as Ev;
      if (ev.t === "hit" && ev.by === "me" && ev.card !== undefined) { const c = of(ev.card); if (c) c.harm += ev.dmg ?? 0; }
    }
  }

  over(after: RunState, won: boolean): FightLog {
    const { from, rank, group, used } = this;
    return {
      act: from.act, rank, group, hull: from.hull, hullMax: from.hullMax, won, deck: from.deck, artifacts: from.artifacts, used,
      lost: won ? after.tally.hullLost - from.tally.hullLost : from.hull, turns: after.tally.turns - from.tally.turns,
    };
  }
}
