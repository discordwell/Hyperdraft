// A player who plans. Between fights it asks of each card, thing and removal what it saves in the fights still to come:
// those of this act now, those of the later acts by how patient it is. With no patience it takes what helps before the
// next boss; with all of it, what the whole run asks for. A card that helps later and costs until then is worth both
// together. What it knows was counted (tried.ts); where it knows nothing (which way to go, when to rest) it does as the
// player it stands on.

import type { ActionKey, Game, LegalAction, Observation } from "@yard/core";
import type { Bot, Decision, PublicModel } from "@yard/sim";
import type { Worths } from "./tried.ts";
import type { Met } from "./boards.ts";

export type Plan = {
  readonly worths: Worths;
  /** Fights a whole run has of each act and kind ("2/boss"), on average. */
  readonly fights: Readonly<Record<string, number>>;
  /** What a fight an act ahead counts for against one of this act, 0 to 1; two acts ahead, that squared. */
  readonly patience: number;
};

/** How many fights of each kind a whole run has, from runs that went on to the end. */
export function fightsIn(runs: readonly { readonly met: readonly Met[] }[]): Record<string, number> {
  const n: Record<string, number> = {};
  for (const r of runs) for (const m of r.met) n[`${m.act}/${m.tier}`] = (n[`${m.act}/${m.tier}`] ?? 0) + 1 / runs.length;
  return n;
}

/** What one more of this saves a run from here on, in health; nothing where it was never counted. `left`: how much of the act is still to come. */
export function savesFrom({ worths, fights, patience }: Plan, name: string, act: number, left: number): number {
  const of = worths.by[name] ?? worths.by[name.replace(/[+]$/, "")];
  if (of === undefined) return 0;
  let sum = 0;
  for (const stage in fights) {
    const [a, tier] = [Number(stage.split("/")[0]), stage.split("/")[1]];
    if (a < act) continue;
    sum += fights[stage]! * (a > act || tier === "boss" ? 1 : Math.max(0, left)) * patience ** (a - act) * (worths.cost[stage] ?? 0) * (of.acts[a]?.saves ?? of.all.saves);
  }
  return sum;
}

/** A choice of the plan's: what each way was worth to it, in health over the run, and the one it took. */
export type Chosen = { readonly act: number; readonly day: number; readonly of: Readonly<Record<string, number>>; readonly took: string };
type Way = { readonly l: LegalAction; readonly name: string; readonly worth: number };

export class Planner implements Bot {
  readonly name = "planner";
  readonly said: Chosen[] = [];
  private readonly game: Game;
  private readonly plan: Plan;
  private readonly road: Bot;
  constructor(game: Game, plan: Plan, road: Bot) {
    this.game = game;
    this.plan = plan;
    this.road = road;
  }

  reset(): void {
    this.road.reset();
    this.said.length = 0;
  }

  private worth(name: string, { act, day }: { readonly act: number; readonly day: number }): number {
    return savesFrom(this.plan, name, act, 1 - day / this.game.content.economy.daysPerAct);
  }

  decide(obs: Observation, model: PublicModel): Decision {
    return this.mine(obs) ?? this.road.decide(obs, model);
  }

  private take(obs: Observation, ways: readonly Way[]): Decision | null {
    if (ways.length === 0) return null;
    const best = ways.reduce((a, b) => (b.worth > a.worth ? b : a));
    this.said.push({ act: obs.run.act, day: obs.run.day, of: Object.fromEntries(ways.map((w) => [w.name, Math.round(w.worth * 10) / 10])), took: best.name });
    return { key: best.l.key as ActionKey, steps: 0, search: null };
  }

  private mine(obs: Observation): Decision | null {
    const { screen, run } = obs;
    const named = (c: { readonly card: string; readonly tier: number }): string => `${c.card}${c.tier > 0 ? "+" : ""}`;
    const deck = new Map(run.deck.map((c) => [c.uid as number, c]));
    const offered = new Map<string, string>();
    if (screen.view === "reward" && screen.choice.choice === "card") for (const o of screen.choice.options) offered.set(o.card, named(o));
    if (screen.view === "fence") for (const f of [...screen.cards, ...(screen.secondShelf ?? [])]) offered.set(f.card.card, named(f.card));
    const nothing = (l: LegalAction): Way => ({ l, name: "nothing", worth: 0 });
    const way = (l: LegalAction): Way | null => {
      const a = l.action;
      switch (a.t) {
        case "takeCard":
        case "buyCard":
          return { l, name: offered.get(a.card) ?? a.card, worth: this.worth(offered.get(a.card) ?? a.card, run) };
        case "takeRelic":
        case "buyRelic":
          return { l, name: `*${a.relic}`, worth: this.worth(`*${a.relic}`, run) };
        case "removeCard": {
          const c = deck.get(a.card);
          return c === undefined ? null : { l, name: `-${named(c)}`, worth: -this.worth(named(c), run) };
        }
        case "upgrade": {
          const c = deck.get(a.card);
          return c === undefined ? null : { l, name: `${named(c)}>${c.card}+`, worth: this.worth(`${c.card}+`, run) - this.worth(named(c), run) };
        }
        case "skipCard":
        case "leaveRelic":
        case "leaveFence":
          return nothing(l);
        default:
          return null;
      }
    };
    if (screen.view !== "reward" && screen.view !== "study" && screen.view !== "fence") return null;
    const ways = obs.legal.flatMap((l) => way(l) ?? []);
    // Things it knows nothing of are on offer too: the player it stands on weighs them.
    if (ways.length < 2 || (screen.view === "study" && ways.length < obs.legal.length - 1)) return null;
    return this.take(obs, ways);
  }
}
