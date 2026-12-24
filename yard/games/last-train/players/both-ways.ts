// A card asked of both its sides: the same fight goes on from the same turn with the card played, and with it coupled at
// the front-most and at the back-most empty carriage, and with the card out of the fight, the same player finishing each.
// Prints what each way ends with, how many fights it loses with two loaded carriages or fewer and with more, how often
// coupling is the better one, and what the coupled side gave by itself: what a carriage does as it is moved, and each
// Play line a carriage does. The worth a card's row states (mechanics/train/family) is held against that.
//
//   node games/last-train/players/both-ways.ts --card milk_it [--tier 0|1] [--builds firebox,...] [--set act2] [--on a2_town,...] [--fights 20] [--from 0] [--bot t2|quick]
//
// The turn is the first in which the card is in the hand with energy for either way and an empty carriage. The fights go
// round the set's own, or those named by --on, and the builds' decks, the card added to each. A fight lost ends with no health.

import { parseArgs } from "node:util";
import type { Bot } from "../../../packages/sim/src/index.ts";
import { flat, hpAfterFight, makeBot, mix, mixString, publicModel } from "../../../packages/sim/src/index.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { cloneState, legalAction, observe, step } from "../../../packages/core/src/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { card, fight, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { turnAhead } from "../mechanics/train/forecast.ts";
import { PRICE } from "../mechanics/train/worth.ts";
import { TRAIN } from "../mechanics/types.ts";
import { ACT_SETS } from "./act-builds.ts";
import { TURN_CAP, fightStart, trainOf } from "./record.ts";

const { values: o } = parseArgs({ options: { card: { type: "string" }, tier: { type: "string", default: "0" }, builds: { type: "string" }, set: { type: "string", default: "act2" }, on: { type: "string" }, fights: { type: "string", default: "20" }, from: { type: "string", default: "0" }, bot: { type: "string", default: "t2" }, quiet: { type: "boolean", default: false } } });

/** What a coupled side gave in a fight: the turns it stood, the carriages it had activate as they moved, the Play lines it had done, and what either came to in points of damage (worth.ts `PRICE`). */
type Gave = { turns: number; moved: number; byMoves: number; lines: number; byLines: number };
type End = { readonly hp: number; readonly turns: number; readonly gave: Gave };

const enc = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
const foesHp = (s: GameState): number => enc(s)?.enemies.reduce((n, e) => n + Math.max(0, e.hp), 0) ?? 0;
/** What a fight has by an act that ends no turn, in points of damage. */
const stock = (s: GameState): number => -foesHp(s) + PRICE.block * (enc(s)?.player.block ?? 0) + PRICE.energy * (enc(s)?.player.energy ?? 0) + PRICE.draw * (enc(s)?.piles.hand.length ?? 0) + PRICE.heat * (trainOf(s)?.heat ?? 0) + PRICE.health * s.run.hp;

/** The fight played on from here to its end. `mine`: the card whose carriage's gifts are counted. */
function finish(bot: Bot, from: GameState, mine: number | null): End {
  const gave: Gave = { turns: 0, moved: 0, byMoves: 0, lines: 0, byLines: 0 };
  bot.reset();
  let s = from;
  for (let i = 0; i < 4000; i++) {
    const e = enc(s);
    if (e === null || e.turn > TURN_CAP) break;
    const legal = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    const a = legal.action;
    const on = mine !== null && Object.values(trainOf(s)?.cars ?? {}).includes(mine);
    if (on && a.t === "endTurn") {
      const lines = turnAhead(game, s, a.payload ?? "")?.cars.filter((w) => w.line === true) ?? [];
      gave.turns += 1;
      gave.lines += lines.length;
      gave.byLines += lines.reduce((n, w) => n + w.deals.reduce((k, d) => k + d.n, 0) + PRICE.block * w.block + PRICE.heat * w.heat + PRICE.draw * w.draws + PRICE.energy * w.energy, 0);
    }
    const r = step(game, s, a, { events: true });
    if (!r.ok) throw new Error(`refused: ${legal.key}`);
    const events = flat(r.events);
    if (on && a.t === "mech" && a.id === TRAIN && a.payload.startsWith("move:")) {
      const did = (trainOf(r.state)?.turn.movers?.length ?? 0) - (trainOf(s)?.turn.movers?.length ?? 0);
      gave.moved += did;
      if (did > 0) gave.byMoves += stock(r.state) - stock(s);
    }
    const ended = events.find((x) => x.e === "encounterEnded");
    if (ended !== undefined && ended.e === "encounterEnded") return { hp: ended.result === "victory" ? hpAfterFight(events, s.run.hp) : 0, turns: e.turn, gave };
    s = r.state;
  }
  return { hp: 0, turns: TURN_CAP, gave };
}

const act = (s: GameState, key: string): GameState | null => {
  const l = legalAction(game, s, key);
  const r = l === null ? null : step(game, s, l.action);
  return r !== null && r.ok && r.state.screen.screen === "encounter" ? r.state : null;
};

/** The fight with a card of the hand out of it. */
function outOf(s: GameState, uid: number): GameState {
  const c = cloneState(s);
  const { piles } = enc(c)!;
  const at = piles.hand.findIndex((h) => (h.uid as number) === uid);
  piles.exhausted.push(piles.hand.splice(at, 1)[0]!.uid);
  return c;
}

const key = o.card as CardKey;
const set = ACT_SETS[o.set]!;
const on = (o.on?.split(",") as FightKey[] | undefined) ?? set.fights;
const builds = o.builds?.split(",") ?? Object.keys(set.builds);
const bot = makeBot(game, o.bot === "t2" ? { bot: "t2" } : { bot: "t2", t2: { beam: 5, maxNodes: 30, chanceSamples: 1 } });
const rows: { readonly play: End; readonly front: End; readonly back: End; readonly none: End; readonly laden: number; readonly free: "played" | "coupled" | "held" }[] = [];

for (let nth = Number(o.from); nth < Number(o.from) + Number(o.fights); nth++) {
  const build = builds[nth % builds.length]!;
  const b = set.builds[build]!;
  const f = on[nth % on.length]!;
  const deck = [...b.deck, key].map((k) => ({ card: card(k.replace("+", "") as CardKey), tier: k === key ? Number(o.tier) : k.endsWith("+") ? 1 : 0 }));
  let s = fightStart(game, { caseId: fight(f), deck, hp: set.hp, maxHp: 80, flatcars: b.flatcars, relics: (b.fittings ?? []).map(fitting), seed: mix(mixString(`both ways ${f}`), nth) >>> 0, difficulty: "hard" });
  const uid = Object.values(s.run.deck).findLast((c) => c.card === card(key))!.uid as number;
  bot.reset();
  /** The turn's start in which either way is open, by the ways: the bot's own turns until then. */
  let ways: { readonly play: GameState; readonly lays: readonly GameState[] } | null = null;
  for (let i = 0; i < 2000 && ways === null; i++) {
    const e = enc(s);
    if (e === null || e.turn > TURN_CAP) break;
    if (e.pending === null && e.piles.hand.some((h) => (h.uid as number) === uid)) {
      const t = trainOf(s)!;
      const open = Array.from({ length: t.flatcars }, (_, k) => k + 1).filter((n) => t.cars[String(n)] === undefined);
      const lays = open.flatMap((n) => act(s, `mech:train:lay:${uid}@${n}`) ?? []);
      const play = act(s, `play:${uid}`);
      if (play !== null && lays.length > 0) {
        ways = { play, lays: [lays[0]!, lays.at(-1)!] };
        break;
      }
    }
    const r = step(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action);
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  if (ways === null) continue;
  // What the player does with it by itself, in that turn.
  let own = s;
  let free: "played" | "coupled" | "held" = "held";
  bot.reset();
  for (let i = 0; i < 60; i++) {
    const a = legalAction(game, own, bot.decide(observe(game, own), publicModel(game, own)).key)!.action;
    if (a.t === "play" && (a.card as number) === uid) free = "played";
    if ((a.t === "endTurn" && (a.payload ?? "").includes(`${uid}@`)) || (a.t === "mech" && a.payload.startsWith(`lay:${uid}@`))) free = "coupled";
    const r = step(game, own, a);
    if (free !== "held" || a.t === "endTurn" || !r.ok) break;
    own = r.state;
  }
  const laden = Object.keys(trainOf(s)?.cars ?? {}).length;
  const [play, front, back, none] = [finish(bot, ways.play, null), finish(bot, ways.lays[0]!, uid), finish(bot, ways.lays[1]!, uid), finish(bot, outOf(s, uid), null)];
  rows.push({ play, front, back, none, laden, free });
  if (!o.quiet) console.log(JSON.stringify({ card: key, tier: Number(o.tier), nth, build, fight: f, turn: enc(s)?.turn, laden, free, play, front, back, none }));
}

const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const ends = rows.map((r) => ({ play: r.play.hp, none: r.none.hp, one: mean([r.front.hp, r.back.hp]), better: Math.max(r.front.hp, r.back.hp) }));
const rides = rows.flatMap((r) => [r.front.gave, r.back.gave]);
const sum = (f: (g: Gave) => number): number => rides.reduce((n, g) => n + f(g), 0);
console.log(`${key}${o.tier === "1" ? "+" : ""}: ${rows.length} fights. Ends with ${mean(ends.map((x) => x.play)).toFixed(1)} health played, ${mean(ends.map((x) => x.one)).toFixed(1)} coupled (${mean(ends.map((x) => x.better)).toFixed(1)} at the better end), ${mean(ends.map((x) => x.none)).toFixed(1)} without it; coupling better in ${ends.filter((x) => x.better > x.play).length}, worse in ${ends.filter((x) => x.better < x.play).length}. By itself the player played it ${rows.filter((r) => r.free === "played").length} times and coupled it ${rows.filter((r) => r.free === "coupled").length}.`);
console.log(`Coupled it stood ${(sum((g) => g.turns) / Math.max(1, rides.length)).toFixed(1)} turns a fight: ${sum((g) => g.moved)} carriages activated as they moved, ${(sum((g) => g.byMoves) / Math.max(1, sum((g) => g.moved))).toFixed(1)} points each; ${sum((g) => g.lines)} Play lines, ${(sum((g) => g.byLines) / Math.max(1, sum((g) => g.lines))).toFixed(1)} each; ${((sum((g) => g.byMoves) + sum((g) => g.byLines)) / Math.max(1, rides.length)).toFixed(1)} a fight.`);
for (const [said, some] of [["two loaded carriages or fewer", rows.filter((r) => r.laden <= 2)], ["three or more", rows.filter((r) => r.laden > 2)]] as const) {
  const lost = (of: (r: (typeof rows)[number]) => End): string => `${some.filter((r) => of(r).hp === 0).length} (${mean(some.map((r) => of(r).hp)).toFixed(1)} health)`;
  console.log(`With ${said}, ${some.length} fights: lost ${lost((r) => r.play)} played, ${lost((r) => r.front)} coupled at the front, ${lost((r) => r.back)} at the back, ${lost((r) => r.none)} without it. By itself coupled ${some.filter((r) => r.free === "coupled").length}.`);
}
