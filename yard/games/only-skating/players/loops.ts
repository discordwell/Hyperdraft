// How long a line can go on and what it still adds: a deck's own turn played on for as many cards as it will go, the
// cheapest way round found by looking ahead, and everything she has gained counted at each lap. A lap is once through the
// cards that come round.
//
//   node games/only-skating/players/loops.ts                          every card, five at a time, in a deck that goes round
//   node games/only-skating/players/loops.ts --deck scout,scout,mixtape,mixtape,kickflip+ [--parts twin_tail] [--plays 300]
//   node games/only-skating/players/loops.ts --pairs                  every five fixed with every five Styles and every five parts
//
// Held by test/stale.test.ts: past its fourth lap no line adds anything.

import type { CardUid, EncSim, Game, GameState } from "../../../packages/core/src/index.ts";
import { caseDef, caseId, cardId, cloneState, contentHash, createLog, encSim, initialRun, legalActions, relicId, seed, startEncounter, step, SCHEMA } from "../../../packages/core/src/index.ts";
import { game as pack } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, PART_KEYS } from "../content/keys.ts";
import { POOL } from "../mechanics/line/cards.ts";
import { LINE } from "../mechanics/types.ts";
import type { LineState } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { timesNow } from "../mechanics/line/landing.ts";
import { timesOf } from "../mechanics/line/bar.ts";

const TALL = 1e9;
/** The game with its limit of thirty cards a turn lifted (`playsPerTurn`): that a turn ends is one thing, that it adds nothing more is another, and a line she rides on goes over many turns. */
const ENDLESS: Game = { ...pack, content: { ...pack.content, economy: { ...pack.content.economy, playsPerTurn: { limit: 1e6, shownFrom: 1e6 } } } };
const read = (game: Game, state: GameState): EncSim => encSim({ game, state, log: createLog(false) });
const lineOf = (es: EncSim): LineState => es.enc.mech![LINE] as unknown as LineState;

/** All she has to show for the line so far, a count each: a loop that adds makes one of them bigger. Energy and cards drawn are what it runs on, and are none of them. */
export const GAINS = ["points", "bar", "times", "block", "grip", "health", "coin", "dealt", "asleep", "owed", "deck"] as const;
export type Gains = Readonly<Record<(typeof GAINS)[number], number>>;
export function gainsOf(es: EncSim): Gains {
  const s = lineOf(es);
  return {
    points: s.trickPoints + s.plainPoints,
    bar: KINDS.reduce((n, k) => n + s.bar[k], 0),
    times: timesOf(timesNow(es, s)),
    block: es.enc.player.block,
    grip: s.grip,
    health: es.run.hp,
    coin: es.run.gold,
    dealt: es.enc.enemies.reduce((n, e) => n + TALL - e.hp, 0),
    asleep: s.flinch.length,
    owed: s.next.draw + s.next.energy,
    deck: Object.values(s.notches).reduce((n, x) => n + x, 0) + Object.keys(es.run.deck).length,
  };
}

/** A fight to go round in: one foe nothing fells, the whole deck in hand and drawn from, energy for a hand. `name+` is a card fixed. */
export function loopFight(deck: readonly string[], parts: readonly string[] = [], game: Game = ENDLESS, energy = 6): GameState {
  const run = initialRun(game, { seed: seed(1), difficulty: "regular", forced: {}, deck: deck.map((k) => ({ card: cardId(k.replace("+", "")), upgraded: k.endsWith("+"), tier: k.endsWith("+") ? 1 : 0 })), hp: 70, gold: 200, relics: parts.map((k) => relicId(k)), flags: [] });
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const plain = Object.keys(game.content.cases).find((k) => caseDef(game.content, caseId(k)).tier === "normal" && caseDef(game.content, caseId(k)).act === 1)!;
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(plain), soured: false, street: null });
  const es = read(game, state);
  es.enc.enemies.splice(1);
  Object.assign(es.enc.enemies[0]!, { hp: TALL, maxHp: TALL });
  const { piles } = es.enc;
  const rest = [...piles.window.splice(0), ...piles.unseen.splice(0), ...piles.discard.splice(0)];
  for (const uid of rest) piles.hand.length < 10 ? piles.hand.push({ uid, paired: false }) : piles.unseen.push(uid);
  es.enc.player.energy = energy;
  return state;
}

/** A turn gone on with: the gains before each play, the cards in the order they were played, and whether it was still going at the last. */
export type Turn = { readonly gains: readonly Gains[]; readonly played: readonly string[]; readonly on: boolean; readonly state: GameState };

