// A camp by a rule (`--camp SHARE`): any player of the sim, but where a rest and better cards are both open it rests under
// that share of its health and practises otherwise; `--camp 0` never rests. All else stays the player's own, so the same
// starts played with two shares say what a rest is worth, and whether it is a choice at all.
//
// Rows alone cannot say it: a run that rests is one that was hurt already. A kit file: it runs in older builds.

import type { Observation } from "@yard/core";
import type { Bot, Decision } from "./bots.ts";
import type { PublicModel } from "./model.ts";

/** The share `--camp` names, or null where it names none. */
export const campOf = (name: string): number | null => (/^(0?\.\d+|0|1)$/.test(name) ? Number(name) : null);

/** `inner`, its choice between a rest and better cards made by the rule. */
export class Camp implements Bot {
  readonly name: string;
  readonly inner: Bot;
  private readonly share: number;
  constructor(inner: Bot, share: number) {
    this.inner = inner;
    this.share = share;
    this.name = `${inner.name}, rests under ${share}`;
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const does = (l: Observation["legal"][number], what: string): boolean => l.action.t === "offDuty" && l.action.what === what;
    if (!obs.legal.some((l) => does(l, "rest")) || !obs.legal.some((l) => does(l, "study"))) return this.inner.decide(obs, model);
    const not = obs.run.hp < this.share * obs.run.maxHp ? "study" : "rest";
    return this.inner.decide({ ...obs, legal: obs.legal.filter((l) => !does(l, not)) }, model);
  }
}
