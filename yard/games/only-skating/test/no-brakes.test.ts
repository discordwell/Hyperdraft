// No Brakes, the one part with which a turn goes round (mechanics/line/wheel.ts; docs/yard/only-skating/round.md): the kind of trick she
// starts a turn with doesn't go stale that turn, and each one counts once more than the last.
//
// The owner, 2026-12-27: "It's fun to hit big combos and chunk through enemies but you have to earn it." So a few tricks go round with it,
// and without it none do: that is what is held here, and that what stands on a card is what it then does.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { compareRiskWrites, legalAction, observe } from "../../../packages/core/src/index.ts";
import { LoopFinder } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { CARD_KEYS, fight } from "../content/keys.ts";
import { POOL } from "../mechanics/line/cards.ts";
import type { Kind } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { edit, endTurn, fightOf, flat, inHand, lineIn, plantHand, play, read } from "./helpers/fight.ts";
import { standing, viewOf } from "./helpers/spots.ts";

const WITH: FightOpts = { parts: ["no_brakes"] };
/** A fight whose foes no line fells (but the first, where he is given less health), these cards in her hand, and twenty more to draw. */
function holding(hand: readonly string[], opts: FightOpts = WITH, hp = 1e6): GameState {
  const deck = hand.map((k) => k.replace("+", "")), fixed = hand.flatMap((k, i) => (k.endsWith("+") ? [i] : []));
  const s = edit(game, fightOf(game, fight("a1-new-boots"), [...deck, ...Array.from({ length: 20 }, () => "pebble")], { fixed, ...opts }), (es) => es.enc.enemies.forEach((e, i) => void Object.assign(e, { hp: i === 0 ? hp : 1e6, maxHp: 1e6 })));
  return edit(game, plantHand(game, s, deck), (es) => void Object.assign(es.enc.piles, { unseen: [...es.enc.piles.window.splice(0), ...es.enc.piles.unseen] }));
}
/** The first card of this name in her hand, played. */
const plays = (s: GameState, k: string): GameState => play(game, s, inHand(game, s, k.replace("+", ""))[0]!).state;
const all = (s: GameState, ks: readonly string[]): GameState => ks.reduce(plays, s);
const points = (s: GameState): number => lineIn(game, s).trickPoints;
/** What the next play of a card brings the line in points. */
const brings = (s: GameState, k: string): number => points(plays(s, k)) - points(s);
const wheel = (s: GameState) => viewOf(s).wheel!;

/** Two starting tricks of each kind, to come before the one that is looked at. */
const FIRST: Readonly<Record<Kind, string>> = { spin: "ollie_180", grind: "five_o", hands: "nose_grab", flip: "ollie_flip" };
const TRICKS = CARD_KEYS.flatMap((k): (readonly [string, Kind])[] => (POOL[k].style === true || POOL[k].kind == null || POOL[k].points === undefined ? [] : [[k, POOL[k].kind]]));

it("the second of the turn's kind counts twice and the third three times, whichever tricks they are, and each does what stands on it", () => {
  const told = (text: string, what: RegExp): number | null => { const m = [...text.matchAll(what)]; return m.length === 1 ? Number(m[0]![1]) : null; };
  let looked = 0;
  for (const [k, kind] of TRICKS) {
    const said = [0, 1, 2].map((before) => {
      const s = all(holding([FIRST[kind], FIRST[kind], k]), Array.from({ length: before }, () => FIRST[kind])), page = observe(game, s).screen, uid = inHand(game, s, k).at(-1)!;
      const text = page.view === "encounter" ? page.hand.find((h) => (h.uid as number) === uid)!.text : "", now = legalAction(game, s, `play:${uid}`) === null ? s : play(game, s, uid).state;
      if (now.screen.screen !== "encounter" || lineIn(game, now).cards.length !== before + 1) return null;
      const [was, is] = [read(game, s).enc, read(game, now).enc];
      const adds = told(text, /\+(\d+) to the line/g), block = told(text, /[Gg]ain (\d+) Block/g), draws = told(text, /[Dd]raw (\d+) cards?/g);
      if (adds !== null && /\+\d+ to the line\. /.test(text) && !/In the line|Ride|Land|again|Add|add/.test(text)) expect(points(now) - points(s), `${k}, ${before} before it: ${text}`).toBe(adds);
      if (block !== null && !/for each|equal|every|Ride|Land|In the line|Spend|Double/.test(text)) expect(is.player.block - was.player.block, `${k}: ${text}`).toBe(block);
      if (draws !== null && !/for each|every|Spend|If|When|next turn/.test(text)) expect(is.piles.hand.length - was.piles.hand.length + 1, `${k}: ${text}`).toBe(draws);
      return { adds, block: /for each/.test(text) ? null : block, draws };
    });
    const [once, twice, thrice] = said;
    if (once == null || twice == null || thrice == null) continue;
    for (const w of ["adds", "block", "draws"] as const) if (once[w] !== null) (looked++, expect([twice[w], thrice[w]], `${k}, ${w}`).toEqual([2 * once[w]!, 3 * once[w]!]));
  }
  expect(looked).toBeGreaterThan(80);
});

