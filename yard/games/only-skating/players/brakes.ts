// How often somebody who goes for No Brakes has it going (docs/yard/only-skating/round.md): the part, and a deck with which
// a line goes round. Whole roads by the game's own rules, every fight closed as won (early.ts), and at the end of each act her
// deck is played as it stands, by somebody who knows what it is for.
//
//   node games/only-skating/players/brakes.ts [--runs 600] [--from 0] [--hard|--regular] [--rows FILE] [--given ACT]
//
// Who goes for it takes the part wherever it lies, rides towards The Teeming, Grown, then hard fights, then shops; takes free
// tricks of one kind that draw, up to four, and two cards of no kind that do, and passes everything else; Fixes those, puts starting
// cards out wherever that is open, and buys the same three things. She can't die, so she meets a little more than a person does.
// `--given 1`: the part is laid into her bag as that act ends, so that one sees which of the two is missing, the part or the deck.
//
// "Going": of twelve deals of that deck, before one foe who neither falls nor hits, the line has gone round three times in one turn by turn 4 in
// at least six. "Now and then": in at least one.

import { appendFileSync } from "node:fs";
import type { GameState, LegalAction } from "../../../packages/core/src/index.ts";
import { faceOf, legalActions, playCost, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight } from "../content/keys.ts";
import { trickKind } from "../mechanics/line/cardop.ts";
import type { Kind } from "../mechanics/types.ts";
import { edit, fightOf, lineIn, read } from "../test/helpers/fight.ts";
import { dealt } from "./early.ts";

const PART = "no_brakes";
/** The free tricks that draw, by kind, the best first (round.md, "What makes a round"), and the cards of no kind that do. */
const TRICKS: Readonly<Record<Kind, readonly string[]>> = {
  spin: ["frontside_180", "where_am_i"],
  grind: ["not_a_scratch", "darkslide"],
  hands: ["white_knuckles", "long_game"],
  flip: ["pop_shove_it", "kickflip", "do_a_kickflip"],
};
const BESIDE = ["scout", "energy_drink", "manual"], [MOST, MOST_BESIDE] = [4, 2];
const KINDS = Object.keys(TRICKS) as readonly Kind[];
const kindOf = (card: string): Kind | null => KINDS.find((k) => TRICKS[k].includes(card)) ?? null;
const cardsOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => c.card as string);
const count = (cards: readonly string[], k: Kind): number => cards.filter((c) => TRICKS[k].includes(c)).length;
/** The kind she has most of; none before the first. */
const lead = (cards: readonly string[]): Kind | null => KINDS.map((k) => [k, count(cards, k)] as const).reduce<readonly [Kind | null, number]>((m, x) => (x[1] > m[1] ? x : m), [null, 0])[0];

/** How much she wants a card: 0 for one she passes. */
function wants(s: GameState, card: string): number {
  const has = cardsOf(s), of = lead(has), kind = kindOf(card);
  if (BESIDE.includes(card)) return has.filter((c) => BESIDE.includes(c)).length < MOST_BESIDE ? (card === "scout" ? 5 : 2) : 0;
  if (kind === null || (of !== null && of !== kind && count(has, of) > 2) || count(has, kind) >= MOST) return 0;
  return (of === kind ? 10 : 6) - TRICKS[kind].indexOf(card);
}
/** How gladly she sees a card of hers go: starting cards that draw nothing, and what is of no use to the round. */
const goes = (s: GameState, uid: number): number => {
  const c = Object.values(s.run.deck).find((x) => (x.uid as number) === uid)!, card = c.card as string, of = lead(cardsOf(s));
  return BESIDE.includes(card) || (of !== null && kindOf(card) === of) ? 0 : c.tier > 0 ? 1 : 2;
};
const fixes = (s: GameState, uid: number): number => {
  const c = Object.values(s.run.deck).find((x) => (x.uid as number) === uid)!, card = c.card as string, of = lead(cardsOf(s));
  return c.tier > 0 ? 0 : of !== null && kindOf(card) === of ? 3 : BESIDE.includes(card) ? 2 : 0.1;
};