/** The turn played on for `plays` cards. Of what can be played now, the card played least often comes first, so that everything that can come round does; a way that ends is gone back on, as long as `tries` last. */
export function goOn(start: GameState, plays: number, tries = plays * 4, game: Game = ENDLESS): Turn {
  type At = { readonly state: GameState; readonly keys: string[] };
  const often = new Map<number, number>();
  const keysOf = (state: GameState): string[] => {
    const es = read(game, state);
    const costs = (uid: number): number => (POOL[es.run.deck[uid as CardUid]!.card as string as CardKey] === undefined ? 9 : 0);
    // What draws or gives comes before what only takes, where they have been played as often.
    const feeds = (uid: number): number => {
      const c = POOL[es.run.deck[uid as CardUid]!.card as string as CardKey];
      const t = es.run.deck[uid as CardUid]!.tier > 0 ? 1 : 0;
      return c === undefined ? 0 : (c.draw?.[t] ?? 0) + (c.energy?.[t] ?? 0);
    };
    const uidOf = (k: string): number => Number(/^play:(\d+)/.exec(k)?.[1] ?? -1);
    const all = legalActions(game, state).map((l) => l.key as string);
    const answers = all.filter((k) => !k.startsWith("play:") && !k.startsWith("endTurn"));
    if (es.enc.pending !== null) return answers.slice(0, 1).reverse();
    return all.filter((k) => k.startsWith("play:")).sort((a, b) => (often.get(uidOf(a)) ?? 0) - (often.get(uidOf(b)) ?? 0) || feeds(uidOf(b)) - feeds(uidOf(a)) || costs(uidOf(a)) - costs(uidOf(b)) || uidOf(a) - uidOf(b)).reverse();
  };
  const path: (At & { readonly name: string | null; readonly uid: number })[] = [{ state: start, keys: keysOf(start), name: null, uid: -1 }];
  let best = [...path];
  for (let left = tries; left > 0 && path.length > 0; ) {
    const here = path.at(-1)!;
    const key = here.keys.pop();
    if (key === undefined) {
      const gone = path.pop()!;
      if (gone.uid >= 0) often.set(gone.uid, (often.get(gone.uid) ?? 1) - 1);
      continue;
    }
    left -= 1;
    const action = legalActions(game, here.state).find((l) => l.key === key)!.action;
    const r = step(game, cloneState(here.state), action, { events: false });
    if (!r.ok || r.state.screen.screen !== "encounter" || r.state.screen.enc.outcome !== null || r.state.run.hp <= 0) continue;
    const uid = action.t === "play" ? (action.card as number) : -1;
    if (uid >= 0) often.set(uid, (often.get(uid) ?? 0) + 1);
    path.push({ state: r.state, keys: keysOf(r.state), name: uid < 0 ? null : (here.state.run.deck[uid as CardUid]?.card as string), uid });
    if (path.length > best.length) best = [...path];
    if (path.filter((p) => p.name !== null).length >= plays) break;
  }
  const names = best.flatMap((p) => (p.name === null ? [] : [p.name]));
  return { gains: best.map((p) => gainsOf(read(game, p.state))), played: names, on: names.length >= plays, state: best.at(-1)!.state };
}

/** What a turn that goes on for ever adds at each lap: the gains at its end less those at its start, and `round`, the cards in a lap. */
export function lapsOf(turn: Turn, round: number): readonly Gains[] {
  const laps = Math.floor((turn.gains.length - 1) / round);
  return Array.from({ length: laps }, (_, i) => {
    const [a, b] = [turn.gains[i * round]!, turn.gains[(i + 1) * round]!];
    return Object.fromEntries(GAINS.map((g) => [g, b[g] - a[g]])) as Gains;
  });
}

/** What a turn still adds past its fourth lap, by its sixth: each count that goes past the most it ever was, by how much. One that comes and goes (a multiplier that counts her hand) is none, and neither is one she pays for in health at each lap: her health ends it. */
export function addsPast(turn: Turn, round: number): Partial<Gains> {
  if (turn.gains.length <= 6 * round || turn.gains[6 * round]!.health < turn.gains[5 * round]!.health) return {};
  const most = (g: keyof Gains, laps: number): number => Math.max(...turn.gains.slice(0, laps * round + 1).map((x) => x[g]));
  return Object.fromEntries(GAINS.map((g) => [g, most(g, 6) - most(g, 5)] as const).filter(([, n]) => n > 1e-9)) as Partial<Gains>;
}

