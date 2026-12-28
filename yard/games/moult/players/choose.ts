// What the players choose between fights: the way on, the card, the relic, the shop, the fire. Two of them. The one that
// knows goes by what things have been measured to be worth (measured.ts) in the deck it holds, and by a way when it is
// given one. The blind one takes what shines.

import type { CardDef, CardId, Game, GameState, Observation } from "../../../packages/core/src/index.ts";
import { dearIn } from "../mechanics/shells.ts";
import { CARDS, IN_SHELL, RELICS, WAYS } from "./measured.ts";
import type { Way } from "./measured.ts";
import { cardRates } from "./worth.ts";

type Legal = Observation["legal"][number];
type Run = Observation["run"];
type Held = { readonly card: string; readonly upgraded: boolean; readonly uid?: number };

/** How a run is played between its fights. `bold`: how much more, or less, a hard fight is worth to it than the going rate. */
export type Taste = { readonly way: Way | null; readonly bold: number; readonly never?: ReadonlySet<string>; readonly always?: ReadonlySet<string> };
export const PLAIN: Taste = { way: null, bold: 1 };

// ---- what a card is worth in a deck ---------------------------------------------------------------------------------

/** By its face alone, in health a fight: the start of a measure, for a card nobody has measured yet. */
export function byFace(def: CardDef, up: boolean): number {
  if (def.type === "junk") return -6;
  const r = cardRates(def, up);
  const does = r.d + 1.6 * r.h + 0.9 * r.b + 5.5 * r.e;
  const worth = def.type === "habit" ? 2.6 * does - 4.2 * r.cost : does - 4.2 * r.cost;
  return Math.max(-3, Math.min(9, (worth - 4) * 0.35)) + (def.rarity === "rare" ? 0.8 : def.rarity === "uncommon" ? 0.3 : 0);
}

/** How much each way is what this deck does, 0 to 1. */
export function waysOf(deck: readonly Held[]): Readonly<Record<Way, number>> {
  const out = {} as Record<Way, number>;
  for (const way of Object.keys(WAYS) as Way[]) {
    let n = 0;
    for (const c of deck) n += WAYS[way][c.card] ?? 0;
    out[way] = Math.min(1, n / 5);
  }
  return out;
}

export function cardIn(game: Game, deck: readonly Held[], card: string, up: boolean, t: Taste): number {
  const def = game.content.cards[card as CardId];
  if (def === undefined) return -10;
  const row = CARDS[card];
  const base = (row === undefined ? byFace(def, up) : up ? (row[1] ?? row[0] + 1) : row[0]) + inShell(game, card);
  const ways = waysOf(deck);
  let fit = 0;
  for (const way of Object.keys(WAYS) as Way[]) {
    const lean = WAYS[way][card] ?? 0;
    if (lean === 0) continue;
    fit = Math.max(fit, lean * (t.way === way ? 5 : t.way === null ? 3.2 * ways[way] : -1));
  }
  const copies = deck.filter((c) => c.card === card).length;
  const again = def.type === "habit" ? 0.45 : 0.75;
  const v = base + fit;
  return (v > 0 ? v * again ** copies : v) - (t.way !== null && fit <= 0 && base < 3 ? 1 : 0);
}

/** Below this a card thins the deck more than it helps it: it grows as the deck does. */
const bar = (deck: number): number => 0.4 + 0.09 * Math.max(0, deck - 14);

/** What a card or a relic is worth more in the shell of the run, or less. */
const inShell = (game: Game, id: string): number => IN_SHELL[game.content.deal ?? ""]?.[id] ?? 0;
const relicWorth = (game: Game, id: string): number => inShell(game, id) + (RELICS[id] ?? ({ common: 1.5, uncommon: 1.8, rare: 3.4, boss: 2.8 } as Record<string, number>)[game.content.relics[id as never]?.rarity ?? "common"] ?? 1.5);

// ---- the road -------------------------------------------------------------------------------------------------------

