// What a foe does to a player who only waits: a train of Block carriages, every Block card played or laid and no attack
// ever, against each fight given. Prints, every few turns, Daisy's health, the Block she had as the foes moved and what
// they hit for; so a fight that can be sat out for ever shows as one that never ends.
//
//   node games/last-train/players/waiting.ts [--fights a1_inspector,a1_hangman,a2_town] [--turns 60] [--every 4] [--seeds 3] [--regular]
//
// The deck is what a player drawn to Block holds in Act 2: five Braces, two Cowcatchers and two upgraded, an Armour Plate,
// a Hot Box and three Headbutts he keeps in his hand, on five carriages.

import { parseArgs } from "node:util";
import type { Difficulty, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { flat } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { card, fight } from "../content/keys.ts";
import { payloadOf } from "../mechanics/train/payload.ts";
import { fightStart, kindOf, trainOf } from "./record.ts";

const DECK: readonly string[] = ["brace", "brace", "brace", "brace", "brace", "cowcatcher", "cowcatcher", "cowcatcher+", "cowcatcher+", "armour_plate", "hot_box", "headbutt", "headbutt", "headbutt"];
const LAYS: readonly string[] = ["cowcatcher", "armour_plate", "brace"];
const PLAYS: readonly string[] = ["cowcatcher", "armour_plate", "hot_box", "brace"];

/** His next action: a Block carriage laid where one is free, as he ends his turn; before that every Block card his energy pays for beside it. */
function next(s: GameState): string {
  const obs = observe(game, s);
  if (obs.screen.view !== "encounter" || obs.screen.pending !== null) return obs.legal[0]!.key;
  const t = trainOf(s)!;
  const free = Array.from({ length: t.flatcars }, (_, i) => i + 1).filter((f) => t.cars[String(f)] === undefined);
  const hand = obs.screen.hand.map((h) => ({ uid: h.uid as number, key: kindOf(s.run, h.uid as number) }));
  const laid = LAYS.flatMap((k) => hand.filter((h) => h.key === k)).slice(0, Math.min(free.length, 2));
  const end = (n: number): string | null => legalAction(game, s, `endTurn:${payloadOf({ lays: laid.slice(0, n).map((h, i) => ({ card: h.uid, flatcar: free[i]! })), lever: "end" })}`)?.key ?? null;
  const spare = obs.screen.energy - laid.length;
  const play = PLAYS.flatMap((k) => hand.filter((h) => h.key === k && !laid.includes(h))).find(() => spare >= 1);
  const played = play === undefined ? undefined : obs.legal.find((l) => l.action.t === "play" && (l.action.card as number) === play.uid);
  return played?.key ?? end(laid.length) ?? end(1) ?? obs.legal.find((l) => l.key === "endTurn:")!.key;
}

/** One turn he waited: Daisy's health after it, and each hit the foes made on her or on a carriage. */
export type Waited = { readonly turn: number; readonly hp: number; readonly hits: readonly number[] };

/** The turns he waits in one fight, on five carriages at full health: to his fall, or as many as `turns`. */
export function waitOut(key: FightKey, o: { readonly seed: number; readonly turns: number; readonly difficulty: Difficulty }): readonly Waited[] {
  let s = fightStart(game, { caseId: fight(key), deck: DECK.map((k) => ({ card: card(k.replace("+", "") as CardKey), tier: k.endsWith("+") ? 1 : 0 })), hp: 80, maxHp: 80, flatcars: 5, seed: o.seed, difficulty: o.difficulty });
  const out: Waited[] = [];
  while (s.screen.screen === "encounter" && out.length < o.turns) {
    const turn = s.screen.enc.turn;
    const r = step(game, s, legalAction(game, s, next(s))!.action, { events: true });
    if (!r.ok) throw new Error(`${key}: a legal action was refused: ${r.rejected.reason}`);
    s = r.state;
    const over = s.screen.screen !== "encounter";
    if (!over && s.screen.screen === "encounter" && s.screen.enc.turn === turn) continue;
    const hits = flat(r.events).filter((e): e is Extract<GameEvent, { e: "hit" }> => e.e === "hit" && e.target.unit === "player").map((e) => e.amount);
    out.push({ turn, hp: over ? 0 : s.run.hp, hits });
  }
  return out;
}

if (import.meta.main) {
  const { values: o } = parseArgs({ options: { fights: { type: "string", default: "a1_inspector,a1_hangman,a2_town" }, turns: { type: "string", default: "60" }, every: { type: "string", default: "4" }, seeds: { type: "string", default: "3" }, regular: { type: "boolean", default: false } } });
  for (const key of o.fights.split(",") as FightKey[])
    for (let seed = 1; seed <= Number(o.seeds); seed++) {
      const turns = waitOut(key, { seed, turns: Number(o.turns), difficulty: o.regular ? "regular" : "hard" });
      const told = turns.filter((t, i) => t.turn % Number(o.every) === 0 || i === turns.length - 1);
      console.log(`${key} seed ${seed}: ${told.map((t) => `${t.turn}: ${t.hp} health, hit ${t.hits.join("+") || "-"}`).join(" | ")}`);
    }
}