/** What she makes of a thing she may do between fights: the most is done. */
export function goesFor(s: GameState, { action: a }: LegalAction): number {
  const small = Object.keys(s.run.deck).length <= 6;
  if (a.t === "takeRelic" || a.t === "buyRelic") return a.relic === PART ? 100 : a.t === "takeRelic" ? 1 : -1;
  if (a.t === "takeCard" || a.t === "buyCard") return wants(s, a.card as string) || -1;
  if (a.t === "takeThing") {
    const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined, x = head?.choice === "thing" ? head.options[a.at] : undefined;
    return x?.gives === "card" ? wants(s, x.card.card as string) || -1 : 0.5;
  }
  // At a rest: a second trick of the kind out of the first, then those Fixed, then a starting card out; while there are more than eleven of them, out first.
  if (a.t === "removeCard") return small ? -1 : (Object.keys(s.run.deck).length > 11 ? 6 : 3.5) * goes(s, a.card as number) || -1;
  if (a.t === "upgrade") return 3 * fixes(s, a.card as number);
  if (a.t === "copyCard") {
    const of = lead(cardsOf(s));
    return of !== null && kindOf(s.run.deck[a.card]!.card as string) === of && count(cardsOf(s), of) < 3 ? 10 : 0.1;
  }
  if (a.t === "travel") {
    const stop = s.run.map?.stops.find((q) => q.id === a.stop);
    if (stop === undefined || stop.detour === true) return 0.1;
    if (!s.run.relics.some((r) => (r as string) === PART) && (stop as { readonly caseId?: string }).caseId === fight("a2-road")) return 5;
    return stop.kind === "hard" ? 3 : stop.kind === "shop" ? 2.5 : stop.kind === "rest" ? 2 : 1;
  }
  // Leaving a page, passing a card and walking past a gift come after anything she wants, and before anything she does not.
  return 0;
}

/** Whether the deck she has goes round: how many of `deals` do, three rounds in one of the first four turns. */
export function goesRound(s: GameState, deals: number, difficulty: "regular" | "hard"): number {
  const cards = Object.values(s.run.deck), of = lead(cards.map((c) => c.card as string));
  if (of === null || count(cards.map((c) => c.card as string), of) < 2 || cards.length > 16) return 0;
  let went = 0;
  for (let d = 0; d < deals; d++) {
    let at = fightOf(game, fight("a2-ring"), cards.map((c) => c.card as string), { seed: 7000 + d, difficulty, act: 2, parts: [...new Set([...(s.run.relics as readonly string[]), PART])], fixed: cards.flatMap((c, i) => (c.tier > 0 ? [i] : [])), hp: 5000 });
    at = edit(game, at, (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 1e7, maxHp: 1e7 })));
    let round = false;
    for (let turn = 0; turn < 4 && !round && at.screen.screen === "encounter"; turn++) {
      for (let i = 0; i < 60; i++) {
        const legal = legalActions(game, at), es = read(game, at), deck = es.run.deck;
        if (es.enc.pending !== null) {
          const r = step(game, at, legal.at(-1)!.action, { events: false });
          if (!r.ok) break;
          at = r.state;
          continue;
        }
        // The energy that those in her hand which draw ask for.
        const hers = es.enc.piles.hand.reduce((sum, h) => sum + (TRICKS[of].includes(deck[h.uid]!.card as string) ? playCost(es, h.uid, faceOf(game, es.run, h.uid)!) : 0), 0);
        const first = (lineIn(game, at).turnTricks ?? []).length === 0;
        const plays = legal.flatMap((l) => {
          if (l.action.t !== "play") return [];
          const c = deck[l.action.card]!, card = c.card as string, k = kindOf(card), hand = es.enc.piles.hand.length, others = es.enc.piles.hand.filter((h) => TRICKS[of].includes(deck[h.uid]!.card as string)).length;
          // What looks for the first trick of the round comes first, then the round itself; what is left of the energy goes on nothing else.
          // Any other trick of the kind counts it up for the ones that draw, while her energy reaches for those too.
          const kin = k === null && others > 0 && trickKind(es, lineIn(game, at), l.action.card) === of && es.enc.player.energy > hers;
          const n = kin ? 3.5 : BESIDE.includes(card) ? (first && others > 1 ? 2 : 4) : k === of ? 3 - TRICKS[of].indexOf(card) * 0.1 + (hand > 8 ? 0 : 0.01) : 0;
          return n > 0 ? [{ l, n }] : [];
        });
        const best = plays.reduce<(typeof plays)[number] | null>((m, x) => (m === null || x.n > m.n ? x : m), null);
        if (best === null) break;
        const r = step(game, at, best.l.action, { events: true });
        if (!r.ok) break;
        round ||= JSON.stringify(r.events).includes('"ev":"round","n":3');
        at = r.state;
        if (round) break;
      }
      if (round) break;
      const end = legalActions(game, at).find((l) => l.key === ("endTurn:ride" as string)) ?? legalActions(game, at).find((l) => l.action.t === "endTurn");
      const r = end === undefined ? null : step(game, at, end.action, { events: false });
      if (r === null || !r.ok) break;
      at = r.state;
    }
    if (round) went++;
  }
  return went;
}