it("it is the kind of her first trick of the turn, a card that is no trick goes before it, another kind goes stale, and the next turn begins again", () => {
  let s = holding(["scout", "kickflip", "nose_grab", "pop_shove_it"]);
  expect(wheel(s).kind).toBeNull();
  s = plays(s, "scout");
  expect(wheel(s).kind).toBeNull();
  const alone = brings(s, "pop_shove_it"), grab = brings(s, "nose_grab");
  s = all(s, ["kickflip", "nose_grab"]);
  expect([wheel(s).kind, wheel(s).next, brings(s, "pop_shove_it")]).toEqual(["flip", 2, 2 * alone]);
  // The Nose Grab is back in her hand: stale as without the part, and still so on the line she rides on with.
  const back = (x: GameState): GameState => plantHand(game, x, ["nose_grab", "kickflip", "pop_shove_it"]);
  expect(brings(back(s), "nose_grab")).toBeLessThan(grab);
  s = back(endTurn(game, s, "ride").state);
  expect([wheel(s).kind, viewOf(s).countsUp, brings(s, "pop_shove_it"), brings(s, "nose_grab")]).toEqual([null, {}, alone, grab]);
});

it("a trick done again is the play it repeats, and one that counts for nothing neither sets the kind nor is counted, and goes stale", () => {
  // The Double Take is the turn's second flip and does the Pop Shove-It twice, each time as the first flip it was.
  const s = holding(["pop_shove_it", "double_take", "kickflip"]), pop = brings(s, "pop_shove_it");
  const again = all(s, ["pop_shove_it", "double_take"]);
  expect([points(again), wheel(again).next]).toEqual([3 * pop, 3]);
  expect(wheel(plays(holding(["pop_shove_it", "kickflip"], { parts: ["no_brakes", "twin_tail"] }), "pop_shove_it")).next).toBe(2);
  // Heckled: the same kind twice running counts for nothing.
  const heckled = edit(game, holding(["pop_shove_it", "kickflip", "nose_grab"]), (es) => void (lineIn(game, es.state).heckled = true));
  const two = all(heckled, ["pop_shove_it", "kickflip"]);
  expect([points(two), wheel(two).next]).toEqual([pop, 2]);
  // He says No. to it: it is not the turn's first.
  const no = plays(edit(game, holding(["pop_shove_it", "nose_grab"]), (es) => void (lineIn(game, es.state).refused = "flip")), "pop_shove_it");
  expect([points(no), wheel(no).kind]).toEqual([0, null]);
});

it("coin, health and a Fix never count up", () => {
  const third = (k: string, first: string, ends?: true) => [0, 2].map((before) => {
    const s = all(holding([first, first, k, "ollie_flip"], { ...WITH, hp: 20 }, ends ? 4 : 1e6), Array.from({ length: before }, () => first)), now = plays(s, k);
    const after = ends ? endTurn(game, now, `land:${standing(now)[0]!.uid}`).state : now;
    return { coin: after.run.gold - s.run.gold, health: after.run.hp - s.run.hp };
  });
  const [coin, more] = third("lunch_money+", "ollie_flip", true);
  expect([coin!.coin > 0, more!.coin]).toEqual([true, coin!.coin]);
  const heals = third("salad_grind+", "nosegrind");
  expect([heals[0]!.health > 0, heals[1]!.health]).toEqual([true, heals[0]!.health]);
  // A High Five as the fourth hand trick of the turn fixes as many of them as with no such part.
  const [grabs, fixed] = [["nose_grab", "melon", "tail_grab", "high_five"], (s: GameState) => Object.values(endTurn(game, s, `land:${standing(s)[0]!.uid}`).state.run.deck).filter((c) => c.tier > 0).length];
  const usual = fixed(all(holding(grabs, {}), grabs));
  expect([usual > 0, fixed(all(holding(grabs), grabs))]).toEqual([true, usual]);
});

