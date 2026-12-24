// What each card is worth to a deck, read from fights: decks drawn at random as a run could hold them at a point of an act,
// each played once against one of the act's fights by the quick searching player. One row a fight goes to --out (the deck,
// the carriages, the fittings, how it ended, what was laid); fit-prices.ts fits a price for each card to the rows, which
// content/prices.ts holds.
//
//   node games/last-train/players/card-prices.ts --act 1|2|3 [--from 0] [--fights 2000] [--threads 7] [--out rows.jsonl]
//        [--with 'cards.ram.mech.train.coupled.0=[...]'] [--holds friction+]
//
// --holds: every deck leans to a build that has this card and holds it as its last pick, so the same fights played with
// and without a --with tell what the change is worth where the card is wanted.
//
// - A deck is the starter's, and picks at a fight's odds of rarity: half of the decks take what comes, the others lean to one
//   or two builds as somebody does who has made up her mind, so a card is seen beside its own kind and without it.
// - The picks, carriages, fittings and upgraded cards are an act's: what a run holds in the middle of it, more or less.

import { appendFileSync } from "node:fs";
import { cpus } from "node:os";
import { parseArgs } from "node:util";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Json } from "../../../packages/core/src/index.ts";
import { makeBot, mix, mixString, unit } from "../../../packages/sim/src/index.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { FITTINGS } from "../content/fittings.ts";
import type { ActNo, CardKey, FightKey } from "../content/keys.ts";
import { BERTH, CARD_KEYS, DEALT_FIGHTS, FIGHTS, FITTING_KEYS, card, fight, fitting } from "../content/keys.ts";
import { EAR_TAG } from "../content/words.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { applySets, loadPack } from "./forks.ts";
import { fightStart, foesShare, playFight } from "./record.ts";

const HP = 72;
/** What a run holds in the middle of an act: the fewest and most picks, starters gone (so what a starter is worth is read too), carriages, fittings of a stop's three rarities and of a boss's, and the share of its picks upgraded. */
const AT: Readonly<Record<ActNo, { readonly picks: readonly [number, number]; readonly gone: readonly [number, number]; readonly cars: readonly [number, number]; readonly found: readonly [number, number]; readonly boss: number; readonly better: number }>> = {
  1: { picks: [2, 7], gone: [0, 3], cars: [4, 5], found: [0, 2], boss: 0, better: 0.15 },
  2: { picks: [6, 12], gone: [0, 3], cars: [5, 6], found: [1, 3], boss: 1, better: 0.3 },
  3: { picks: [11, 18], gone: [0, 4], cars: [6, 8], found: [2, 5], boss: 2, better: 0.45 },
};
const ODDS = { starter: 0, common: 0.55, uncommon: 0.35, rare: 0.1 } as const;
const PICKED = CARD_KEYS.filter((k) => KINDS[k].rarity !== "starter");
/** A boss's fittings, but the one that waits for a choice between fights. */
const ANY_BOSS = FITTING_KEYS.filter((f) => FITTINGS[f].rarity === "boss" && f !== BERTH);

const { values: o } = parseArgs({
  args: isMainThread ? process.argv.slice(2) : (workerData as { argv: string[] }).argv,
  options: { act: { type: "string", default: "1" }, from: { type: "string", default: "0" }, fights: { type: "string", default: "500" }, threads: { type: "string", default: String(Math.max(1, cpus().length - 1)) }, out: { type: "string" }, with: { type: "string", multiple: true, default: [] }, holds: { type: "string" } },
});
const act = Number(o.act) as ActNo;