/** Health a stop takes from a deck that is about right for it, and what it gives in health a fight for the rest of the run. */
const COST: Readonly<Record<string, readonly [number, number, number]>> = { fight: [3, 10, 10], hard: [9, 16, 14], event: [2, 2, 2], shop: [0, 0, 0], rest: [0, 0, 0], chest: [0, 0, 0] };
const GIVES: Readonly<Record<string, number>> = { fight: 1.5, hard: 5.2, event: 2.1, shop: 1.2, rest: 1.6, chest: 3.8 };

function wayOn(game: Game, state: GameState, obs: Observation, t: Taste): string {
  const map = state.run.map!;
  const byId = new Map(map.stops.map((s) => [s.id as string, s]));
  const { act } = obs.run, dear = dearIn(game), maxHp = obs.run.maxHp * dear;
  const gold = obs.run.gold;
  const score = new Map<string, number>();
  const walk = (id: string, hp: number, g: number, prize: number): number => {
    const s = byId.get(id)!;
    const cost = COST[s.kind]?.[act - 1] ?? 8;
    const early = 1 + 0.35 * Math.max(0, 1 - s.row / 12);
    let h = hp - cost, p = prize;
    let gives = (GIVES[s.kind] ?? 1) * early * (s.kind === "hard" ? t.bold : 1);
    let purse = g + (s.kind === "fight" ? 3.4 : s.kind === "hard" ? 7.2 : s.kind === "event" ? 2 : 0);
    if (s.kind === "shop") { gives += Math.min(5, purse / 9); purse = Math.min(purse, 8); }
    if (s.kind === "rest") { if (h < 0.55 * maxHp) { h = Math.min(maxHp, h + 0.3 * maxHp); gives = 0.4; } }
    // A stop she may not walk away from costs more the lower she stands as she comes to it.
    const risk = cost === 0 ? 0 : 30 / (1 + Math.exp((hp - cost * 1.5) / 5));
    if (s.kind === "fight") h += 4;
    p += gives - risk;
    if (s.to.length === 0) return p + 0.12 * Math.min(h, 60) + (h < 25 ? -4 : 0);
    let best = -Infinity;
    for (const n of s.to) best = Math.max(best, walk(n as string, Math.max(1, h), purse, p));
    return best;
  };
  let top: { key: string; v: number } | null = null;
  for (const l of obs.legal) {
    if (l.action.t !== "travel") continue;
    const v = byId.has(l.action.stop) ? walk(l.action.stop, obs.run.hp * dear, gold, 0) : 0;
    score.set(l.key, v);
    if (top === null || v > top.v) top = { key: l.key, v };
  }
  return top!.key;
}

// ---- each page ------------------------------------------------------------------------------------------------------

const best = (ls: readonly Legal[], f: (l: Legal) => number): { readonly l: Legal; readonly v: number } => ls.map((l) => ({ l, v: f(l) })).reduce((a, b) => (b.v > a.v ? b : a));

/** What an upgrade of a card held is worth to the one that knows. */
const better = (game: Game, run: Run, c: Held, t: Taste): number => {
  const rest = run.deck.filter((d) => d.uid !== c.uid);
  return cardIn(game, rest, c.card, true, t) - cardIn(game, rest, c.card, false, t);
};