/** What goes round with it, each beside starting cards in a deck of eight. */
const ROUND = [["pop_shove_it+", "pop_shove_it+", "kickflip+"], ["white_knuckles", "white_knuckles"], ["not_a_scratch+", "not_a_scratch+", "darkslide+"]] as const;
const REST = ["ollie+", "brace+", "ollie", "five_o+", "nose_grab", "brace"];
it.each(ROUND.map((x) => [x.join(" "), x] as const))("a small deck goes round with it, and not without it: %s", (_, few) => {
  const deck = [...few, ...REST.slice(0, 8 - few.length)], finder = new LoopFinder(game);
  expect(finder.endless(deck)).toBeNull();
  compareRiskWrites(false);
  try {
    expect(finder.endless([...deck, "relic no_brakes"], 6, 7, 80)).not.toBeNull();
  } finally {
    compareRiskWrites(true);
  }
});

/** Two Pop Shove-Its in turn, so many plays of them: each brings the other back. */
function goesRound(plays_: number, s: GameState): { readonly s: GameState; readonly rounds: number[] } {
  const rounds: number[] = [];
  for (let i = 0; i < plays_; i++) {
    const r = play(game, s, read(game, s).enc.piles.hand[0]!.uid as number), told = flat(r.events).filter((e) => e.e === "mech" && (e.ev === "round" || e.ev === "trick")).map((e) => (e.e === "mech" ? [e.ev, e.n] as const : null)!);
    s = r.state;
    if (told[0]?.[0] === "round") rounds.push(told[0][1]);
    expect(told.at(-1)?.[0]).toBe("trick");
  }
  return { s, rounds };
}
const pair = (opts: FightOpts = WITH): GameState => edit(game, holding(["pop_shove_it+", "pop_shove_it+"], opts), (es) => void Object.assign(es.enc.piles, { hand: es.enc.piles.hand.slice(0, 1), unseen: [es.enc.piles.hand[1]!.uid], discard: [] }));

it("no stop comes after so many cards: sixty in one turn, each round told, and the landing says how many lay in it and ends the fight", () => {
  const { s, rounds } = goesRound(60, pair()), one = goesRound(3, pair());
  expect([rounds.length, rounds.every((n, i) => n === i + 1), one.rounds.length]).toEqual([wheel(s).rounds, true, wheel(one.s).rounds]);
  expect(rounds.length).toBeGreaterThan(20);
  const view = viewOf(s), low = edit(game, s, (es) => es.enc.enemies.forEach((e) => void (e.hp = 400)));
  expect(view.lands.map((l) => l.landing.rounds)).toEqual(view.lands.map(() => rounds.length));
  expect(endTurn(game, low, `land:${standing(low)[0]!.uid}`).state.screen.screen).not.toBe("encounter");
});

it("two free tricks of a kind do not go round on a turn on which they count for nothing", () => {
  let s = edit(game, pair(), (es) => void (lineIn(game, es.state).heckled = true)), n = 0;
  for (; n < 30 && read(game, s).enc.piles.hand.length > 0; n++) s = play(game, s, read(game, s).enc.piles.hand[0]!.uid as number).state;
  expect(n).toBeLessThan(10);
});

it("a run saved before there was such a part goes on, in the middle of a line", () => {
  const was = edit(game, plays(holding(["pop_shove_it", "kickflip"]), "pop_shove_it"), (es) => {
    const line = lineIn(game, es.state) as unknown as Record<string, unknown> & { cards: Record<string, unknown>[] };
    for (const k of ["playing", "turnTricks"]) delete line[k];
    for (const c of line.cards) for (const k of ["lasts", "round"]) delete c[k];
  });
  expect([wheel(was).kind, wheel(plays(was, "kickflip")).kind]).toEqual([null, "flip"]);
  expect(standing(endTurn(game, plays(was, "kickflip"), "ride").state).length).toBeGreaterThan(0);
});
