// What a fight was, as the table wants it: what it cost, how long it took, and what each card of the deck was used for.

import { fight } from "../content/index.ts";
import type { Ev, Fight } from "../fight/index.ts";
import { SIDES } from "../fight/index.ts";
import type { CardInDeck, Held, Rank } from "../../../packages/run/src/types.ts";
import type { RunEvent, RunState } from "../content/types.ts";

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
  /** Who set each driver alight, and by how much: what the fire takes is shared out by it. */
  readonly lit: Record<string, Record<string, number>> = {};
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
      const dmg = ev.dmg ?? 0;
      if (ev.t === "burn" && ev.to !== undefined && ev.card !== undefined && of(ev.card)) { const lit = (this.lit[ev.to] ??= {}); lit[ev.card] = (lit[ev.card] ?? 0) + (ev.n ?? 0); }
      if (ev.t !== "hit") continue;
      if (ev.card === "fire") {
        const lit = Object.entries(this.lit[ev.to ?? ""] ?? {});
        const all = lit.reduce((n, [, k]) => n + k, 0);
        for (const [c, n] of lit) (of(c) as Used).harm += (dmg * n) / all;
      } else if (ev.card === "mine") { if (ev.by === "me" && this.used["cones"]) this.used["cones"].harm += dmg; }
      else if (ev.card === "crash" && ev.by === "me") {
        // The cards that shoved: those of the side it was shoved from, or what shoves all round.
        const at = SIDES.find((side) => side === ev.side);
        const by = (at ? [at] : SIDES).flatMap((side) => f.ports[side].map((l) => l.c)).filter((c) => (at ? fight.kitOf(f, c).push : fight.kitOf(f, c).burst) > 0);
        for (const c of by) (of(c) as Used).harm += dmg / by.length;
      } else if (ev.by === "me" && ev.card !== undefined) { const c = of(ev.card); if (c) c.harm += dmg; }
    }
  }

  over(after: RunState, won: boolean): FightLog {
    const { from, rank, group, used } = this;
    return {
      act: from.act, rank, group, hull: from.health, hullMax: from.healthMax, won, deck: from.deck, artifacts: from.artifacts, used,
      lost: won ? after.tally.healthLost - from.tally.healthLost : from.health, turns: after.tally.turns - from.tally.turns,
    };
  }
}