export function knows(game: Game, state: GameState, obs: Observation, t: Taste): string {
  const { legal, run, screen } = obs;
  const deck = run.deck as readonly Held[];
  const card = (id: string, up: boolean): number => (t.never?.has(id) === true ? -99 : t.always?.has(id) === true ? 50 : cardIn(game, deck, id, up, t));
  const of = (k: Legal["action"]["t"]): readonly Legal[] => legal.filter((l) => l.action.t === k);
  const acts = of("mech");
  switch (screen.view) {
    case "board": {
      if (acts.length > 0) return acts[0]!.key;
      const off = of("offDuty");
      if (off.length > 0) {
        const rest = off.find((l) => l.action.t === "offDuty" && l.action.what === "rest"), study = off.find((l) => l.action.t === "offDuty" && l.action.what === "study");
        const row = run.day % 14;
        const low = run.hp < (row >= 12 ? 0.8 : 0.5) * run.maxHp;
        if (rest !== undefined && (low || study === undefined)) return rest.key;
        if (study !== undefined) return study.key;
      }
      if (of("travel").length > 0) return wayOn(game, state, obs, t);
      return legal[0]!.key;
    }
    case "reward": {
      const relics = of("takeRelic");
      if (relics.length > 0) return best(relics, (l) => relicWorth(game, (l.action as { relic: string }).relic)).l.key;
      const cards = of("takeCard");
      if (cards.length > 0) {
        const options = (screen.choice as unknown as { options: readonly { card: string; upgraded: boolean }[] }).options;
        const b = best(cards, (l) => { const id = (l.action as { card: string }).card; return card(id, options.find((o) => o.card === id)?.upgraded === true); });
        const skip = of("skipCard")[0];
        return skip !== undefined && b.v < bar(deck.length) ? skip.key : b.l.key;
      }
      return legal[0]!.key;
    }
    case "fence": {
      const shelf = screen as unknown as { cards: readonly { card: { card: string; upgraded: boolean }; price: number }[]; relics: readonly { relic: string; price: number }[]; removalPrice: number };
      const wants: { key: string; v: number }[] = [];
      for (const l of legal) {
        const a = l.action;
        if (a.t === "buyCard") { const c = shelf.cards.find((x) => x.card.card === a.card)!; wants.push({ key: l.key, v: (card(a.card, c.card.upgraded) - bar(deck.length) - 0.8) / c.price }); }
        if (a.t === "buyRelic") { const r = shelf.relics.find((x) => x.relic === a.relic)!; wants.push({ key: l.key, v: relicWorth(game, a.relic) * 1.35 / r.price }); }
        if (a.t === "removeCard") {
          const c = run.deck.find((d) => d.uid === a.card)!;
          const v = c.type === "junk" ? 3.5 : c.card === "cut" || c.card === "plate" ? (c.upgraded ? 0.6 : 1.7 + (c.card === "cut" ? 0.05 : 0)) : -1;
          wants.push({ key: l.key, v: v / shelf.removalPrice });
        }
        if (a.t === "mech") wants.push({ key: l.key, v: 0.11 });
      }
      const b = wants.sort((x, y) => y.v - x.v)[0];
      const leave = of("leaveFence")[0];
      return b !== undefined && b.v > 0.06 ? b.key : (leave ?? legal[0]!).key;
    }
    case "study": {
      const ups = of("upgrade");
      if (ups.length > 0) return best(ups, (l) => better(game, run, run.deck.find((d) => d.uid === (l.action as { card: number }).card)!, t)).l.key;
      return (of("removeCard")[0] ?? legal[0]!).key;
    }
    default:
      return legal[0]!.key;
  }
}

