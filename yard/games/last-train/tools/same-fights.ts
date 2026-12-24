// The same fights, before and after a change to the engine that should change no fight.
//
//   node games/last-train/tools/same-fights.ts record <file> [fights each] [card,card,... left out]
//   node games/last-train/tools/same-fights.ts check <file>
//
// `record` plays every fight of the pack on fixed seeds, each with a deck, fittings and a train length drawn from the
// seed, by a player that takes a legal action at random (its lays and the lever among them), and writes what it played
// with, the keys it pressed and what the fight was after each. `check` presses the same keys on the code as it now
// stands, says the first place a fight differs, and ends with 1 if any does. What is compared is what a player could tell
// apart: health, Block, energy, every pile in its order, each foe, and the train. A card the change is meant to change is
// left out of the decks as the record is made; one added since changes nothing here.

import { readFileSync, writeFileSync } from "node:fs";
import type { GameState } from "../../../packages/core/src/index.ts";
import { SCHEMA, contentHash, createLog, encSim, initialRun, legalAction, legalActions, payloadsOf, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey, FightKey, FittingKey } from "../content/keys.ts";
import { BERTH, CARD_KEYS, FIGHT_KEYS, FITTING_KEYS, STARTER_KEYS, card, fight, fitting } from "../content/keys.ts";

type Setup = { readonly fight: FightKey; readonly seed: number; readonly hard: boolean; readonly deck: readonly (readonly [CardKey, 0 | 1])[]; readonly fittings: readonly FittingKey[]; readonly flatcars: number };
type Fight = Setup & { readonly keys: string[]; readonly was: string[] };

/** A small seeded roll (mulberry32): the tool's own, so no change to the game's dice changes what is pressed. */
function dice(n: number): (k: number) => number {
  let a = n >>> 0;
  return (k) => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) % k;
  };
}

/** What a fight is played with on its seed: twelve to twenty cards, up to four fittings that ask for no choice, four to eight carriages. */
function setup(f: FightKey, n: number, hard: boolean, without: readonly string[]): Setup {
  const roll = dice(n * 7919 + 17);
  // In the order of their names, so a row moved to another file changes no deck.
  const others = CARD_KEYS.filter((k) => !(STARTER_KEYS as readonly string[]).includes(k) && !without.includes(k)).sort();
  const kinds: CardKey[] = [...STARTER_KEYS, ...STARTER_KEYS, ...Array.from({ length: 8 + roll(9) }, () => others[roll(others.length)]!)];
  const free = FITTING_KEYS.filter((k) => k !== BERTH).sort();
  const fittings = [...new Set(Array.from({ length: roll(5) }, () => free[roll(free.length)]!))];
  return { fight: f, seed: n, hard, deck: kinds.map((k) => [k, roll(3) === 0 ? 1 : 0] as const), fittings, flatcars: 4 + roll(5) };
}

/** The fight as it opens, with health to last. */
function start(x: Setup): GameState {
  const run = initialRun(game, { seed: seed(x.seed), difficulty: x.hard ? "hard" : "regular", forced: {}, deck: x.deck.map(([k, tier]) => ({ card: card(k), upgraded: tier > 0, tier })), hp: game.content.economy.maxHp, gold: game.content.economy.startGold, relics: x.fittings.map((k) => relicId(fitting(k))), flags: [] });
  run.hp = run.maxHp = 240;
  run.mech = { ...run.mech, train: { ...(run.mech!["train"] as object), flatcars: x.flatcars } as never };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight(x.fight), soured: false, street: null });
  return state;
}

/** An end of the turn at random: some of the hand laid on empty carriages, and a notch of the lever; the plain end where the train refuses it. */
function ending(s: GameState, roll: (k: number) => number): string {
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const es = encSim({ game, state: s, log: createLog(false) });
  const train = es.enc.mech!["train"] as { flatcars: number; cars: Record<string, number> };
  const empty = Array.from({ length: train.flatcars }, (_, i) => i + 1).filter((f) => train.cars[String(f)] === undefined);
  const lays: string[] = [];
  for (const h of es.enc.piles.hand) if (empty.length > 0 && roll(2) === 0) lays.push(`${h.uid}@${empty.splice(roll(empty.length), 1)[0]}`);
  lays.sort((a, b) => Number(a.split("@")[1]) - Number(b.split("@")[1]));
  for (let n = lays.length; n >= 0; n--)
    for (const lever of [["", ":hb", ":wo"][roll(3)]!, ""]) {
      const p = `${lays.slice(0, n).join(",")}${lever}`;
      if (payloadsOf(game).problem(es, p) === null) return `endTurn:${p}`;
    }
  return "endTurn:";
}