/** The nth deck, its train and its fight. */
function drawn(nth: number) {
  let n = 0;
  const roll = (): number => unit(mix(mixString(`price ${act} ${n++}`), nth));
  const between = ([lo, hi]: readonly [number, number]): number => lo + Math.floor(roll() * (hi - lo + 1));
  const some = <T>(xs: readonly T[]): T => xs[Math.floor(roll() * xs.length)]!;
  const at = AT[act];
  const wants = o.holds === undefined ? [] : DECK_KINDS.filter((k) => k.cards.some((c) => (c as string) === o.holds!.replace("+", "")));
  const kinds = wants.length > 0 ? [some(wants)] : [[], [some(DECK_KINDS)], [some(DECK_KINDS), some(DECK_KINDS)], []][Math.floor(roll() * 4)]!;
  const its = new Set(kinds.flatMap((k) => k.cards.map((c) => c as string as CardKey)));
  const pick = (): string => {
    const from = its.size > 0 && roll() < 0.65 ? PICKED.filter((k) => its.has(k)) : PICKED;
    const r = roll();
    const rarity = r < ODDS.common ? "common" : r < ODDS.common + ODDS.uncommon ? "uncommon" : "rare";
    const of = from.filter((k) => KINDS[k].rarity === rarity);
    return `${some(of.length > 0 ? of : from)}${roll() < at.better ? "+" : ""}`;
  };
  const starters = ["headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace", "headbutt", "brace"].slice(between(at.gone));
  const picks = Array.from({ length: between(at.picks) }, pick);
  const deck = [...starters, ...(o.holds === undefined ? picks : [...picks.slice(0, -1), o.holds])];
  const found = FITTING_KEYS.filter((f) => FITTINGS[f].rarity !== "boss").sort((a, b) => unit(mix(mixString(a), nth)) - unit(mix(mixString(b), nth))).slice(0, between(at.found));
  const boss = [...ANY_BOSS].sort((a, b) => unit(mix(mixString(a), nth)) - unit(mix(mixString(b), nth))).slice(0, at.boss);
  // The hard fights and the boss twice as often as they are met: they are where a deck is found wanting.
  const met = DEALT_FIGHTS.filter((k) => FIGHTS[k].act === act).flatMap((k): FightKey[] => (FIGHTS[k].tier === "normal" ? [k] : FIGHTS[k].tier === "boss" ? [k, k, k] : [k, k]));
  return { deck, cars: between(at.cars), fittings: [...found, ...boss], fight: some(met) };
}

async function start(): Promise<(nth: number) => object> {
  const sets = Object.fromEntries(o.with.map((w): [string, Json] => [w.slice(0, w.indexOf("=")), JSON.parse(w.slice(w.indexOf("=") + 1)) as Json]));
  const game = applySets(await loadPack(), sets, "--with");
  const bot = makeBot(game, { bot: "t2", t2: { beam: 5, maxNodes: 30, chanceSamples: 1, maxSteps: 800 } });
  return (nth) => {
    const d = drawn(nth);
    const from = fightStart(game, {
      caseId: fight(d.fight), deck: [...d.deck.map((k) => ({ card: card(k.replace("+", "") as CardKey), tier: k.endsWith("+") ? 1 : 0 })), { card: EAR_TAG.id, tier: 0 }],
      hp: HP, maxHp: 80, flatcars: d.cars, relics: d.fittings.map(fitting), seed: mix(mixString(d.fight), nth) >>> 0, difficulty: "hard",
    });
    const { record: r, end } = playFight({ game, bot }, from, { tag: "price", deck: "drawn", player: "quick", seed: nth }, { probe: false, cap: 25 });
    return { act, nth, ...d, won: r.won, left: Math.max(0, r.hpEnd), share: r.won ? 0 : foesShare(end), turns: r.turns.length, laid: r.turns.flatMap((t) => t.laid) };
  };
}

if (isMainThread) {
  let at = Number(o.from);
  const end = at + Number(o.fights);
  const t0 = performance.now();
  let won = 0;
  await Promise.all(Array.from({ length: Number(o.threads) }, () => new Promise<void>((done, fail) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { argv: process.argv.slice(2) } });
    w.on("message", (r: { readonly won: boolean } | "ready") => {
      if (r !== "ready") {
        won += r.won ? 1 : 0;
        if (o.out === undefined) console.log(JSON.stringify(r));
        else appendFileSync(o.out, `${JSON.stringify(r)}\n`);
      }
      w.postMessage(at < end ? at++ : null);
    });
    w.on("error", fail);
    w.on("exit", () => done());
  })));
  console.error(`act ${act}: ${o.fights} fights, ${won} won, ${Math.round((performance.now() - t0) / 1000)} s`);
} else {
  const one = await start();
  parentPort!.on("message", (nth: number | null) => {
    if (nth === null) parentPort!.close();
    else parentPort!.postMessage(one(nth));
  });
  parentPort!.postMessage("ready");
}