/** A sensible person's first run: the rarest card, the dearest relic, a rest when half dead, a hard fight when hale. */
export function blind(game: Game, _state: GameState, obs: Observation, roll: (n: number) => number): string {
  const { legal, run, screen } = obs;
  const of = (k: Legal["action"]["t"]): readonly Legal[] => legal.filter((l) => l.action.t === k);
  const rare = (id: string): number => ["common", "uncommon", "rare"].indexOf(game.content.cards[id as CardId]?.rarity ?? "common");
  const acts = of("mech");
  switch (screen.view) {
    case "board": {
      if (acts.length > 0) return acts[0]!.key;
      const off = of("offDuty");
      if (off.length > 0) return (off.find((l) => l.action.t === "offDuty" && l.action.what === (run.hp < 0.6 * run.maxHp ? "rest" : "study")) ?? off[0]!).key;
      const map = obs.run.map as unknown as { stops: readonly { id: string; kind: string }[] };
      const likes: Readonly<Record<string, number>> = { fight: 2, hard: run.hp > 0.75 * run.maxHp ? 3 : -3, event: 3, shop: run.gold > 18 ? 4 : 1, rest: run.hp < 0.6 * run.maxHp ? 6 : 2, chest: 6 };
      const on = of("travel");
      return on.length > 0 ? best(on, (l) => (likes[map.stops.find((s) => s.id === (l.action as { stop: string }).stop)?.kind ?? ""] ?? 0) + roll(100) / 60).l.key : legal[0]!.key;
    }
    case "reward": {
      const relics = of("takeRelic"), cards = of("takeCard");
      if (relics.length > 0) return relics[roll(relics.length)]!.key;
      // The shiniest; of two as shiny, the one with the bigger number on it.
      if (cards.length > 0) return best(cards, (l) => { const def = game.content.cards[(l.action as { card: CardId }).card]!; const r = cardRates(def, false); return 6 * rare(def.id) + (r.d + r.b) / 6 + roll(100) / 100; }).l.key;
      return legal[0]!.key;
    }
    case "fence": {
      const buys = [...of("buyRelic"), ...of("buyCard").filter((l) => rare((l.action as { card: string }).card) > 0)];
      return (buys[0] ?? of("leaveFence")[0] ?? legal[0]!).key;
    }
    case "study": {
      const ups = of("upgrade");
      return (ups.length > 0 ? best(ups, (l) => { const c = run.deck.find((d) => d.uid === (l.action as { card: number }).card)!; return (c.card === "crusher" ? 3 : 0) + 2 * rare(c.card) + roll(100) / 50; }).l : legal[0]!).key;
    }
    default:
      return legal[0]!.key;
  }
}

/**
 * A strong player who wants everything: every hard fight there is a road to, nine times in ten; an upgrade at the fire
 * four times in five, and six in ten when below half; every relic and every bargain, whatever it costs. It passes a card
 * one time in seven, one in three, one in two, act by act.
 */
export function keen(game: Game, state: GameState, obs: Observation, roll: (n: number) => number): string {
  const { legal, run, screen } = obs;
  const of = (k: Legal["action"]["t"]): readonly Legal[] => legal.filter((l) => l.action.t === k);
  if (screen.view === "board") {
    const acts = of("mech");
    if (acts.length > 0) {
      const hub = (screen as unknown as { hub?: readonly { key: string; gives?: string }[] }).hub ?? [];
      const prize = (l: Legal): number => {
        if (l.key.endsWith(":leave")) return -1;
        const gives = hub.find((h) => h.key === l.key)?.gives ?? "";
        return Object.values(game.content.relics).some((r) => gives.includes(r.name)) ? 4 : Object.values(game.content.cards).some((c) => c.type !== "junk" && gives.includes(c.name)) ? 3 : /pearl/.test(gives) ? 2 : run.hp < 0.7 * run.maxHp ? 2.5 : 1;
      };
      return best(acts, prize).l.key;
    }
    const off = of("offDuty");
    if (off.length > 0) {
      const what = roll(100) < (run.hp < 0.5 * run.maxHp ? 60 : 80) ? "study" : "rest";
      return (off.find((l) => l.action.t === "offDuty" && l.action.what === what) ?? off[0]!).key;
    }
    const map = obs.run.map as unknown as { stops: readonly { id: string; kind: string }[] };
    const hard = of("travel").find((l) => map.stops.find((s) => s.id === (l.action as { stop: string }).stop)?.kind === "hard");
    if (hard !== undefined && roll(10) < 9) return hard.key;
    return knows(game, state, obs, { ...PLAIN, bold: 2 });
  }
  if (screen.view === "reward" && of("takeCard").length > 0) {
    const skip = of("skipCard")[0];
    if (skip !== undefined && roll(100) < [14, 33, 50][run.act - 1]!) return skip.key;
    return best(of("takeCard"), (l) => cardIn(game, run.deck as readonly Held[], (l.action as { card: string }).card, false, PLAIN)).l.key;
  }
  return knows(game, state, obs, PLAIN);
}
