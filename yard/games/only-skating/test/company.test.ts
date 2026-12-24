// Who comes up out of the undercity with her (mechanics/line/company.ts, content/map.ts `detours`): what each of the three
// does for her from one fight to the next, and that one of them waits at the end of the road, hers for beating Old No.

import { describe, expect, it } from "vitest";
import type { GameState, RunState } from "../../../packages/core/src/index.ts";
import { SCHEMA, closeCase, contentHash, createCard, initialRun, legalActions, makeMap, mapView, observe, seed, toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { PartKey } from "../content/keys.ts";
import { card, fight, part } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { landPrice } from "../mechanics/line/observe.ts";
import { noCompany } from "../mechanics/line/company.ts";
import { lineOf, lineRunOf } from "../mechanics/state.ts";
import type { LineView } from "../mechanics/types.ts";
import { barSize } from "../mechanics/types.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { act, edit, endTurn, fightOf, inHand, lineIn, nextFight, play, read } from "./helpers/fight.ts";
import { plantHand } from "./helpers/fixture.ts";

const RAIL = "a1-first-boots";
const DECK = ["ollie", "ollie", "ollie", "kickflip", "five_forty", "fifty_fifty", "brace", "brace"];
const at = (parts: readonly PartKey[], hand: readonly string[]): GameState => plantHand(game, fightOf(game, fight(RAIL), DECK, { parts }), [...hand]);
const one = (s: GameState, key: string): number => inHand(game, s, key)[0]!;
const firstFoe = (s: GameState): number => read(game, s).enc.enemies[0]!.uid as number;
const hand = (s: GameState): number[] => read(game, s).enc.piles.hand.map((h) => h.uid as number);
const energy = (s: GameState): number => read(game, s).enc.player.energy;
/** Plays these cards and wins the fight with them. */
function wins(s: GameState, keys: readonly string[]): GameState {
  let x = keys.reduce((y, k) => play(game, y, one(y, k)).state, s);
  x = edit(game, x, (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
  while (x.screen.screen === "encounter") x = endTurn(game, x, `land:${firstFoe(x)}`).state;
  return x;
}
/** The line as the screen has it. */
const shown = (s: GameState): LineView => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("no fight");
  return v.mech!["line"] as unknown as LineView;
};
const goesOn = (s: GameState): GameState => nextFight(game, s, fight(RAIL));

describe("who came up with her", () => {
  it("the Can of Worms eats the first card of a fight, and every line after it starts with its symbols on the bar", () => {
    // The next line of the same fight does, and eats no second card.
    const again = edit(game, at(["can_of_worms"], ["five_forty", "ollie"]), (es) => void (es.enc.enemies[0]!.hp = 900));
    const landed = endTurn(game, play(game, again, one(again, "five_forty")).state, `land:${firstFoe(again)}`).state;
    expect(lineIn(game, landed).bar).toEqual({ spin: 3, grind: 0, hands: 0, flip: 0 });
    const spun = plantHand(game, landed, ["kickflip"]);
    expect(Object.keys(play(game, spun, one(spun, "kickflip")).state.run.deck)).toHaveLength(Object.keys(spun.run.deck).length);

    const s = at(["can_of_worms"], ["five_forty", "ollie"]);
    const [fed, kept] = [one(s, "five_forty"), one(s, "ollie")];
    const won = wins(s, ["five_forty", "ollie"]);
    expect(Object.keys(won.run.deck).map(Number)).not.toContain(fed);
    expect(Object.keys(won.run.deck).map(Number)).toContain(kept);
    const next = goesOn(won);
    expect(lineIn(game, next).bar).toEqual({ spin: 3, grind: 0, hands: 0, flip: 0 });
    // A second one is eaten on top of it, and what is on the bar in between goes with its fight.
    const third = goesOn(wins(plantHand(game, next, ["fifty_fifty", "kickflip"]), ["fifty_fifty", "kickflip"]));
    expect(lineIn(game, third).bar).toEqual({ spin: 3, grind: 1, hands: 0, flip: 0 });
  });

  it("the Can of Worms eats a copy out of the Wood Chipper like any first card, and the deck loses the one card that was fed", () => {
    // Found 2026-12-22 in the rows: a copy played first left the worms hungry, so a player with both parts lost what each is for.
    const s = at(["can_of_worms", "wood_chipper"], ["five_forty", "ollie"]);
    const fed = one(s, "five_forty");
    const won = wins(act(game, s, `mech:line:feed:${fed}`).state, ["five_forty", "ollie"]);
    expect(Object.keys(won.run.deck).map(Number)).toEqual(Object.keys(s.run.deck).map(Number).filter((uid) => uid !== fed));
    expect(lineIn(game, goesOn(won)).bar).toEqual({ spin: 3, grind: 0, hands: 0, flip: 0 });
  });

  it("the Wood Chipper and the Can of Worms leave her one card that scores between them, though one fight has the copies of the other in it", () => {
    // Found 2026-12-23 in the rows: the chipper had one of her last two and the worms the other, and nothing could be won from there on.
    const two = plantHand(game, fightOf(game, fight(RAIL), ["pebble", "ollie", "kickflip"], { parts: ["can_of_worms", "wood_chipper"] }), ["ollie", "kickflip"]);
    const won = wins(act(game, two, `mech:line:feed:${one(two, "kickflip")}`).state, ["ollie"]);
    expect(Object.values(won.run.deck).map((c) => c.card as string)).toEqual(["pebble", "ollie"]);
  });

  it("Finders Keepers holds the dearest card left in her hand, over the fight's end too; the fight she plays it in she has it every turn, for what it costs, once more for each turn it waited", () => {
    let s = edit(game, at(["finders_keepers"], ["ollie", "five_forty", "kickflip"]), (es) => void (es.enc.enemies[0]!.hp = 900));
    const dear = one(s, "five_forty");
    s = endTurn(game, s, "ride").state;
    expect(hand(s)).toContain(dear);
    expect(lineIn(game, s).company.waits).toEqual({ uid: dear, turns: 1 });
    // The winning turn is one it waited too, and what came to her hand after it is not held in its place.
    s = plantHand(game, s, ["kickflip", "ollie", "five_forty"]);
    let next = goesOn(wins(s, ["kickflip"]));
    expect(hand(next)).toContain(dear);
    expect(lineIn(game, next).company.waits).toEqual({ uid: dear, turns: 2 });
    next = edit(game, next, (es) => void (es.enc.enemies[0]!.hp = 9000));
    const plays = (x: GameState): GameState => {
      const played = play(game, x, dear).state;
      expect(energy(played)).toBeLessThan(energy(x));
      expect(lineIn(game, played).bar.spin - lineIn(game, x).bar.spin).toBe(3 * 3);
      expect(lineIn(game, played).cards.map((c) => c.uid)).toEqual([dear, dear, dear]);
      return played;
    };
    // Landed, it is in the next hand again, wound up as it was, and nothing else is held while it is out.
    let on = plays(next);
    on = endTurn(game, on, `land:${firstFoe(on)}`).state;
    expect(hand(on)).toContain(dear);
    on = plays(on);
    // The fight won, it is a card like any other, and the dearest of what is left is held in its turn.
    const [other] = hand(on).slice(-1);
    on = edit(game, on, (es) => es.enc.enemies.forEach((e) => (e.hp = 1)));
    const won = endTurn(game, on, `land:${firstFoe(on)}`).state;
    const after = lineRunOf(won.run)!.company!.waits ?? null;
    expect(other).toBeDefined();
    expect(after?.uid).not.toBe(dear);
    expect(after?.turns).toBe(1);
  });

  it("a held card she has back and does not play waits one turn more", () => {
    let s = edit(game, at(["finders_keepers"], ["ollie", "five_forty"]), (es) => void (es.enc.enemies[0]!.hp = 9000));
    const dear = one(s, "five_forty");
    s = endTurn(game, s, "ride").state;
    s = play(game, s, dear).state;
    s = endTurn(game, s, `land:${firstFoe(s)}`).state;
    s = endTurn(game, edit(game, s, (es) => void (es.enc.player.block = 500)), "ride").state;
    expect(hand(s)).toContain(dear);
    expect(lineIn(game, s).company.waits).toEqual({ uid: dear, turns: 2, out: true });
  });

  it("a held card that a card of hers throws away is held all the same: back in the next hand, a turn more wound up", () => {
    let s = edit(game, at(["finders_keepers"], ["ollie", "five_forty"]), (es) => void (es.enc.enemies[0]!.hp = 9000));
    const dear = one(s, "five_forty");
    s = endTurn(game, s, "ride").state;
    s = edit(game, s, (es) => {
      es.enc.piles.hand = es.enc.piles.hand.filter((h) => (h.uid as number) !== dear);
      es.enc.piles.discard.push(dear as never);
    });
    s = endTurn(game, s, "ride").state;
    expect(hand(s)).toContain(dear);
    expect(lineIn(game, s).company.waits).toEqual({ uid: dear, turns: 2 });
  });

  it("a held card is wound up as far as it goes after five turns, and waits on at that", () => {
    const { keepTurns } = lineTuning(game).parts;
    let s = edit(game, at(["finders_keepers"], ["ollie", "five_forty"]), (es) => void (es.enc.enemies[0]!.hp = 9000));
    const dear = one(s, "five_forty");
    for (let turn = 1; turn <= keepTurns + 2; turn++) {
      s = endTurn(game, edit(game, s, (es) => void (es.enc.player.block = 900)), "ride").state;
      expect(lineIn(game, s).company.waits).toEqual({ uid: dear, turns: Math.min(turn, keepTurns) });
    }
    expect(lineIn(game, play(game, s, dear).state).cards).toHaveLength(keepTurns + 1);
  });

  // A card kept and then taken out at a Shop stayed kept for the rest of the run (found by whole runs, 2026-12-22).
  it("a card that waits and has left her deck before the next fight waits no longer", () => {
    const s = at(["finders_keepers"], ["ollie", "five_forty"]);
    const gone = one(s, "five_forty");
    const won = wins(s, ["ollie"]);
    const { [gone]: _, ...deck } = won.run.deck as Record<number, unknown>;
    const next = goesOn({ ...won, run: { ...won.run, deck: deck as typeof won.run.deck } });
    expect(lineIn(game, next).company.waits).toBeNull();
  });

  it("the Stamp of Approval turns the first card of a landing bigger than the one before into a free copy of its last trick, for good and in her next hand, and does nothing for one that does not", () => {
    const copies = (x: GameState, card: string): number => Object.values(x.run.deck).filter((c) => c.card === card).length;
    const size = (x: GameState): number => Object.values(x.run.deck).filter((c) => c.lifetime === "run").length;
    let s = edit(game, at(["stamp_of_approval"], ["ollie", "five_forty", "fifty_fifty"]), (es) => void (es.enc.enemies[0]!.hp = 9000));
    const [weak, dear, had] = [one(s, "ollie"), one(s, "five_forty"), size(s)];
    s = play(game, play(game, s, weak).state, dear).state;
    expect(landPrice(read(game, s), lineIn(game, s), firstFoe(s)).words).toContain("Beats the one before: Ollie turns into a free 540.");
    s = endTurn(game, s, `land:${firstFoe(s)}`).state;
    const [again] = lineIn(game, s).company.stamped;
    expect([size(s), copies(s, "five_forty")]).toEqual([had, 2]);
    const { hand: held, discard, unseen, window } = read(game, s).enc.piles;
    expect([...held.map((h) => h.uid), ...discard, ...unseen, ...window]).not.toContain(weak);
    expect(s.run.deck[again as keyof typeof s.run.deck]).toMatchObject({ card: "five_forty", lifetime: "run" });
    // In her hand at once while the fight goes on.
    expect(hand(s)).toContain(again);
    expect(energy(play(game, s, again!).state)).toBe(energy(s));
    // A smaller one stamps nothing, and is the one to beat from then on, in the next fight too.
    s = plantHand(game, s, ["fifty_fifty", "five_forty"]);
    s = endTurn(game, play(game, s, one(s, "fifty_fifty")).state, `land:${firstFoe(s)}`).state;
    expect(copies(s, "five_forty")).toBe(2);
    s = plantHand(game, s, ["fifty_fifty", "five_forty"]);
    const next = goesOn(wins(s, ["fifty_fifty", "five_forty"]));
    expect(lineIn(game, next).company.stamped).toHaveLength(2);
    expect([size(next), copies(next, "five_forty"), copies(next, "fifty_fifty")]).toEqual([had, 3, 0]);
    expect(next.run.deck[weak as keyof typeof next.run.deck]).toBeUndefined();
    // One she has not played yet is in the first hand of the next fight, and costs nothing the next time either.
    const fresh = lineIn(game, next).company.stamped.at(-1)!;
    expect(hand(next)).toContain(fresh);
    const spent = play(game, next, fresh).state;
    expect(energy(spent)).toBe(energy(next));
    expect(lineIn(game, spent).company.fresh).not.toContain(fresh);
    const later = edit(game, spent, (es) => toHandOrDiscard(es, fresh as never));
    expect(energy(play(game, later, fresh).state)).toBe(energy(later));
  });

  it("the last five copies the Inspector made are free, and one he made before them costs what its card costs again", () => {
    const { stampFree } = lineTuning(game).parts;
    // Five of her tricks stand for the five he has made.
    const s = edit(game, at(["stamp_of_approval"], ["ollie", "five_forty"]), (es) => {
      es.enc.enemies[0]!.hp = 9000;
      const tricks = Object.entries(es.run.deck).filter(([uid, c]) => c.card === "ollie" && !es.enc.piles.hand.some((h) => (h.uid as number) === Number(uid))).map(([uid]) => Number(uid));
      while (tricks.length < stampFree) tricks.push(createCard(es.run, card("ollie"), 0, "run", "start") as number);
      lineOf(es)!.company = { ...lineOf(es)!.company, stamped: tricks.slice(0, stampFree) };
    });
    const had = lineIn(game, s).company.stamped;
    const holding = (x: GameState): GameState => edit(game, x, (es) => toHandOrDiscard(es, had[0] as never));
    const held = holding(s);
    expect(energy(play(game, held, had[0]!).state)).toBe(energy(held));
    const landed = endTurn(game, play(game, play(game, s, one(s, "ollie")).state, one(s, "five_forty")).state, `land:${firstFoe(s)}`).state;
    const now = lineIn(game, landed).company.stamped;
    expect(now).toHaveLength(stampFree);
    expect(now.slice(0, -1)).toEqual(had.slice(1));
    // The oldest is still in her deck, a card like any other.
    const again = holding(landed);
    expect(energy(play(game, again, had[0]!).state)).toBeLessThan(energy(again));
  });

  it("a Stash's double of one of his free copies is free too, and of a card with points of its own has them; a double of any other card is neither", () => {
    const from = at(["stamp_of_approval"], ["ollie", "five_forty"]);
    const s = edit(game, from, (es) => void (lineOf(es)!.notches = { [one(from, "five_forty")]: 6 }));
    const won = wins(s, ["ollie", "five_forty"]);
    const [free] = lineRunOf(won.run)!.company!.stamped;
    const [scored, plain] = [one(s, "five_forty"), Number(Object.entries(won.run.deck).find(([, c]) => c.card === "brace")![0])];
    const kept = lineRunOf(won.run)!;
    const doubled = (uid: number): { readonly run: RunState; readonly made: number } => {
      const { run } = act(game, { ...won, screen: { screen: "study", does: "copy", left: 1 } }, `copyCard:${uid}`).state;
      return { run, made: Object.keys(run.deck).map(Number).find((u) => won.run.deck[u as never] === undefined)! };
    };
    const [a, b, c] = [doubled(free!), doubled(scored), doubled(plain)];
    expect(lineRunOf(a.run)!.company!.stamped).toEqual([free, a.made]);
    expect(lineRunOf(b.run)!.notches).toMatchObject({ [scored]: kept.notches[scored], [b.made]: kept.notches[scored] });
    expect(kept.notches[scored]).toBeGreaterThanOrEqual(6);
    expect(lineRunOf(b.run)!.company!.stamped).toEqual([free]);
    expect(lineRunOf(c.run)).toEqual(kept);
    // And in the fight itself.
    const next = edit(game, goesOn({ ...won, run: a.run }), (es) => toHandOrDiscard(es, a.made as never));
    expect(energy(play(game, next, a.made).state)).toBe(energy(next));
  });

  it("the Stamp of Approval in a run an earlier build kept between two fights has nothing to beat yet, and stamps the first landing", () => {
    // Found 2026-12-22 on the page's own numbers: that build kept a best landing and no last one, and his sign would have read "Beat undefined".
    const won = wins(at(["stamp_of_approval"], ["ollie", "five_forty"]), ["ollie", "five_forty"]);
    const { company, ...line } = lineRunOf(won.run)!;
    const { before: _, ...old } = { ...company!, best: 836 };
    const next = goesOn({ ...won, run: { ...won.run, mech: { ...won.run.mech, line: { ...line, company: old } } } } as unknown as GameState);
    expect(lineIn(game, next).company.before).toBe(0);
  });

  it("a bigger landing of the one trick makes the first she still pays for free, and one of free copies alone stamps nothing", () => {
    let s = edit(game, at(["stamp_of_approval"], ["five_forty"]), (es) => void (es.enc.enemies[0]!.hp = 9000));
    const deck = Object.values(s.run.deck).map((c) => c.card).sort();
    s = play(game, s, one(s, "five_forty")).state;
    expect(landPrice(read(game, s), lineIn(game, s), firstFoe(s)).words).toContain("Beats the one before: 540 is free.");
    s = endTurn(game, s, `land:${firstFoe(s)}`).state;
    expect(Object.values(s.run.deck).filter((c) => c.lifetime === "run").map((c) => c.card).sort()).toEqual(deck);
    const [free] = lineIn(game, s).company.stamped;
    expect(hand(s)).toContain(free);
    const played = play(game, s, free!).state;
    expect(energy(played)).toBe(energy(s));
    // Nothing in the line is left for him to turn.
    s = edit(game, played, (es) => void ((es.enc.mech!["line"] as unknown as { company: { before: number } }).company.before = 1));
    expect(landPrice(read(game, s), lineIn(game, s), firstFoe(s)).words).not.toContain("Beats the one before");
  });

  it("what they have done is kept through a fight they do nothing in, and a run without them keeps nothing", () => {
    const fed = goesOn(wins(at(["can_of_worms"], ["five_forty", "ollie"]), ["five_forty", "ollie"]));
    const idle = goesOn(wins(plantHand(game, fed, ["ollie"]), ["ollie"]));
    expect(barSize(lineIn(game, idle).bar)).toBeGreaterThanOrEqual(3);
    const none = wins(at([], ["ollie"]), ["ollie"]);
    expect(noCompany(lineRunOf(none.run)!.company!)).toBe(true);
  });
});

describe("what the undercity holds", () => {
  const SEEDS = Array.from({ length: 60 }, (_, i) => i + 1);
  const runOf = (n: number): RunState => initialRun(game, { seed: seed(n), difficulty: "hard" });
  const ROAD = Object.entries(PARTS).filter(([, p]) => p.from === "road").map(([k]) => part(k as PartKey));

  it("is one of the three, shown at Old No's stop from the start, somebody met on the way; all three turn up", () => {
    const met = new Set<string>();
    for (const n of SEEDS) {
      const map = makeMap(game, runOf(n), 1);
      const holds = map.stops.filter((s) => s.holds !== undefined);
      expect(holds.map((s) => s.kind), `seed ${n}`).toEqual(["under_hard"]);
      const cases = map.stops.filter((s) => s.detour).map((s) => s.case);
      const it = holds[0]!.holds!;
      if (it === part("finders_keepers")) expect(cases).toContain(fight("a1-under-hush"));
      if (it === part("stamp_of_approval")) expect(cases).toContain(fight("a1-under-safety"));
      met.add(it);
      expect(mapView(game, { ...runOf(n), map })!.stops.find((s) => s.holds !== undefined)?.holds).toBe(it);
    }
    expect([...met].sort()).toEqual([...ROAD].sort());
  });

  it("comes last of what Old No pays, to take or to leave, and nobody else ever has it", () => {
    const run = runOf(5);
    const map = makeMap(game, run, 1);
    const last = map.stops.find((s) => s.holds !== undefined)!;
    run.map = { ...map, at: last.id, taken: [last.id] };
    run.closed = [fight(RAIL)];
    const board: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
    let s = nextFight(game, board, fight("a1-under-last"));
    s = edit(game, s, (es) => {
      es.enc.outcome = "victory";
      closeCase(es);
    });
    const offered: string[][] = [];
    while (s.screen.screen === "reward") {
      const o = observe(game, s).screen;
      if (o.view === "reward" && o.choice !== null && "options" in o.choice && o.choice.choice !== "card") offered.push(o.choice.options.map((x) => ("relic" in x ? (x.relic as string) : "")));
      const legal = legalActions(game, s);
      const leave = legal.find((l) => l.action.t === "leaveRelic" || l.action.t === "skipCard");
      const take = legal.find((l) => l.action.t === "takeRelic" && l.action.relic === last.holds);
      s = act(game, s, (take ?? leave ?? legal[0]!).key).state;
    }
    expect(offered.at(-1)).toEqual([last.holds]);
    expect(offered[0]).toContain(part("no_skating_sign"));
    expect(offered[0]!.filter((r) => (ROAD as readonly string[]).includes(r))).toEqual([]);
    expect(s.run.relics).toContain(last.holds);
  });
});