if (process.argv[1]?.endsWith("players/brakes.ts") === true) {
  const arg = (name: string, or: string): string => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1]! : or);
  const runs = Number(arg("--runs", "600")), from = Number(arg("--from", "0")), out = arg("--rows", ""), given = Number(arg("--given", "0")), difficulty = process.argv.includes("--regular") ? "regular" : "hard";
  const DEALS = 12, ACTS = 3, sums = Array.from({ length: ACTS }, () => ({ part: 0, going: 0, sometimes: 0, deck: 0, cards: 0, kin: 0, deckGoes: 0 }));
  for (let n = from + 1; n <= from + runs; n++) {
    const last = new Map<number, GameState>();
    dealt(n, ACTS, goesFor, () => {}, (s) => void last.set(Number(s.run.act), s));
    for (let act = 1; act <= ACTS; act++) {
      const s = last.get(act), at = sums[act - 1]!;
      if (s === undefined) continue;
      const cards = cardsOf(s), has = (s.run.relics as readonly string[]).includes(PART) || (given > 0 && act >= given), went = goesRound(s, DEALS, difficulty), kin = lead(cards) === null ? 0 : count(cards, lead(cards)!);
      at.part += Number(has);
      at.going += Number(has && went >= DEALS / 2);
      at.sometimes += Number(has && went > 0);
      at.deckGoes += Number(went >= DEALS / 2);
      at.deck += 1;
      at.cards += cards.length;
      at.kin += kin;
      if (out !== "") appendFileSync(out, `${JSON.stringify({ n, act, has, went, kin, cards: Object.values(s.run.deck).map((c) => `${c.card}${c.tier > 0 ? "+" : ""}`), relics: s.run.relics })}\n`);
    }
  }
  const pct = (x: number, of: number): string => `${((100 * x) / Math.max(1, of)).toFixed(1)}%`;
  console.log(["| By the end of act | runs | holds the part | has it going | goes round now and then | the deck alone would do | cards | tricks of the kind |", "|---|---|---|---|---|---|---|---|", ...sums.map((x, i) => `| ${i + 1} | ${x.deck} | ${pct(x.part, x.deck)} | ${pct(x.going, x.deck)} | ${pct(x.sometimes, x.deck)} | ${pct(x.deckGoes, x.deck)} | ${(x.cards / x.deck).toFixed(1)} | ${(x.kin / x.deck).toFixed(1)} |`)].join("\n"));
}