/** The Styles, and the parts that do something in a fight. */
export const STYLES: readonly CardKey[] = CARD_KEYS.filter((k) => POOL[k].style === true && POOL[k].rarity !== "special");
const CARDS: readonly CardKey[] = CARD_KEYS.filter((k) => POOL[k].style !== true && POOL[k].rarity !== "special" && k !== "scout");

/** One loop asked: these cards and the engine that keeps them coming, with these parts. */
export type Asked = { readonly cards: readonly string[]; readonly parts: readonly string[] };
/** What a deck of these still adds past its fourth lap, with energy for all of it: seven laps, and not the last, where a card that ends the turn stands. */
export function ask({ cards, parts }: Asked): { readonly on: boolean; readonly adds: Partial<Gains>; readonly turn: Turn } {
  const deck = [...Array.from({ length: cards.length + 1 }, () => "scout"), ...cards];
  const turn = goOn(loopFight(deck, parts, ENDLESS, 1000), deck.length * 7);
  return { on: turn.on, adds: addsPast(turn, deck.length), turn };
}

const fives = <T,>(all: readonly T[]): readonly (readonly T[])[] => Array.from({ length: Math.ceil(all.length / 5) }, (_, i) => all.slice(i * 5, i * 5 + 5));

/** Every card, as it is and fixed, five in a deck; then (`pairs`) every five fixed with every five Styles and every five parts. */
export function everyLoop(pairs: boolean): readonly Asked[] {
  const fixed = fives(CARDS.map((c) => `${c}+`));
  if (!pairs) return [...fives(CARDS), ...fixed].map((five) => ({ cards: five, parts: [] }));
  return [...fives(STYLES.map((c) => `${c}+`)).flatMap((styles) => fixed.map((five) => ({ cards: [...five, ...styles], parts: [] }))), ...fives(PART_KEYS).flatMap((parts) => fixed.map((five) => ({ cards: five, parts })))];
}

/** The same asked again without the card that ended it, until it goes on or has none left; and those cards. */
export function askAll(a: Asked): { readonly adds: Partial<Gains>; readonly asked: Asked; readonly ends: readonly string[] } {
  const r = ask(a);
  const last = r.turn.played.at(-1);
  if (r.on || a.cards.length <= 1) return { adds: r.on ? r.adds : {}, asked: a, ends: r.on ? [] : a.cards };
  const out = a.cards.find((c) => c.replace("+", "") === last) ?? a.cards[0]!;
  const rest = askAll({ ...a, cards: a.cards.filter((c) => c !== out) });
  return { ...rest, ends: [out, ...rest.ends] };
}

const flag = (name: string): string | null => (process.argv.includes(`--${name}`) ? (process.argv[process.argv.indexOf(`--${name}`) + 1] ?? "") : null);
if (process.argv[1]?.endsWith("loops.ts") === true) {
  const say = (g: Partial<Gains>): string => Object.entries(g).filter(([, n]) => n !== 0).map(([k, n]) => `${k} ${n > 0 ? "+" : ""}${Number(n.toFixed(2))}`).join(", ") || "nothing";
  const deck = flag("deck")?.split(",");
  if (deck !== undefined && deck !== null) {
    const turn = goOn(loopFight(deck, flag("parts")?.split(",") ?? []), Number(flag("plays") ?? 200));
    console.log(`${turn.played.length} cards${turn.on ? ", and on" : ", and no more"}: ${turn.played.slice(0, 24).join(" ")}`);
    const laps = lapsOf(turn, deck.length);
    for (const i of [0, 1, 2, 3, 4, 9, laps.length - 1]) if (laps[i] !== undefined) console.log(`lap ${i + 1}: ${say(laps[i]!)}`);
  } else {
    const [i, of] = (flag("part") ?? "0/1").split("/").map(Number) as [number, number];
    const ends = new Set<string>();
    let bad = 0;
    const all = everyLoop(process.argv.includes("--pairs")).filter((_, k) => k % of === i);
    for (const a of all) {
      const r = askAll(a);
      for (const c of r.ends) ends.add(c);
      if (Object.keys(r.adds).length > 0) bad += 1, console.log(`ADDS ${r.asked.cards.join(" ")} ${r.asked.parts.join(" ")}: ${say(r.adds)}`);
    }
    console.log(`${all.length} asked, ${bad} still add past the fourth lap; these end a line: ${[...ends].join(" ")}`);
  }
}
