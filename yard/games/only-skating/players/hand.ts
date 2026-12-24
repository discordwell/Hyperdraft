// How often the golden hand comes (mechanics/line/hand.ts): whole runs by a plain player and by one who drafts tricks and
// little else, every landing read as it is made.
//
//   node games/only-skating/players/hand.ts [--runs 50] [--from 0] [--player plain|tricks] [--difficulty hard] [--rows]
//
// One process plays the runs it is given; split `--from` over the cores. `--rows` prints each landing, for trying a rule.

import type { Game, LogEntry, Observation } from "../../../packages/core/src/index.ts";
import type { Bot, Decision, PublicModel } from "../../../packages/sim/src/index.ts";
import { makeBot, newStats, parseFlags, playMeasuredRun } from "../../../packages/sim/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import { KINDS, LINE, LINE_EV, barSize, parsePayload, unpackBar } from "../mechanics/types.ts";
import { cardRead } from "./decks.ts";
import { playerFlags } from "./forks.ts";
import { lineView } from "./record.ts";

/** A card's tricks for its energy: what the trick-heavy player drafts by. */
function tricksFor(game: Game, id: string): number {
  const r = cardRead(game, id);
  const def = game.content.cards[id as keyof typeof game.content.cards];
  if (r === null || def === undefined) return 0;
  const cost = "cost" in def && typeof def.cost === "number" ? def.cost : 1;
  return barSize(r.bar) / (cost + 0.5);
}

/** `inner` everywhere, but of every offer it takes or buys the card with the most tricks for its energy, and never leaves a trick lying. */
export class TrickBot implements Bot {
  readonly name: string;
  private readonly game: Game;
  private readonly inner: Bot;
  constructor(game: Game, inner: Bot) {
    this.game = game;
    this.inner = inner;
    this.name = `${inner.name}, drafting tricks`;
  }
  reset(): void {
    this.inner.reset();
  }
  decide(obs: Observation, model: PublicModel): Decision {
    const d = this.inner.decide(obs, model);
    const a = obs.legal.find((l) => l.key === d.key)?.action;
    if (a === undefined || (a.t !== "takeCard" && a.t !== "buyCard" && a.t !== "skipCard")) return d;
    const t = a.t === "buyCard" ? "buyCard" : "takeCard";
    const offered = obs.legal.flatMap((l) => (l.action.t === t ? [{ key: l.key, n: tricksFor(this.game, l.action.card as string) }] : [])).sort((x, y) => y.n - x.n);
    return offered[0] !== undefined && offered[0].n > 0 ? { key: offered[0].key, steps: d.steps, search: null } : d;
  }
}

/** A landing as it was made. */
export type LandingRow = { readonly run: number; readonly act: number; readonly deals: number; readonly best: number; readonly tricks: number; readonly symbols: number; readonly kinds: number; readonly times: number; readonly seven20: boolean; readonly ends: boolean; readonly hand: boolean };

const flat = (es: readonly unknown[]): LogEntry[] => (es as LogEntry[]).flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** The landings of one run, and how it ended. */
export function landingsOf(game: Game, bot: Bot, run: number, difficulty: "regular" | "hard"): { readonly rows: readonly LandingRow[]; readonly won: boolean; readonly fights: number } {
  const rows: LandingRow[] = [];
  let best = 0;
  const row = playMeasuredRun(game, run, bot, newStats(), {
    difficulty, cap: 20_000, tier0: "off",
    onStep: ({ before, action, after, events }) => {
      if (action.t !== "endTurn" || before.screen.screen !== "encounter") return;
      const p = parsePayload(action.payload);
      const all = flat(events);
      const landed = all.find((e) => "e" in e && e.e === "mech" && e.by === LINE && e.ev === LINE_EV.landed);
      if (p?.t !== "land" || landed === undefined || !("n" in landed)) return;
      const view = lineView(observe(game, before));
      const landing = view?.lands.find((l) => l.foe === p.foe)?.landing;
      if (view === null || landing === undefined || landing === null) return;
      const bar = unpackBar(landed.n as number);
      const hand = all.some((e) => "e" in e && e.e === "mech" && e.by === LINE && e.ev === LINE_EV.hand);
      rows.push({ run, act: before.run.act, deals: landing.deals, best, tricks: view.cards.filter((c) => !c.plain).length, symbols: barSize(bar), kinds: KINDS.filter((k) => bar[k] > 0).length, times: landing.times, seven20: landing.seven20, ends: after.screen.screen !== "encounter", hand });
      best = Math.max(best, landing.deals);
    },
  });
  return { rows, won: row.result === "won", fights: row.encounters };
}

/** The player a name stands for. */
export function handPlayer(game: Game, name: string): Bot {
  const bot = makeBot(game, parseFlags(["--game", "only-skating", ...playerFlags("reference")]).spec);
  if (name === "plain") return bot;
  if (name === "tricks") return new TrickBot(game, bot);
  throw new Error(`no player ${name}: plain or tricks`);
}

if (process.argv[1]?.endsWith("players/hand.ts") === true) {
  const arg = (name: string): string | undefined => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : undefined);
  const runs = Number(arg("--runs") ?? 50);
  const from = Number(arg("--from") ?? 0);
  const who = arg("--player") ?? "plain";
  const bot = handPlayer(pack, who);
  for (let i = from; i < from + runs; i++) {
    const r = landingsOf(pack, bot, 90_001 + i, arg("--difficulty") === "regular" ? "regular" : "hard");
    if (process.argv.includes("--rows")) for (const x of r.rows) console.log(JSON.stringify(x));
    console.log(JSON.stringify({ player: who, run: 90_001 + i, won: r.won, fights: r.fights, landings: r.rows.length, hands: r.rows.filter((x) => x.hand).length, acts: r.rows.filter((x) => x.hand).map((x) => x.act) }));
  }
}