/** What a player could tell apart. */
function seen(s: GameState): string {
  const { run } = s;
  if (s.screen.screen !== "encounter") return JSON.stringify({ screen: s.screen.screen, hp: run.hp, gold: run.gold });
  const { enc } = s.screen;
  const t = enc.mech!["train"] as unknown as Record<string, any>;
  const sorted = (r: Readonly<Record<string, number>>) => Object.fromEntries(Object.entries(r).filter(([, n]) => n !== 0).sort(([a], [b]) => Number(a) - Number(b) || a.localeCompare(b)));
  return JSON.stringify({
    turn: enc.turn,
    outcome: enc.outcome,
    hp: run.hp,
    gold: run.gold,
    player: [enc.player.block, enc.player.energy, sorted(enc.player.statuses)],
    foes: enc.enemies.map((e) => [e.uid, e.enemy, e.hp, e.block, sorted(e.statuses), e.intent?.action ?? null]),
    hand: enc.piles.hand.map((h) => h.uid),
    draw: [...enc.piles.window, ...enc.piles.unseen],
    discard: enc.piles.discard,
    out: [...enc.piles.exhausted].sort((a, b) => a - b),
    cards: Object.keys(run.deck).length,
    train: [t["flatcars"], sorted(t["cars"]), t["heat"], t["drag"], sorted(t["boarders"]), t["hook"], t["aim"], sorted(t["alight"]), sorted(t["cows"]), t["cab"], t["next"].draw, t["next"].energy, t["built"], sorted(t["lastRun"]), sorted(t["run"].heatBy)],
    ash: enc.mech!["ash"],
  });
}

function record(x: Setup): Fight {
  const roll = dice(x.seed * 104729 + 5);
  let s = start(x);
  const out: Fight = { ...x, keys: [], was: [seen(s)] };
  while (s.screen.screen === "encounter" && out.keys.length < 160) {
    const legal = legalActions(game, s).filter((l) => l.action.t !== "endTurn");
    const key: string = legal.length > 0 && roll(5) > 0 ? legal[roll(legal.length)]!.key : s.screen.enc.pending === null ? ending(s, roll) : legal[0]!.key;
    s = press(s, key);
    out.keys.push(key);
    out.was.push(seen(s));
  }
  return out;
}

function press(s: GameState, key: string): GameState {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal now`);
  const r = step(game, s, l.action, { events: false });
  if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
  return r.state;
}

/** Where a fight played again first differs, or null. */
function differs(f: Fight): string | null {
  let s = start(f);
  for (let i = 0; i <= f.keys.length; i++) {
    const now = seen(s);
    if (now !== f.was[i]) return `${f.fight} on ${f.seed}${f.hard ? ", hard" : ""}, after ${i === 0 ? "its start" : `${f.keys[i - 1]} (press ${i})`}\n  was ${f.was[i]}\n  now ${now}`;
    if (i === f.keys.length) return null;
    try {
      s = press(s, f.keys[i]!);
    } catch (e) {
      return `${f.fight} on ${f.seed}${f.hard ? ", hard" : ""}, press ${i + 1}: ${(e as Error).message}`;
    }
  }
  return null;
}

const [what, file, each, without] = process.argv.slice(2);
if (file === undefined || (what !== "record" && what !== "check")) {
  console.error("usage: same-fights.ts record <file> [fights each] [card,card,... left out] | check <file>");
  process.exit(2);
}
if (what === "record") {
  const fights = FIGHT_KEYS.flatMap((f, i) => Array.from({ length: Number(each ?? 12) }, (_, k) => record(setup(f, 1000 * (i + 1) + k, k % 2 === 1, without?.split(",") ?? []))));
  writeFileSync(file, JSON.stringify(fights));
  console.log(`${fights.length} fights, ${fights.reduce((n, f) => n + f.keys.length, 0)} presses`);
} else {
  const fights = JSON.parse(readFileSync(file, "utf8")) as Fight[];
  const off = fights.flatMap((f) => differs(f) ?? []);
  console.log(off.length === 0 ? `${fights.length} fights are the same` : `${off.length} of ${fights.length} fights differ; the first:\n${off[0]}`);
  process.exit(off.length === 0 ? 0 : 1);
}
