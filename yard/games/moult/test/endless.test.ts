// No turn goes on for ever at no price. A player found one with two pieces (2026-12-23): Already Split, to moult for
// nothing as often as she likes, and Spare Shell, 8 Shell after every moult. So the turn is played with every pair of a
// card, a relic and a jar, and none may come back to where it was, or better, with nothing spent on the way: from there it
// could be done again and again. Damage to foes is not asked about: it is what such a turn would be for.
//
// It walks pairs, by chance and for a few dozen plays: that it finds nothing does not say there is no such turn. Two that
// need three pieces were found from outside it (2026-12-24) and stand below by name.
//
// Here each piece that moults her past the once a turn is walked beside every other piece. New pieces beside every other, by
// their ids, a minute or so each four; and all pairs, half an hour and more:
//   ENDLESS=loaded,plenty node_modules/.bin/vitest run games/moult/test/endless.test.ts
//   ENDLESS=all node_modules/.bin/vitest run games/moult/test/endless.test.ts

import { describe, expect, it } from "vitest";
import type { CardId, CardUid, EventBlock, GameEvent, GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { cards } from "../content/cards/index.ts";
import { favors } from "../content/potions.ts";
import { relics } from "../content/relics.ts";
import { viewOf } from "../mechanics/moult.ts";
import { begin as begun, game } from "../players/things.ts";

type Piece = { readonly is: "card" | "relic" | "jar"; readonly id: string; readonly up?: boolean };
const PIECES: readonly Piece[] = [
  ...cards.filter((c) => c.type !== "junk").flatMap((c) => [{ is: "card", id: c.id, up: false }, { is: "card", id: c.id, up: true }] as const),
  ...relics.map((r) => ({ is: "relic", id: r.id }) as const),
  ...favors.map((f) => ({ is: "jar", id: f.id }) as const),
];
const nameOf = (p: Piece): string => `${p.id}${p.up === true ? "+" : ""}`;
/** What moults her once more in a turn, or more often than that. */
const AGAIN = ["already+", "paper+", "cant+", "split+", "skin+", "halfway+", "key", "shoehorn", "jack", "horn", "guts"];
/** The most moults a turn gives her (the Key to Your Room). A page that says she has more left says there is no end to them. */
const MOST_OWN = 3;

const flat = (b: EventBlock): readonly GameEvent[] => b.children.flatMap((e) => ("block" in e ? flat(e) : [e]));
const encOf = (s: GameState) => (s.screen.screen === "encounter" ? s.screen.enc : null);
const kindOf = (card: CardId) => game.content.cards[card]!;

/** A fight with the pair in it: what lasts is in play, the rest in her hand with a Plate and a Cut, and `more` Plates and Cuts to draw. */
function begin(pair: readonly Piece[], more: number): GameState | null {
  const held = pair.filter((p) => p.is === "card").sort((a, b) => Number(kindOf(b.id as CardId).type === "habit") - Number(kindOf(a.id as CardId).type === "habit"));
  const deck = [...held.map((p) => ({ card: p.id as CardId, upgraded: p.up === true })), ...Array.from({ length: 2 + more }, (_, k) => ({ card: (k % 2 === 0 ? "plate" : "cut") as CardId, upgraded: false }))];
  let state = newRun(game, { seed: seed(7), difficulty: "hard", deck });
  state.run.relics = pair.flatMap((p) => (p.is === "relic" ? [p.id as never] : []));
  state.run.favors = pair.flatMap((p) => (p.is === "jar" ? [p.id as never] : []));
  startEncounter({ game, state, log: createLog(false) }, { caseId: "t_idle" as never, soured: false, street: null });
  const { piles } = encOf(state)!;
  const uids = Object.values(state.run.deck).filter((c) => !("favor" in kindOf(c.card))).map((c) => c.uid).sort((a, b) => a - b);
  piles.hand = uids.slice(0, held.length + 2).map((uid) => ({ uid, paired: false }));
  piles.unseen = uids.slice(held.length + 2);
  for (const uid of uids.slice(0, held.length)) {
    if (kindOf(state.run.deck[uid]!.card).type !== "habit") continue;
    encOf(state)!.player.energy = 9;
    const play = legalActions(game, state).find(({ action: a }) => a.t === "play" && a.card === uid);
    const done = play === undefined ? null : step(game, state, play.action);
    if (done === null || !done.ok || encOf(done.state) === null) return null;
    state = done.state;
  }
  const { player, enemies } = encOf(state)!;
  Object.assign(player, { energy: 3, block: Math.max(15, player.block) });
  for (const e of enemies) e.hp = 99_999;
  return state;
}

/** All a turn can spend, each the more the better, and what she can do. */
type Stand = { readonly goods: readonly number[]; readonly hand: ReadonlyMap<CardUid, number>; readonly can: ReadonlySet<string> };
function standOf(s: GameState): Stand | null {
  const enc = encOf(s)!, { screen } = observe(game, s);
  if (enc.pending !== null || screen.view !== "encounter") return null;
  const v = viewOf(screen)!, m = enc.mech!["moult"] as unknown as { raps: Record<number, number>; again: number; twice: number; milk: readonly unknown[]; dropped: number; things: { shod?: number } }, { statuses: on } = enc.player;
  const goods = [
    s.run.hp, s.run.favors?.length ?? 0, enc.player.energy, v.shell, on.grit, v.holds, v.limbs, v.cast, v.stand?.hp ?? 0, v.eyes, v.slip, Math.min(MOST_OWN, v.moult.left), m.again, m.twice, m.milk.length, m.dropped,
    -on.exposed, -on.shaken, -on.bleeding, -v.owed, -v.due, -screen.incoming.total, -enc.piles.exhausted.length, -(m.things.shod ?? 0),
  ];
  return { goods, hand: new Map(enc.piles.hand.map((h) => [h.uid, m.raps[h.uid] ?? 0])), can: new Set(legalActions(game, s).map((l) => l.key)) };
}
const asGood = (now: Stand, was: Stand): boolean => now.goods.every((n, k) => n >= was.goods[k]!) && [...was.hand].every(([uid, dearer]) => (now.hand.get(uid) ?? Infinity) <= dearer) && [...was.can].every((k) => now.can.has(k));

/** What she does over and over in a turn with these, or null where every turn tried has an end or a price. The first turn moults whenever it can, the others do what comes. */
function endless(pair: readonly Piece[], turns: number, most: number, more = 12): string | null {
  const start = begin(pair, more);
  if (start === null) return null;
  for (let k = 0; k < turns; k++) {
    let x = k * 7919 + 13;
    const roll = (n: number): number => { x = (Math.imul(x, 1_103_515_245) + 12_345) >>> 0; return (x >>> 8) % n; };
    const did: string[] = [], stood: (Stand | null)[] = [standOf(start)];
    for (let s = start; did.length < most; ) {
      const all = legalActions(game, s).filter(({ action: a }) => a.t !== "endTurn");
      const moult = all.find(({ action: a }) => a.t === "mech");
      const next = moult !== undefined && (k === 0 || roll(3) === 0) ? moult : all[roll(all.length)];
      if (next === undefined) break;
      const done = step(game, s, next.action);
      if (!done.ok) throw new Error(`refused: ${next.key}`);
      did.push(next.action.t === "play" ? s.run.deck[next.action.card]!.card : next.action.t === "mech" ? "moult" : next.action.t);
      s = done.state;
      if (encOf(s) === null || encOf(s)!.turn !== encOf(start)!.turn) break;
      const now = standOf(s), at = now === null ? -1 : stood.findIndex((was) => was !== null && asGood(now, was));
      if (at >= 0) return `${pair.map(nameOf).join(" and ")}: ${did.slice(at).join(", ")}`;
      stood.push(now);
    }
  }
  return null;
}

const asked = process.env["ENDLESS"]?.split(",") ?? [], all = asked.length > 0, every = asked.includes("all");
const walked = PIECES.filter((p) => (all ? every || asked.includes(p.id) : AGAIN.includes(nameOf(p))));
/** A card's better side can do what the plain one can, but for these. */
const beside = PIECES.filter((p) => all || p.up !== false || ["pick", "drag"].includes(p.id));
describe("a turn has an end or a price", () => {
  it.each(walked.map((p) => [nameOf(p), p] as const))("%s beside every other piece", (_name, p) => {
    expect(beside.flatMap((q) => endless(p === q ? [p] : [p, q], all ? 4 : 2, all ? 30 : 8) ?? [])).toEqual([]);
  }, 600_000);
  // With the whole deck in her hand each card that draws for nothing draws the last one played: two Lead With the Left went
  // round for ever while she was Soft, and Split the Back with Shan't Miss It, which gave the Shell for the next moult
  // (2026-12-23).
  it("in a deck so thin that all of it is in her hand", () => {
    const draws = PIECES.filter((p) => {
      if (AGAIN.includes(nameOf(p)) || nameOf(p) === "miss+") return true;
      const def = p.is === "card" ? kindOf(p.id as CardId) : null;
      return def !== null && def.type !== "junk" && def.type !== "habit" && (p.up === true ? def.upgraded : def.base).cost === 0 && JSON.stringify((p.up === true ? def.upgraded : def.base).effect).includes('"op":"draw"');
    });
    expect(draws.length).toBeGreaterThan(5);
    expect(draws.flatMap((p, k) => draws.slice(k).flatMap((q) => endless([p, q], 4, 20, 0) ?? []))).toEqual([]);
  }, 600_000);
  // Three pieces, where no two of them are enough (a count from outside and a search over threes and fours, 2026-12-24). Every
  // moult of a turn grew back the limb that the next lap spent, and every one through the Shoehorn was for nothing.
  it.each([
    [["split", "eatone+", "miss"]], [["split", "eatone", "miss+"]], [["split", "eatone+", "miss", "windback"]],
    [["split", "miss", "shoehorn"]], [["split+", "miss+", "shoehorn"]], [["split", "miss+", "shoehorn", "trap"]],
  ])("three or four together: %s", (names) => {
    const pieces = names.map((name) => PIECES.find((p) => nameOf(p) === name)!);
    for (const more of [0, 2, 4]) expect(endless(pieces, 12, 40, more), `${more} more to draw`).toBeNull();
  }, 120_000);
  // Of two in a thin deck each brought the other back into her hand, by what it played, and played it: thirty cards for one
  // press (the search for turns without end, 2026-12-23).
  it("Clear the Slab plays another, and that one does not play the first again", () => {
    const start = begin([{ is: "card", id: "slab", up: true }, ...Array.from({ length: 3 }, () => ({ is: "card", id: "better", up: true }) as const), { is: "card", id: "slab" }], 0)!;
    const slab = legalActions(game, start).find(({ action: a }) => a.t === "play" && start.run.deck[a.card]!.card === "slab")!;
    const done = step(game, start, slab.action);
    if (!done.ok || encOf(done.state) === null) throw new Error("no Clear the Slab");
    const played = done.events.flatMap(flat).flatMap((e) => (e.e === "cardMoved" && e.to === "resolving" ? [done.state.run.deck[e.card]!.card as string] : []));
    expect(played.filter((c) => c === "slab")).toHaveLength(2);
    // It is on the discard again, to be shuffled in like any other card.
    expect(encOf(done.state)!.turnState.out ?? []).toEqual([]);
  });
  // Each hit gave Shell, each Shell hit everybody, and nothing held the Shell down: one Cut did 367 to Number Nine (a run
  // by hand, 2026-12-23).
  it.each([["Flying Rivets", false], ["Flying Rivets+", true]] as const)("Shell for a hit, and a hit for Shell, go round once: %s", (_name, up) => {
    const start = begin([{ is: "card", id: "rivets", up }, { is: "card", id: "bigger", up }, { is: "relic", id: "rasp" }], 4)!;
    const cut = legalActions(game, start).find(({ action: a }) => a.t === "play" && start.run.deck[a.card]!.card === "cut")!;
    const done = step(game, start, cut.action);
    if (!done.ok) throw new Error("no Cut");
    const lost = encOf(done.state)!.enemies.map((e) => 99_999 - e.hp);
    expect({ lost, shell: encOf(done.state)!.player.block - encOf(start)!.player.block }).toEqual({ lost: [9, ...lost.slice(1).map(() => 3)], shell: 3 });
  });
  // Might went into Shell with Cover Up, and with the moult the Shell into Might, each turn two fifths more than the last,
  // while the one foe left broke the cast it was shut in: 138 Might and 198 Shell in eight turns (a run by hand, 2026-12-23).
  it.each(["a2_men", "a2_beetles", "a2_chinches", "a3_seam"])("moult, shut it in, Cover Up last, ten turns with the first of %s", (fight) => {
    let state = begun(fight, "cover+ shutin plate cut cut", ["thumb"], []);
    const { enemies } = encOf(state)!, [foe] = enemies;
    enemies.splice(0, enemies.length, foe!);
    Object.assign(foe!, { hp: 99_999, maxHp: 99_999 });
    state.run.hp = state.run.maxHp;
    const might = [0];
    let lost = 0;
    for (let turn = 1; turn <= 10; turn++) {
      for (const what of ["mech", "shutin", "cover"]) {
        const next = legalActions(game, state).find(({ action: a }) => a.t === what || (a.t === "play" && state.run.deck[a.card]!.card === what));
        const done = next === undefined ? null : step(game, state, next.action);
        if (done?.ok === true) state = done.state;
      }
      const had = state.run.hp, done = step(game, state, legalActions(game, state).find(({ action: a }) => a.t === "endTurn")!.action);
      if (!done.ok) throw new Error("no end of the turn");
      state = done.state;
      lost += had - state.run.hp;
      state.run.hp = state.run.maxHp;
      might.push(encOf(state)!.player.statuses.grit);
    }
    expect(lost).toBeGreaterThan(0);
    expect(might[10]! - might[5]!, might.join(" ")).toBeLessThanOrEqual(might[5]! + 2);
  });
});
