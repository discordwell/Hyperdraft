// The fights of the truth test (truth.test.tsx): fight N of a seed is always the same one. Between them they stand on every
// place, against every boss and each of his ways, on Regular and on Hard, with cards, parts, blessings, debts and Wheels's
// boards as no run would deal them, and they are played by somebody who plays anything.

import type { Game, GameState, LegalAction } from "../../../../../packages/core/src/index.ts";
import { cloneState, dealsOf, gameForRun, legalActions } from "../../../../../packages/core/src/index.ts";
import { game } from "../../../content/index.ts";
import { CARD_KEYS, FIGHTS, FIGHT_KEYS, STARTER, fight } from "../../../content/keys.ts";
import { blessingDef } from "../../../mechanics/debt/blessings.ts";
import { fightOf as daemonCase } from "../../../mechanics/debt/daemons.ts";
import { NO_ROAD } from "../../../mechanics/debt/road.ts";
import type { Kind } from "../../../mechanics/types.ts";
import { BLESSINGS, KINDS } from "../../../mechanics/types.ts";
import { PLANS } from "../../../players/engines.ts";
import { asHis, edit, fightOf, nextFight } from "../../../test/helpers/fight.ts";

type FightKey = Parameters<typeof fight>[0];

/** Numbers by chance, the same again from the same seed. */
type Rand = { readonly n: () => number; readonly upTo: (k: number) => number; readonly pick: <T>(xs: readonly T[]) => T; readonly some: <T>(xs: readonly T[], k: number) => T[]; readonly odds: (p: number) => boolean };
export function randOf(seed: number): Rand {
  let a = (seed * 2654435761) >>> 0;
  const n = (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const upTo = (k: number): number => Math.floor(n() * k);
  const some = <T>(xs: readonly T[], k: number): T[] => {
    const left = [...xs];
    return Array.from({ length: Math.min(k, left.length) }, () => left.splice(upTo(left.length), 1)[0]!);
  };
  return { n, upTo, pick: (xs) => xs[upTo(xs.length)]!, some, odds: (p) => n() < p };
}

/** The cards the pack has got last: a third of the decks hold one of them. */
const NEW = ["lap_of_honour", "any_second_now", "back_to_basics", "from_the_top", "crumple_zone", "one_of_these_days", "on_the_nose", "high_five", "doing_great"];
const PARTS = Object.keys(game.content.relics);
const DEALS = dealsOf(game).map((d) => d.tuning);

export type Board = { readonly name: string; readonly g: Game; readonly state: GameState };

/** What a hunt asks of its fights: all on one of Wheels's boards, decks as a run would have them (`runDeck`), parts she holds in every one of them,
 * or the pack dealt in turn (`inTurn`): over the places there are, once each, every card, part and gift comes up somewhere. */
export type Asked = { readonly board?: string | null; readonly real?: boolean; readonly holds?: readonly string[]; readonly inTurn?: boolean };

/** A deck and parts as a run that found one of the plans has them: most of the starter, most of a plan's cards, a few that only came along. */
function runDeck(r: Rand): { readonly deck: readonly string[]; readonly parts: readonly string[] } {
  const plan = r.pick(Object.values(PLANS));
  return { deck: [...r.some(STARTER, 5 + r.upTo(6)), ...r.some(plan.cards, 5 + r.upTo(5)), ...r.some(CARD_KEYS, r.upTo(5))], parts: [...r.some(plan.parts, 1 + r.upTo(2)), ...r.some(PARTS, r.upTo(4))] };
}

/** Everywhere somebody stands against her: the places, and each god's own fight in each act. */
const HIS: ReadonlyMap<string, { readonly god: Kind; readonly act: 1 | 2 | 3 }> = new Map(KINDS.flatMap((god) => ([1, 2, 3] as const).map((act) => [`daemon-${act}-${god}`, { god, act }] as const)));
const STANDS: readonly string[] = [...FIGHT_KEYS, ...HIS.keys()];
const PLAIN = (key: string): boolean => game.content.cases[fight(key as FightKey)]!.tier === "normal";
/** Whether fight `n` is one of these, by the start of its key. */
export const isAt = (n: number, at: readonly string[]): boolean => at.length === 0 || at.some((k) => STANDS[n % STANDS.length]!.startsWith(k));

/** Fight `n`, as it opens, on one of Wheels's boards now and then and else on the one asked for. */
export function boardOf(n: number, r: Rand, { board = null, real = false, holds = [], inTurn = false }: Asked): Board {
  const key = STANDS[n % STANDS.length]!, his = HIS.get(key), act = his?.act ?? FIGHTS[key as FightKey]!.act;
  const difficulty = (inTurn ? n : Math.floor(n / STANDS.length)) % 2 === 0 ? "hard" : "regular";
  const deal = r.odds(0.12) ? r.pick(DEALS) : board, g = deal === null ? game : gameForRun(game, { tuning: deal });
  const next = <T>(xs: readonly T[], k: number): T[] => Array.from({ length: k }, (_, i) => xs[(n * k + i) % xs.length]!);
  const run = real ? runDeck(r) : inTurn ? { deck: ["ollie", "ollie", "ollie", "ollie", ...next(CARD_KEYS, 9)], parts: next(PARTS, 3) } : null;
  const deck = run?.deck ?? [...r.some(CARD_KEYS, 8 + r.upTo(10)), ...(r.odds(0.35) ? r.some(NEW, 2) : []), ...(r.odds(0.4) ? ["ollie", "ollie"] : [])];
  // Two gifts an act, and nobody leaves an act owing: at his own fight one of them is his.
  const some = inTurn ? next(BLESSINGS, 2) : r.odds(0.7) ? r.some(BLESSINGS, 1 + r.upTo(4)) : [], first = his === undefined ? undefined : BLESSINGS.find((id) => blessingDef(id).god === his.god && !some.includes(id)), gifts = first === undefined ? some : [first, ...some];
  const open = Math.max(his === undefined ? 0 : 1, r.upTo(Math.min(2, gifts.length) + 1)), marked = his === undefined && open > 0 && PLAIN(key) && r.odds(0.7);
  const opens = fightOf(g, his === undefined ? fight(key as FightKey) : daemonCase(his.god, his.act), deck, {
    seed: 1 + r.upTo(1e6),
    difficulty,
    act,
    parts: [...new Set([...holds, ...(run?.parts ?? (r.odds(0.75) ? r.some(PARTS, 1 + r.upTo(6)) : []))])],
    fixed: deck.flatMap((_, i) => (r.odds(0.4) ? [i] : [])),
    hp: r.odds(0.2) ? 8 + r.upTo(25) : r.odds(0.4) ? game.content.economy.maxHp : 60 + r.upTo(40),
    gold: r.pick([0, 40, 99, 300]),
    ...(r.odds(0.5) ? { asks: true as const } : {}),
    debt: (d) => ({
      ...d,
      blessings: gifts.map((id, i) => ({ id, god: blessingDef(id).god, act: 1 + (i % act), debt: i + 1 })),
      owed: gifts.slice(0, open).map((id, i) => ({ id: i + 1, god: blessingDef(id).god, blessing: id, act, from: "stash" as const, road: NO_ROAD, held: i })),
      letGo: gifts.slice(open).map((_, i) => open + i + 1),
      nextId: gifts.length + 1,
    }),
  });
  const state = his !== undefined || marked ? asHis(g, opens) : opens;
  if (r.odds(0.4)) state.run.hp = state.run.maxHp = 400;
  if (deal !== null) state.run = { ...state.run, tuning: deal };
  return { name: `${key} ${difficulty}${deal === null ? "" : ` ${deal}`}`, g, state };
}

/** Everybody who stands against her worn down to some share of his health, so that a fight comes to its later parts. */
export const worn = (g: Game, s: GameState, share: number): GameState =>
  edit(g, s, (es) => {
    for (const e of es.enc.enemies) e.hp = Math.max(1, Math.ceil(e.hp * share));
  });

/** The next fight of the same run, for whatever the last one left her with. */
export const goesOn = (g: Game, s: GameState, n: number): GameState => {
  const key = FIGHT_KEYS[(n * 7 + 3) % FIGHT_KEYS.length]!, on = cloneState(s);
  on.run.hp = Math.max(on.run.hp, 40);
  on.run.act = FIGHTS[key]!.act;
  return nextFight(g, on, fight(key));
};

/** What she does next. */
export function moveOf(g: Game, s: GameState, r: Rand, plays: number): LegalAction | null {
  const legal = legalActions(g, s);
  if (legal.length === 0) return null;
  const cards = legal.filter((l) => l.action.t === "play"), ends = legal.filter((l) => l.action.t === "endTurn"), others = legal.filter((l) => l.action.t !== "play" && l.action.t !== "endTurn");
  if (ends.length === 0 || (others.length > 0 && r.odds(0.5))) return r.pick(others.length > 0 ? others : legal);
  if (cards.length > 0 && plays < 14 && r.odds(0.78)) return r.pick(cards);
  const ride = ends.find((l) => l.key === ("endTurn:ride" as string)), lands = ends.filter((l) => l !== ride);
  return ride !== undefined && (lands.length === 0 || r.odds(0.42)) ? ride : r.pick(lands.length > 0 ? lands : ends);
}
